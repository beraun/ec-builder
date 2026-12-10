// Configuración de despliegue del cliente del Constructor.
//
// El paquete NO impone autenticación: cada quien decide la suya.
// Por defecto (LOGIN_REQUERIDO = false) la app entra directo, como
// una herramienta local o de un solo operador, y el único marcador
// que necesitas rellenar es API_URL. Solo si decides montar acceso
// con cuentas (LOGIN_REQUERIDO = true) se usan la pantalla de acceso
// y los dos marcadores del proveedor de identidad.

/** ¿La app exige iniciar sesión antes de entrar? Déjalo en `false`
    para cargarla en tu entorno sin cuentas (p. ej. en 127.0.0.1). */
export const LOGIN_REQUERIDO = false;

/** URL base de la API de acciones. El cliente hace POST a esta URL
    con el cuerpo JSON `{ action, args }`. En local, la del servidor
    incluido: `http://127.0.0.1:8787/api` (la API vive en la ruta
    `/api`; sin ella, el servidor responde 404). */
export const API_URL = "__RELLENAR_URL_API__";

/** Solo con LOGIN_REQUERIDO = true: dominio de la interfaz hospedada
    de tu proveedor de identidad OIDC, sin barra final. */
export const COGNITO_DOMAIN = "__RELLENAR_DOMINIO_PROVEEDOR__";

/** Solo con LOGIN_REQUERIDO = true: id del cliente web de tu
    proveedor de identidad. */
export const COGNITO_CLIENT_ID = "__RELLENAR_CLIENT_ID__";
