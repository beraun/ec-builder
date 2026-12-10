// Piezas de plataforma que el cliente tomaba del SDK de Spaces,
// reimplementadas localmente con el mismo comportamiento para que la app
// funcione fuera del runtime de Muse: el scrim del área segura, la
// codificación de archivos para adjuntos y el aviso de fallo de guardado.

import type { CSSProperties, HTMLAttributes } from "react";

// ——— SafeAreaTopScrim ———

export type SafeAreaTopScrimVariant = "gradient" | "blur" | "solid";

export interface SafeAreaTopScrimProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  variant?: SafeAreaTopScrimVariant;
  backgroundColor?: CSSProperties["backgroundColor"];
  zIndex?: CSSProperties["zIndex"];
}

const TOP_SAFE_AREA_SCRIM_HEIGHT =
  "calc(var(--twsa-safe-area-inset-top) + min(2rem, var(--twsa-safe-area-inset-top)))";
const TOP_SAFE_AREA_INSET_HEIGHT = "var(--twsa-safe-area-inset-top)";
const TOP_SAFE_AREA_GRADIENT_MASK =
  "linear-gradient(to bottom, rgba(0, 0, 0, 1) 0%, rgba(0, 0, 0, 0.99) 10%, rgba(0, 0, 0, 0.96) 20%, rgba(0, 0, 0, 0.90) 30%, rgba(0, 0, 0, 0.80) 40%, rgba(0, 0, 0, 0.67) 50%, rgba(0, 0, 0, 0.52) 60%, rgba(0, 0, 0, 0.36) 70%, rgba(0, 0, 0, 0.20) 80%, rgba(0, 0, 0, 0.08) 90%, rgba(0, 0, 0, 0) 100%)";

/**
 * Protección fija del área segura superior: cubre el inset de la barra
 * de estado y, en la variante degradada por defecto, añade un fundido
 * cuya altura se colapsa a cero en escritorio. El componente es dueño
 * de la geometría frágil (posición, altura, z-index); la página solo
 * aporta el color de fondo.
 */
export function SafeAreaTopScrim({
  variant = "gradient",
  backgroundColor,
  zIndex = 40,
  className,
  style,
  ...props
}: SafeAreaTopScrimProps) {
  const resolvedBackgroundColor =
    backgroundColor ?? style?.backgroundColor ?? "var(--bg)";
  const managedStyle: CSSProperties = {
    ...style,
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    zIndex,
    pointerEvents: "none",
    height:
      variant === "gradient"
        ? TOP_SAFE_AREA_SCRIM_HEIGHT
        : TOP_SAFE_AREA_INSET_HEIGHT,
    backgroundColor: resolvedBackgroundColor,
  };
  if (variant === "gradient") {
    managedStyle.maskImage = TOP_SAFE_AREA_GRADIENT_MASK;
    managedStyle.WebkitMaskImage = TOP_SAFE_AREA_GRADIENT_MASK;
  } else if (variant === "blur") {
    managedStyle.backdropFilter = style?.backdropFilter ?? "blur(12px)";
    managedStyle.WebkitBackdropFilter =
      style?.WebkitBackdropFilter ?? "blur(12px)";
  }
  return (
    <div
      {...props}
      aria-hidden={props["aria-hidden"] ?? true}
      className={className}
      style={managedStyle}
    />
  );
}

// ——— Codificación de archivos ———

/**
 * Codifica bytes a base64. Usa el `Uint8Array.prototype.toBase64`
 * nativo cuando existe; si no, construye la cadena binaria en bloques
 * de 32 KB (nunca como argumentos sueltos: un archivo de varios MB
 * reventaría la pila) y codifica una sola vez con `btoa`.
 */
export function bytesToBase64(bytes: Uint8Array): string {
  const native = bytes as Uint8Array & { toBase64?: () => string };
  if (typeof native.toBase64 === "function") {
    return native.toBase64();
  }
  const chunkSize = 0x8000;
  let binary = "";
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...chunk);
  }
  return btoa(binary);
}

/** Lee un File/Blob a la forma `{ dataBase64, mimeType }` que aceptan
    las acciones de adjuntos. */
export async function fileToBase64(
  file: Blob,
): Promise<{ dataBase64: string; mimeType: string }> {
  const bytes = new Uint8Array(await file.arrayBuffer());
  return {
    dataBase64: bytesToBase64(bytes),
    mimeType: file.type || "application/octet-stream",
  };
}

// ——— Aviso de fallo de guardado ———

/**
 * La redacción propia de la página para el aviso automático: el texto
 * a mostrar, `null` para no mostrar nada (la página ya muestra este
 * fallo) o `undefined` para conservar el mensaje del error.
 */
export type FailureNoticeText = (
  error: unknown,
  message: string,
) => string | null | undefined;

const NOTICE_ID = "constructor-failure-notice";
const VISIBLE_MS = 6_000;
const FALLBACK = "Something went wrong. Please try again.";

let hideTimer: ReturnType<typeof setTimeout> | undefined;
let pageText: FailureNoticeText | undefined;

/** Permite a la página redactar el aviso de fallo en su idioma. */
export function setFailureNoticeText(
  text: FailureNoticeText | undefined,
): void {
  pageText = text;
}

function noticeText(error: unknown): string {
  if (error instanceof Error && error.name === "ActionError") {
    if (error.message.length > 0) return error.message;
  }
  return FALLBACK;
}

/** Muestra el mensaje legible del error al pie de la página unos segundos. */
export function showFailureNotice(error: unknown): void {
  if (typeof document === "undefined" || document.body === null) return;
  const message = noticeText(error);
  let text: string | null | undefined;
  try {
    text = pageText?.(error, message);
  } catch {
    text = undefined;
  }
  if (text === null || text === "") return;
  let notice = document.getElementById(NOTICE_ID);
  if (notice === null) {
    notice = document.createElement("div");
    notice.id = NOTICE_ID;
    notice.setAttribute("role", "alert");
    Object.assign(notice.style, {
      position: "fixed",
      left: "16px",
      right: "16px",
      bottom:
        "calc(16px + var(--bottom-padding, 0px) + env(safe-area-inset-bottom, 0px))",
      width: "fit-content",
      maxWidth: "480px",
      marginInline: "auto",
      pointerEvents: "none",
      padding: "12px 16px",
      borderRadius: "12px",
      background: "var(--text, #1c1c1e)",
      color: "var(--bg, #ffffff)",
      font: "500 15px/1.4 system-ui, -apple-system, sans-serif",
      whiteSpace: "pre-line",
      boxShadow: "0 6px 24px rgba(0, 0, 0, 0.2)",
      zIndex: "2147483647",
    });
    document.body.appendChild(notice);
  }
  notice.textContent = text ?? message;
  notice.hidden = false;
  clearTimeout(hideTimer);
  hideTimer = setTimeout(() => {
    if (notice !== null) notice.hidden = true;
  }, VISIBLE_MS);
}
