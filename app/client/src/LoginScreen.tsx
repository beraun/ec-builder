// Pantalla de acceso: la puerta de la app cuando no hay sesión. Una
// sola acción — «Entrar» — que manda a la interfaz hospedada de
// Cognito (ver auth.ts). El lenguaje visual es el del tema oficial:
// superficie sobre el fondo, regla índigo, tipografía display,
// etiquetas en Cousine y el motivo índigo inclinado con numerales,
// como los módulos del constructor.

import { login, loginWithGoogle } from "./auth";
import { SlantBadge } from "./branding";

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true" style={{ flex: "none" }}>
      <path fill="#FFC107" d="M43.611 20.083H42V20H24v8h11.303C33.654 32.657 29.223 36 24 36c-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20 20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z" />
      <path fill="#FF3D00" d="M6.306 14.691l6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 16.318 4 9.656 8.337 6.306 14.691z" />
      <path fill="#4CAF50" d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238C29.211 35.091 26.715 36 24 36c-5.202 0-9.619-3.317-11.283-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44z" />
      <path fill="#1976D2" d="M43.611 20.083H42V20H24v8h11.303c-.792 2.237-2.231 4.166-4.087 5.571.001-.001.002-.001.003-.002l6.19 5.238C36.971 39.205 44 34 44 24c0-1.341-.138-2.65-.389-3.917z" />
    </svg>
  );
}

const FEATURES: Array<{ title: string; detail: string }> = [
  {
    title: "El estándar, siempre a la vista",
    detail: "Cada producto y cada inciso, en su lugar.",
  },
  {
    title: "Tu avance se guarda solo",
    detail: "Escribes y queda registrado; nada se pierde.",
  },
  {
    title: "Exporta tu expediente en PDF",
    detail: "El documento final, listo para entregar.",
  },
];

export function LoginScreen() {
  return (
    <div
      style={{
        minHeight: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "32px 16px",
        backgroundColor: "#f7faff",
        backgroundImage:
          "linear-gradient(155deg, rgba(0,87,255,0.10), rgba(0,194,255,0.06) 42%, rgba(0,194,255,0) 72%)",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 430,
          backgroundImage:
            "linear-gradient(180deg, #ffffff 0%, #eef4ff 100%), linear-gradient(90deg, #0057ff, #00c2ff)",
          backgroundClip: "padding-box, border-box",
          border: "1.5px solid transparent",
          borderRadius: 14,
          padding: "34px 32px 28px",
          boxShadow:
            "inset 0 1px 0 rgba(255,255,255,0.95), 0 2px 4px rgba(10,36,114,0.08), 0 24px 48px rgba(10,36,114,0.16)",
        }}
      >
        <p
          style={{
            margin: 0,
            fontFamily: "var(--font-mono)",
            fontSize: 12,
            letterSpacing: "0.1em",
            textTransform: "uppercase",
            color: "#0057ff",
          }}
        >
          Expedientes EC
        </p>
        <h1
          style={{
            margin: "10px 0 8px",
            fontFamily: "var(--font-display)",
            fontSize: 34,
            lineHeight: 1.1,
            fontWeight: 800,
            color: "#0a2472",
          }}
        >
          Constructor de expedientes
        </h1>
        <p
          style={{
            margin: "0 0 24px",
            fontSize: 15,
            lineHeight: 1.55,
            color: "var(--dim)",
          }}
        >
          Un instrumento para alinear tus proyectos a los estándares:
          arma tu expediente paso a paso y expórtalo en PDF.
        </p>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 14,
            margin: "0 0 26px",
          }}
        >
          {FEATURES.map((f, i) => (
            <div
              key={f.title}
              style={{ display: "flex", gap: 12, alignItems: "flex-start" }}
            >
              <SlantBadge text={String(i + 1)} width={30} color="#0057ff" />
              <p style={{ margin: 0, lineHeight: 1.4 }}>
                <span
                  style={{
                    display: "block",
                    fontSize: 14,
                    fontWeight: 600,
                    color: "var(--text)",
                  }}
                >
                  {f.title}
                </span>
                <span style={{ display: "block", fontSize: 13, color: "var(--dim)" }}>
                  {f.detail}
                </span>
              </p>
            </div>
          ))}
        </div>

        <button
          onClick={() => void login()}
          style={{
            width: "100%",
            minHeight: 46,
            border: "none",
            borderRadius: 8,
            background: "linear-gradient(120deg, #0057ff, #00c2ff)",
            boxShadow: "0 8px 20px rgba(0,87,255,0.35)",
            color: "var(--on-accent)",
            fontSize: 15,
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          Entrar
        </button>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            margin: "18px 0 14px",
          }}
        >
          <span style={{ flex: 1, height: 1, backgroundColor: "var(--border)" }} />
          <span style={{ fontSize: 12, color: "var(--dim)" }}>o</span>
          <span style={{ flex: 1, height: 1, backgroundColor: "var(--border)" }} />
        </div>
        <button
          onClick={() => void loginWithGoogle()}
          style={{
            width: "100%",
            minHeight: 46,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 10,
            border: "1px solid var(--border)",
            borderRadius: 6,
            backgroundColor: "var(--surface)",
            color: "var(--text)",
            fontSize: 15,
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          <GoogleIcon />
          Unirse con Google
        </button>
        <p
          style={{
            margin: "16px 0 0",
            textAlign: "center",
            fontFamily: "var(--font-mono)",
            fontSize: 11,
            letterSpacing: "0.04em",
            color: "var(--dim)",
          }}
        >
          El acceso es con invitación
        </p>
      </div>
    </div>
  );
}
