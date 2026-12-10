// VERSIÓN LIMPIA para la salida distribuible (etapa 5, §6).
// Sustituye a server/src/ensamble-11.ts al generar el paquete:
// el ensamble original contiene textos de un expediente real, con
// datos personales (nombre, domicilio y correo de una persona), y
// no viaja bajo ninguna circunstancia. Además, en modo «limpia»
// la acción applyEnsamble11 se niega a ejecutarse.

export const ENSAMBLE_11: Record<
  string,
  { productId: string; antes: string; despues: string }
> = {};
