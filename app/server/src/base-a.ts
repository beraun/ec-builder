// VERSIÓN LIMPIA para la salida distribuible (etapa 5, §6).
// Sustituye a server/src/base-a.ts al generar el paquete: la
// base original es el expediente particular de un proyecto real
// (datos de una organización y de su clienta) y no viaja. Además,
// en modo «limpia» la acción loadBaseA se niega a ejecutarse.

export interface BaseAEntry {
  productId: string;
  text: string;
}

export const BASE_A: Record<string, BaseAEntry> = {};
