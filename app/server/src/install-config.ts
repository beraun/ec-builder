// Modo de instalación, lado servidor. Gemela de
// client/src/install-config.ts: esta copia es la salida
// distribuible.
//
// En esta salida el servidor garantiza la semilla limpia:
// - NO crea ningún proyecto por defecto (una instalación nueva
//   arranca con CERO proyectos; el primer proyecto lo crea cada
//   quien con «Nuevo proyecto»).
// - Siembra SOLO el perfil integrado «Neutro profesional».
// - El respaldo de perfil para proyectos sin perfil válido es el
//   Neutro.
// - Las acciones de carga de bases (loadBaseA, loadBaseB,
//   applyEnsamble11, seedDevCopy) se niegan: sus módulos de datos
//   viajan vacíos y jamás escriben contenido en esta salida.

// La función evita que el compilador estreche el tipo al literal
// inicial: el modo es una constante de generación que el
// procedimiento de distribución cambia a «limpia» sin tocar el
// resto del archivo, y el código debe compilar en ambos modos.
function currentInstallMode(): "particular" | "limpia" {
  return "limpia";
}

export const INSTALL_MODE = currentInstallMode();

export const IS_CLEAN_INSTALL = INSTALL_MODE === "limpia";
