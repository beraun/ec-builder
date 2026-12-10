// Declaración de tipos LOCAL del SDK de espacios (`@hatch/space-sdk`).
//
// El paquete no incluye el SDK: lo aporta la plataforma de espacios
// cuando la app corre como Space (Ruta B). Esta declaración existe
// para que el cliente autónomo y el servidor puedan compilarse y
// verificarse fuera de la plataforma, con los tipos que las acciones
// realmente usan. No es el SDK ni lo sustituye en ejecución: en la
// Ruta A (servidor propio / local) el servidor que corre es
// `servidor/index.mjs`, que no usa este módulo.
declare module "@hatch/space-sdk" {
  import type * as zod from "zod";
  export const z: typeof zod.z;
  export namespace z {
    type infer<T> = zod.z.infer<T>;
  }

  /** Superficie mínima de la base de datos de la plataforma. */
  export interface SpaceDb {
    select(...args: any[]): any;
    insert(...args: any[]): any;
    update(...args: any[]): any;
    delete(...args: any[]): any;
    query: any;
    [key: string]: any;
  }

  /** Contexto de ejecución de una acción dentro de la plataforma. */
  export interface Ctx {
    db<TSchema = unknown>(): SpaceDb;
    [key: string]: any;
  }

  export interface ActionDefinition<Req = any, Res = any> {
    description?: string;
    request: Req;
    response: Res;
    handler: (ctx: Ctx, args: any) => Promise<any>;
  }

  export function defineAction<
    Req extends zod.z.ZodType,
    Res extends zod.z.ZodType,
  >(spec: {
    description?: string;
    request: Req;
    response: Res;
    handler: (ctx: Ctx, args: zod.z.infer<Req>) => Promise<any>;
  }): ActionDefinition<Req, Res>;

  export type ActionsModule = Record<string, ActionDefinition>;
}
