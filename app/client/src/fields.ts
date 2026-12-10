// Macro de compilación: los campos de petición de cada acción como
// atributos de formulario, leídos de los esquemas que el servidor hace
// cumplir. Bun incrusta el resultado al empaquetar el cliente, así la
// página no carga zod ni copia de ningún límite.
//
// Debe importarse `with { type: "macro" }`; lee el
// `server/src/actions.ts` del proyecto, relativo al directorio de
// trabajo de la compilación del cliente (la raíz del proyecto).

import { createRequire } from "node:module";
import { join } from "node:path";
import { cwd } from "node:process";
import { describeRequest, type RequestFields } from "./field-props";

type ActionRequestFields<A> =
  A extends { request: { shape: infer Shape } }
    ? { readonly [F in keyof Shape]: RequestFields<Shape[F]> }
    : Record<never, never>;

/**
 * Atributos de entrada por acción y campo: un campo objeto anida sus
 * campos y un campo lista toma los de un elemento
 * (`FIELDS.logWorkout.sets.rpe`).
 */
export type ActionFields<A> = {
  readonly [K in keyof A]: ActionRequestFields<A[K]>;
};

export function actionFields<A>(): ActionFields<A> {
  const actionsPath = join(cwd(), "server", "src", "actions.ts");
  const loaded = createRequire(join(cwd(), "package.json"))(actionsPath) as {
    Actions?: Record<string, { request: unknown }>;
  };
  if (loaded.Actions === undefined) {
    throw new Error(`actionFields: ${actionsPath} does not export \`Actions\``);
  }
  const fields: Record<string, Record<string, unknown>> = {};
  for (const [action, definition] of Object.entries(loaded.Actions)) {
    fields[action] = describeRequest(definition.request);
  }
  return fields as ActionFields<A>;
}
