// Cliente RPC tipado contra la API de acciones del servidor. Los tipos
// vienen directos de `server/src/actions.ts` — sin generación de
// código. El cliente es un proxy: `api.<acción>(args)` hace POST con
// el cuerpo JSON `{ action, args }` a la URL de `config.ts`, con el
// id token de Cognito como `Authorization: Bearer …`, y devuelve la
// respuesta tipada de la acción.
//
// `import type { Actions }` es solo de tipos por diseño: el paquete
// del navegador nunca arrastra el runtime del servidor. Con
// `verbatimModuleSyntax: true`, quitar el `type` es error de compilación.

import type { Actions } from "../../server/src/actions";
import type { input as ZodInput, output as ZodOutput, ZodType } from "zod";
import { clearSession, getIdToken } from "./auth";
import { API_URL } from "./config";

type ClientActionShape = { request: ZodType; response: ZodType };

export type ActionClient<A extends Record<string, ClientActionShape>> = {
  [K in keyof A]: (
    args: ZodInput<A[K]["request"]>,
  ) => Promise<ZodOutput<A[K]["response"]>>;
};

/**
 * Forma de la petición de una acción del cliente, por nombre:
 * `type Args = ApiRequest<typeof api, "listProjects">`.
 */
export type ApiRequest<
  C extends Record<string, (args: never) => Promise<unknown>>,
  K extends keyof C,
> = Parameters<C[K]>[0];

/**
 * Forma de la respuesta de una acción del cliente, por nombre:
 * `type P = ApiResponse<typeof api, "listProjects">["projects"][number]`.
 */
export type ApiResponse<
  C extends Record<string, (args: never) => Promise<unknown>>,
  K extends keyof C,
> = Awaited<ReturnType<C[K]>>;

/**
 * Error de una llamada a la API. Lleva el `status` HTTP para que la
 * política de reintentos distinga un error permanente (4xx) de una
 * saturación transitoria, el `Retry-After` del servidor como
 * `retryAfterMs` y su `code` cuando lo manda. `message` es legible:
 * el error propio de la acción o un mensaje llano de reintento.
 */
export class ActionError extends Error {
  readonly status: number;
  readonly retryAfterMs?: number;
  readonly retrySafe: boolean;
  readonly code?: string;
  readonly detail: string;
  constructor(
    message: string,
    status: number,
    retryAfterMs?: number,
    retrySafe = false,
    code?: string,
    detail: string = message,
  ) {
    super(message);
    this.name = "ActionError";
    this.status = status;
    this.retryAfterMs = retryAfterMs;
    this.retrySafe = retrySafe;
    this.code = code;
    this.detail = detail;
  }
}

// Las acciones pueden escribir aunque las invoque una consulta. Una
// conexión caída no prueba que el handler no haya confirmado la
// escritura, así que solo se reintenta lo que el servidor garantiza
// como previo a la invocación (`retrySafe`).
export const PERMANENT_ACTION_STATUSES = new Set([
  400, 401, 403, 404, 409, 413, 415, 422,
]);

/** Reintentos tras el primer fallo para un error de acción reintentable. */
export const MAX_ACTION_RETRIES = 3;
const RETRY_BASE_MS = 1_000;
const RETRY_CAP_MS = 30_000;

/** Predicado de reintento por defecto para las consultas de acciones. */
export function shouldRetryAction(failureCount: number, error: unknown): boolean {
  if (error instanceof ActionError && PERMANENT_ACTION_STATUSES.has(error.status)) {
    return false;
  }
  return (
    error instanceof ActionError &&
    error.retrySafe &&
    failureCount < MAX_ACTION_RETRIES
  );
}

/**
 * Espera entre reintentos: retroceso exponencial con jitter completo,
 * respetando el `Retry-After` del servidor como piso.
 */
export function actionRetryDelay(failureCount: number, error: unknown): number {
  const ceiling = Math.min(RETRY_CAP_MS, RETRY_BASE_MS * 2 ** failureCount);
  const floor =
    error instanceof ActionError && error.retryAfterMs != null
      ? Math.min(RETRY_CAP_MS, Math.max(0, error.retryAfterMs))
      : 0;
  return floor + Math.random() * ceiling;
}

const RETRY_MESSAGE = "Something went wrong. Please try again.";
const BUSY_MESSAGE = "The app is busy right now. Please try again in a moment.";
const OUTCOME_UNKNOWN_MESSAGE =
  "The app could not confirm the result. Reload to check your changes before trying again.";

type ErrorBody = unknown;

function actionErrorText(body: ErrorBody): string | undefined {
  const error =
    body !== null && typeof body === "object" && "error" in body
      ? (body as { error: unknown }).error
      : undefined;
  const message =
    typeof error === "string"
      ? error
      : (error as { message?: unknown } | null | undefined)?.message;
  return typeof message === "string"
    ? message.replace(/^Error: /, "").trim()
    : undefined;
}

function actionErrorCode(body: ErrorBody): string | undefined {
  if (body === null || typeof body !== "object") return undefined;
  if ("code" in body && typeof (body as { code: unknown }).code === "string") {
    return (body as { code: string }).code;
  }
  const error = "error" in body ? (body as { error: unknown }).error : undefined;
  const nested =
    error !== null && typeof error === "object" && "code" in error
      ? (error as { code: unknown }).code
      : undefined;
  return typeof nested === "string" ? nested : undefined;
}

// Lo que manda el servidor ante un crash, una petición rechazada o un
// fallo de base de datos: no es un mensaje para la persona.
const CRASH_TEXT =
  /^[A-Za-z]*(?:Error|Exception)\b|^invalid args\b|^Failed query\b|^\s*[{[]|\bat \S+:\d+:\d+/;

function isActionsOwnMessage(text: string): boolean {
  return (
    text.length > 0 && text.length <= 500 && !text.includes("\n") && !CRASH_TEXT.test(text)
  );
}

function actionFailureMessage(status: number, body: ErrorBody): string {
  const text = actionErrorText(body);
  if (text !== undefined && isActionsOwnMessage(text)) return text;
  return status === 429 || status >= 502 ? BUSY_MESSAGE : RETRY_MESSAGE;
}

function parseRetryAfterMs(response: Response): number | undefined {
  const raw = response.headers.get("retry-after");
  if (raw == null) return undefined;
  const seconds = Number(raw);
  if (Number.isFinite(seconds)) return Math.max(0, seconds * 1000);
  const dateMs = Date.parse(raw);
  if (Number.isFinite(dateMs)) return Math.max(0, dateMs - Date.now());
  return undefined;
}

async function readErrorBody(response: Response): Promise<ErrorBody> {
  const text = await response.text();
  if (text.length === 0) return "";
  try {
    return JSON.parse(text) as ErrorBody;
  } catch {
    return text;
  }
}

function failedActionError(
  name: string,
  response: Response,
  body: ErrorBody,
): ActionError {
  const text = typeof body === "string" ? body : JSON.stringify(body ?? null);
  const detail = `action ${name} failed: ${response.status} ${text}`;
  const retrySafe =
    body !== null &&
    typeof body === "object" &&
    "retrySafe" in body &&
    (body as { retrySafe: unknown }).retrySafe === true;
  return new ActionError(
    actionFailureMessage(response.status, body),
    response.status,
    parseRetryAfterMs(response),
    retrySafe,
    actionErrorCode(body),
    detail,
  );
}

async function invokeAction(action: string, args: unknown): Promise<unknown> {
  const token = await getIdToken();
  let response: Response;
  try {
    response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({ action, args: args ?? {} }),
    });
  } catch (error) {
    // Una caída de red puede llegar después de que el handler ya
    // escribió: el resultado no se puede confirmar.
    throw new ActionError(
      OUTCOME_UNKNOWN_MESSAGE,
      0,
      undefined,
      false,
      undefined,
      String(error),
    );
  }
  if (response.status === 401) {
    // Sesión inválida o expirada sin renovación posible: se borra y
    // se vuelve a la raíz, donde la puerta muestra la pantalla de acceso.
    clearSession();
    window.location.replace(`${window.location.origin}/`);
    throw new ActionError("La sesión expiró. Vuelve a entrar.", 401);
  }
  if (!response.ok) {
    const body = await readErrorBody(response);
    throw failedActionError(action, response, body);
  }
  const body: unknown = await response.json().catch(() => null);
  if (body !== null && typeof body === "object" && "error" in body && body.error) {
    throw new Error(`action ${action} error: ${String(body.error)}`);
  }
  if (body !== null && typeof body === "object" && "data" in body) {
    return (body as { data: unknown }).data;
  }
  return body;
}

function createActionClient(): ActionClient<typeof Actions> {
  return new Proxy(
    {},
    {
      get(_target, name) {
        // Las claves símbolo y los nombres del protocolo de promesas
        // (then/catch/finally) NO deben resolverse a una acción
        // fantasma: si `then` devolviera una función, un `await` sobre
        // el cliente lo tomaría por thenable y dispararía un POST a
        // una acción inexistente llamada "then".
        if (typeof name !== "string") return undefined;
        if (name === "then" || name === "catch" || name === "finally") {
          return undefined;
        }
        return (args: unknown) => invokeAction(name, args);
      },
    },
  ) as ActionClient<typeof Actions>;
}

export const api = createActionClient();
