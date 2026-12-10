// Regenera client/src/fields-static.ts: los campos de petición de
// cada acción, leídos de los esquemas del servidor (server/src/
// actions.ts) con la macro de fields.ts. El cliente autónomo usa la
// copia pregenerada para compilar sin cargar el servidor ni su SDK;
// vuelve a correr esto (con bun, desde esta carpeta) cuando cambien
// los esquemas de las acciones.
import { actionFields } from "./client/src/fields.ts";

const fields = actionFields();
const out = `// GENERADO por gen-fields.ts — no editar a mano.
// Campos de petición de cada acción, pregenerados desde los esquemas
// del servidor para que el cliente autónomo compile sin cargar el
// servidor ni el SDK de la plataforma de espacios (ver fields.ts).
export const FIELDS = ${JSON.stringify(fields, null, 2)} as const;
`;
await Bun.write("./client/src/fields-static.ts", out);
console.log("fields-static.ts generado:", Object.keys(fields).length, "acciones");
