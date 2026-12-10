// VERSIÓN LIMPIA para la salida distribuible (etapa 5, §6).
// Sustituye a client/src/example-ref.ts al generar el paquete: conserva
// los TIPOS de bloque de referencia (son estructura genérica del
// visor, sin contenido) y deja la capa de ejemplo VACÍA. El
// contenido original es el expediente de un tercero y NO es
// distribuible sin su autorización expresa; la herramienta
// funciona sin capa de ejemplo (así operan EC1830, EC1835 y
// EC1848 en la instalación original).

export type RefBlock =
  | { kind: "p"; text: string }
  | { kind: "list"; ordered?: boolean; items: string[] }
  | { kind: "table"; title?: string; head: string[]; rows: string[][] }
  | { kind: "keybox"; wrong: string; right: string }
  | { kind: "figure"; caption: string; nodes: string[]; note?: string }
  | { kind: "note"; text: string };

export const EXAMPLE_REF: Record<string, RefBlock[]> = {};
