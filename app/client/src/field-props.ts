// Atributos de formulario leídos del mismo esquema Zod de petición que
// el servidor hace cumplir, para que la página y el servidor no puedan
// discrepar sobre los límites de un campo. Puerto local de la lógica
// que antes aportaba el macro del SDK: opera sobre los internos de
// Zod v4 (`_zod.def` / `_zod.bag`) sin importar el SDK.

/** Atributos para extender sobre el `<input>` o `<textarea>` de un campo. */
export type FieldProps = {
  name: string;
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  min?: number;
  max?: number;
  step?: number | "any";
  type?: "email" | "url" | "number";
};

/**
 * Los campos de un esquema: un campo objeto anida sus campos, un campo
 * lista toma los campos de un elemento y cualquier otro campo son los
 * atributos de su entrada.
 */
export type RequestFields<S> =
  S extends { shape: infer Shape }
    ? { readonly [F in keyof Shape]: RequestFields<Shape[F]> }
    : S extends { element: infer Item }
      ? RequestFields<Item>
      : S extends { unwrap(): infer Inner }
        ? RequestFields<Inner>
        : FieldProps;

type Described = FieldProps | { [field: string]: Described };

interface ZodDef {
  type?: string;
  innerType?: unknown;
  shape?: Record<string, unknown>;
  element?: unknown;
}

interface ZodBag {
  minimum?: number;
  maximum?: number;
  exclusiveMinimum?: number;
  exclusiveMaximum?: number;
  format?: string;
}

interface ZodNode {
  _zod?: { def?: ZodDef; bag?: ZodBag };
}

function asNode(value: unknown): ZodNode {
  return (value ?? {}) as ZodNode;
}

const WRAPPERS = new Set([
  "optional",
  "nullable",
  "default",
  "prefault",
  "readonly",
  "catch",
]);
const INTEGER_FORMATS = new Set(["safeint", "int32", "uint32", "int64", "uint64"]);

/** Los campos de un esquema de petición, o `{}` si no es un objeto. */
export function describeRequest(schema: unknown): Record<string, Described> {
  const node = asNode(schema);
  if (node._zod?.def?.type !== "object") {
    return {};
  }
  return describe(schema, "", new Set()) as Record<string, Described>;
}

// `active` guarda los esquemas objeto del camino actual, para que un
// esquema autorreferente se detenga en su primera repetición. Un campo
// dentro de una sección opcional o de un elemento de lista nunca es
// `required`: el servidor acepta la sección vacía.
function describe(
  start: unknown,
  name: string,
  active: Set<unknown>,
  parentOptional = false,
): Described {
  let raw: unknown = start;
  let node = asNode(start);
  let optional = parentOptional;
  while (
    node._zod?.def?.type !== undefined &&
    WRAPPERS.has(node._zod.def.type) &&
    node._zod.def.innerType !== undefined
  ) {
    if (node._zod.def.type !== "readonly" && node._zod.def.type !== "catch") {
      optional = true;
    }
    raw = node._zod.def.innerType;
    node = asNode(raw);
  }
  const def = node._zod?.def;
  if (def?.type === "object" && def.shape !== undefined) {
    if (active.has(raw)) return {};
    active.add(raw);
    const fields: { [field: string]: Described } = {};
    for (const [field, child] of Object.entries(def.shape)) {
      fields[field] = describe(child, field, active, optional);
    }
    active.delete(raw);
    return fields;
  }
  if (def?.type === "array" && def.element !== undefined) {
    return describe(def.element, name, active, true);
  }
  return scalar(node, name, optional);
}

function scalar(node: ZodNode, name: string, optional: boolean): FieldProps {
  const props: FieldProps = { name };
  const bag = node._zod?.bag ?? {};
  if (node._zod?.def?.type === "string") {
    if (bag.minimum !== undefined && bag.minimum > 0) {
      props.minLength = bag.minimum;
      if (!optional) props.required = true;
    }
    if (bag.maximum !== undefined) props.maxLength = bag.maximum;
    if (bag.format === "email" || bag.format === "url") {
      props.type = bag.format;
      if (!optional) props.required = true;
    }
    return props;
  }
  if (node._zod?.def?.type === "number") {
    // Una cota exclusiva sobre un entero se vuelve el siguiente entero
    // permitido; sobre un decimal queda la cota misma (HTML no tiene
    // cota exclusiva) y el servidor la sigue rechazando con mensaje.
    const integer = bag.format !== undefined && INTEGER_FORMATS.has(bag.format);
    const step = integer ? 1 : 0;
    props.type = "number";
    props.step = integer ? 1 : "any";
    if (!optional) props.required = true;
    const min = tightest(Math.max, bag.minimum, bag.exclusiveMinimum, step);
    const max = tightest(Math.min, bag.maximum, bag.exclusiveMaximum, -step);
    if (min !== undefined) props.min = min;
    if (max !== undefined) props.max = max;
  }
  return props;
}

// `.int()` añade el rango de enteros seguros como cota propia; no es un
// límite alcanzable tecleando, así que nunca se vuelve atributo.
function tightest(
  pick: (...values: number[]) => number,
  inclusive: number | undefined,
  exclusive: number | undefined,
  integerStep: number,
): number | undefined {
  const bounds = [
    inclusive,
    exclusive === undefined ? undefined : exclusive + integerStep,
  ].filter(
    (bound): bound is number =>
      bound !== undefined &&
      Number.isFinite(bound) &&
      Math.abs(bound) < Number.MAX_SAFE_INTEGER,
  );
  return bounds.length === 0 ? undefined : bounds.reduce((a, b) => pick(a, b));
}
