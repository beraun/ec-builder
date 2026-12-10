// Sesión con Cognito (interfaz hospedada) mediante el flujo
// Authorization Code + PKCE, sin SDK: la app redirige al dominio de
// Cognito, el usuario se autentica ahí y Cognito devuelve un código a
// la raíz de la app; ese código se canjea por tokens que viven en
// localStorage. El id token viaja como `Authorization: Bearer …` en
// cada llamada a la API (ver api.ts).

import { COGNITO_CLIENT_ID, COGNITO_DOMAIN } from "./config";

const SESSION_KEY = "constructor.cognito.session";
const VERIFIER_KEY = "constructor.cognito.pkce-verifier";
const STATE_KEY = "constructor.cognito.oauth-state";

interface StoredSession {
  idToken: string;
  accessToken: string;
  refreshToken?: string;
  /** Instante (ms epoch) en que expira el id token. */
  expiresAt: number;
}

function cognitoDomain(): string {
  return COGNITO_DOMAIN.replace(/\/+$/, "");
}

function redirectUri(): string {
  return `${window.location.origin}/`;
}

function base64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function randomText(byteCount: number): string {
  const bytes = new Uint8Array(byteCount);
  crypto.getRandomValues(bytes);
  return base64Url(bytes);
}

async function pkceChallenge(verifier: string): Promise<string> {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(verifier),
  );
  return base64Url(new Uint8Array(digest));
}

function loadSession(): StoredSession | null {
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredSession;
    if (typeof parsed.idToken !== "string" || typeof parsed.expiresAt !== "number") {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function saveSession(session: StoredSession): void {
  try {
    window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } catch {
    // Sin almacenamiento disponible: la sesión no persiste entre cargas.
  }
}

/** Borra la sesión local sin redirigir (lo usa api.ts ante un 401). */
export function clearSession(): void {
  try {
    window.localStorage.removeItem(SESSION_KEY);
  } catch {
    // Nada que borrar.
  }
}

/** ¿Hay una sesión utilizable (token vigente o renovable)? */
export function isAuthenticated(): boolean {
  const session = loadSession();
  if (!session) return false;
  return session.expiresAt > Date.now() || session.refreshToken !== undefined;
}

async function authorize(extra?: Record<string, string>): Promise<void> {
  const verifier = randomText(32);
  const state = randomText(16);
  try {
    window.sessionStorage.setItem(VERIFIER_KEY, verifier);
    window.sessionStorage.setItem(STATE_KEY, state);
  } catch {
    // Sin sessionStorage el canje no podrá completarse; se continúa y
    // el callback lo reportará como no autenticado.
  }
  const challenge = await pkceChallenge(verifier);
  const params = new URLSearchParams({
    response_type: "code",
    client_id: COGNITO_CLIENT_ID,
    redirect_uri: redirectUri(),
    scope: "openid email profile",
    state,
    code_challenge_method: "S256",
    code_challenge: challenge,
    ...(extra ?? {}),
  });
  window.location.assign(`${cognitoDomain()}/oauth2/authorize?${params.toString()}`);
}

/** Redirige a la interfaz hospedada de Cognito para iniciar sesión. */
export async function login(): Promise<void> {
  await authorize();
}

/** Redirige directo a Google como proveedor de identidad (Cognito
    federado): el usuario se autentica en Google y regresa con código,
    igual que en el flujo normal. */
export async function loginWithGoogle(): Promise<void> {
  await authorize({ identity_provider: "Google" });
}

/** Cierra la sesión local y la de Cognito, y vuelve a la raíz. */
export function logout(): void {
  clearSession();
  const params = new URLSearchParams({
    client_id: COGNITO_CLIENT_ID,
    logout_uri: redirectUri(),
  });
  window.location.assign(`${cognitoDomain()}/logout?${params.toString()}`);
}

interface TokenResponse {
  id_token?: string;
  access_token?: string;
  refresh_token?: string;
  expires_in?: number;
}

function sessionFromTokens(tokens: TokenResponse, previous?: StoredSession): StoredSession {
  return {
    idToken: tokens.id_token ?? previous?.idToken ?? "",
    accessToken: tokens.access_token ?? previous?.accessToken ?? "",
    refreshToken: tokens.refresh_token ?? previous?.refreshToken,
    expiresAt: Date.now() + (tokens.expires_in ?? 3600) * 1000,
  };
}

async function postToken(params: URLSearchParams): Promise<TokenResponse> {
  const response = await fetch(`${cognitoDomain()}/oauth2/token`, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: params.toString(),
  });
  if (!response.ok) {
    throw new Error(`cognito token request failed: ${response.status}`);
  }
  return (await response.json()) as TokenResponse;
}

let callbackPromise: Promise<void> | null = null;

/**
 * Procesa el regreso desde Cognito (`?code=…` en la URL): canjea el
 * código por tokens, los guarda y limpia la URL. Sin código es un
 * no-op. Es idempotente dentro de la misma carga de página (el código
 * es de un solo uso y React puede montar el efecto dos veces).
 */
export function handleCallback(): Promise<void> {
  if (callbackPromise) return callbackPromise;
  callbackPromise = (async () => {
    const url = new URL(window.location.href);
    const code = url.searchParams.get("code");
    if (!code) return;
    const returnedState = url.searchParams.get("state");
    // La URL se limpia antes del canje: el código no debe quedar en
    // el historial ni en un posible reintento de carga.
    url.search = "";
    window.history.replaceState(null, "", url.toString());
    let verifier: string | null = null;
    let expectedState: string | null = null;
    try {
      verifier = window.sessionStorage.getItem(VERIFIER_KEY);
      expectedState = window.sessionStorage.getItem(STATE_KEY);
      window.sessionStorage.removeItem(VERIFIER_KEY);
      window.sessionStorage.removeItem(STATE_KEY);
    } catch {
      verifier = null;
    }
    if (!verifier || (expectedState !== null && returnedState !== expectedState)) {
      return;
    }
    try {
      const tokens = await postToken(
        new URLSearchParams({
          grant_type: "authorization_code",
          client_id: COGNITO_CLIENT_ID,
          code,
          redirect_uri: redirectUri(),
          code_verifier: verifier,
        }),
      );
      if (tokens.id_token) saveSession(sessionFromTokens(tokens));
    } catch {
      // Canje fallido (código expirado o ya usado): la puerta de
      // entrada mostrará la pantalla de acceso.
    }
  })();
  return callbackPromise;
}

/** Renueva la sesión con el refresh token; devuelve el id token nuevo
    o null si la renovación no fue posible (sesión borrada). */
async function refreshSession(session: StoredSession): Promise<string | null> {
  if (!session.refreshToken) return null;
  try {
    const tokens = await postToken(
      new URLSearchParams({
        grant_type: "refresh_token",
        client_id: COGNITO_CLIENT_ID,
        refresh_token: session.refreshToken,
      }),
    );
    if (!tokens.id_token) throw new Error("refresh without id_token");
    const next = sessionFromTokens(tokens, session);
    saveSession(next);
    return next.idToken;
  } catch {
    clearSession();
    return null;
  }
}

/**
 * El id token vigente para autorizar llamadas a la API: el guardado si
 * no ha expirado; si expiró, se renueva con el refresh token. Null si
 * no hay sesión utilizable.
 */
export async function getIdToken(): Promise<string | null> {
  const session = loadSession();
  if (!session) return null;
  // Margen de un minuto: no enviar un token a punto de expirar.
  if (session.expiresAt - Date.now() > 60_000) return session.idToken;
  return refreshSession(session);
}
