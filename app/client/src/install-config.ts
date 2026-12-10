// Modo de instalación: esta copia es la salida distribuible.
// La herramienta arranca SOLO con lo distribuible: las plantillas
// oficiales de los cuatro estándares, el perfil «Neutro
// profesional» como único integrado y predeterminado, CERO
// proyectos, sin capa de ejemplo y sin ningún dato de ninguna
// instalación previa en la interfaz ni en los valores por defecto.
//
// El modo es una constante de GENERACIÓN, no un ajuste de usuario.

// La función evita que el compilador estreche el tipo al literal
// inicial: el modo es una constante de generación que el
// procedimiento de distribución cambia a «limpia» sin tocar el
// resto del archivo, y el código debe compilar en ambos modos.
function currentInstallMode(): "particular" | "limpia" {
  return "limpia";
}

export const INSTALL_MODE = currentInstallMode();

/** ¿Esta compilación es la salida distribuible limpia? */
export const IS_CLEAN_INSTALL = INSTALL_MODE === "limpia";

/** La capa de ejemplo de referencia (hoy solo EC1836) es material
    particular de nuestra instalación: en la salida limpia no se
    muestra nunca, aunque el estándar la declare disponible. Los
    demás estándares ya funcionan sin ejemplo: la herramienta no
    lo necesita para operar. */
export const SHOW_REFERENCE_EXAMPLE = !IS_CLEAN_INSTALL;
