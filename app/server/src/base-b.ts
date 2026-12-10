// VERSIÓN LIMPIA para la salida distribuible (etapa 5, §6).
// Sustituye a server/src/base-b.ts al generar el paquete:
// la base original es el expediente particular de un proyecto real
// y no viaja. Además, en modo «limpia» la acción loadBaseB
// se niega a ejecutarse.

export interface BaseBEntry {
  productId: string;
  cobertura: string;
  text: string;
}

export const BASE_B: Record<string, BaseBEntry> = {};
