// Iconografía de la herramienta: distintivos geométricos y los
// iconos de los elementos de los estándares, en la paleta del
// perfil integrado «Neutro profesional».

import type { ReactNode } from "react";

interface IconProps {
  size?: number;
  className?: string;
}

/**
 * Numeral/código blanco en Cousine sobre el motivo inclinado
 * (paralelogramo M8 0H30L22 17H0Z). El color del motivo sigue al
 * acento del tema activo.
 */
export function SlantBadge(props: { text: string; width?: number; color?: string }) {
  const width = props.width ?? 46;
  const height = Math.round((width * 17) / 30);
  return (
    <span
      className="relative inline-flex flex-none items-center justify-center"
      style={{ width, height, color: props.color ?? "var(--accent)" }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 30 17" className="absolute inset-0 block h-full w-full">
        <path fill="currentColor" d="M8 0H30L22 17H0Z" />
      </svg>
      <span
        className="relative"
        style={{
          fontFamily: "var(--font-mono)",
          fontWeight: 700,
          fontSize: width >= 44 ? 12 : 10,
          lineHeight: 1,
          color: "var(--on-fill)",
        }}
      >
        {props.text}
      </span>
    </span>
  );
}

/** Acento diagonal del folio: M5 0H10L5 11H0Z. */
export function FolioMark() {
  return (
    <svg
      viewBox="0 0 10 11"
      width={10}
      height={11}
      aria-hidden="true"
      style={{ color: "var(--accent)", flex: "none" }}
    >
      <path fill="currentColor" d="M5 0H10L5 11H0Z" />
    </svg>
  );
}

const strokeProps = {
  fill: "none",
  strokeLinejoin: "miter",
  strokeLinecap: "square",
} as const;

export function IconoDatos(props: IconProps) {
  const s = props.size ?? 20;
  return (
    <svg viewBox="0 0 48 48" width={s} height={s} className={props.className} aria-hidden="true">
      <rect x="7" y="28" width="8" height="13" fill="#C9CED6" />
      <rect x="20" y="18" width="8" height="23" fill="#3D5A80" />
      <rect x="33" y="7" width="8" height="34" fill="#243B53" />
    </svg>
  );
}

export function IconoTecnologia(props: IconProps) {
  const s = props.size ?? 20;
  return (
    <svg viewBox="0 0 48 48" width={s} height={s} className={props.className} aria-hidden="true">
      <path d="M24 7L41 17L24 27L7 17Z" stroke="#3D5A80" strokeWidth="3.5" {...strokeProps} />
      <path d="M7 25L24 35L41 25" stroke="#C9CED6" strokeWidth="3.5" {...strokeProps} />
      <path d="M7 33L24 43L41 33" stroke="#243B53" strokeWidth="3.5" {...strokeProps} />
    </svg>
  );
}

export function IconoProcesos(props: IconProps) {
  const s = props.size ?? 20;
  return (
    <svg viewBox="0 0 48 48" width={s} height={s} className={props.className} aria-hidden="true">
      <path d="M8 24V40H28V20H8V24" stroke="#C9CED6" strokeWidth="4" {...strokeProps} />
      <path d="M20 8H40V28" stroke="#243B53" strokeWidth="4" {...strokeProps} />
      <path d="M16 16H32V32H16Z" stroke="#3D5A80" strokeWidth="3" {...strokeProps} />
    </svg>
  );
}

export function IconoPersonas(props: IconProps) {
  const s = props.size ?? 20;
  return (
    <svg viewBox="0 0 48 48" width={s} height={s} className={props.className} aria-hidden="true">
      <circle cx="24" cy="12" r="6" fill="#243B53" />
      <circle cx="9" cy="22" r="4.5" fill="#3D5A80" />
      <circle cx="39" cy="22" r="4.5" fill="#3D5A80" />
      <rect x="17" y="22" width="14" height="18" fill="#243B53" />
      <rect x="3" y="30" width="10" height="10" fill="#3D5A80" />
      <rect x="35" y="30" width="10" height="10" fill="#3D5A80" />
    </svg>
  );
}

export function IconoEficiencia(props: IconProps) {
  const s = props.size ?? 20;
  return (
    <svg viewBox="0 0 48 48" width={s} height={s} className={props.className} aria-hidden="true">
      <path d="M7 38V22C7 12 13 7 23 7H41L35 13H23C17 13 13 17 13 23V32Z" fill="#3D5A80" />
      <path d="M41 10V26C41 36 35 41 25 41H7L13 35H25C31 35 35 31 35 25V16Z" fill="#243B53" />
    </svg>
  );
}

export function IconoIntegracion(props: IconProps) {
  const s = props.size ?? 20;
  return (
    <svg viewBox="0 0 48 48" width={s} height={s} className={props.className} aria-hidden="true">
      <path d="M14 24H24V12H35M24 24V36H35" stroke="#C9CED6" strokeWidth="3" {...strokeProps} />
      <path d="M4 18H16V30H4Z" stroke="#243B53" strokeWidth="3.5" {...strokeProps} />
      <path d="M30 4H44V18H30Z" stroke="#3D5A80" strokeWidth="3.5" {...strokeProps} />
      <path d="M30 30H44V44H30Z" stroke="#3D5A80" strokeWidth="3.5" {...strokeProps} />
    </svg>
  );
}

export function IconoEvolucion(props: IconProps) {
  const s = props.size ?? 20;
  return (
    <svg viewBox="0 0 48 48" width={s} height={s} className={props.className} aria-hidden="true">
      <path d="M8 22V40H27" stroke="#C9CED6" strokeWidth="4" {...strokeProps} />
      <path d="M17 31L39 9M26 9H39V22" stroke="#3D5A80" strokeWidth="4" {...strokeProps} />
      <path d="M7 20H16" stroke="#243B53" strokeWidth="4" {...strokeProps} />
    </svg>
  );
}

/** Icono según el elemento del estándar (función semántica). */
export function ElementIcon(props: { element: string; size?: number }) {
  const size = props.size ?? 20;
  let icon: ReactNode;
  if (props.element.startsWith("Elemento 1")) icon = <IconoDatos size={size} />;
  else if (props.element.startsWith("Elemento 2")) icon = <IconoTecnologia size={size} />;
  else if (props.element.startsWith("Elemento 3")) icon = <IconoProcesos size={size} />;
  else icon = <IconoEficiencia size={size} />;
  return (
    <span
      className="inline-flex flex-none items-center justify-center rounded-[4px]"
      style={{ backgroundColor: "var(--icon-chip)", padding: 3 }}
    >
      {icon}
    </span>
  );
}
