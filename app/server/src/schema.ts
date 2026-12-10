// Esquema del artefacto de proyectos EC1836.
//
// El catálogo (productos, características, referencia del ejemplo de referencia) es estático
// y vive en el cliente (client/src/catalog.ts), transcrito de la plantilla
// entregada por el usuario: es la estructura oficial del EC1836 y es común a
// todos los proyectos. Aquí se persiste:
// - projects: los proyectos del usuario (nombre, organización/cliente,
//   descripción breve). Cada proyecto nace con la plantilla completa
//   (16 productos, 83 características) vacía y en pendiente: eso se logra
//   porque el progreso solo guarda las filas que el usuario ya tocó.
// - char_progress: una fila por (proyecto, característica) tocada
//   (texto propio, estado de verificación, notas/evidencia).
// - product_progress: una fila por (proyecto, producto) con el contenido
//   general que el usuario escribe en «el mío» a nivel de producto.

import {
integer,
primaryKey,
sqliteTable,
text,
} from "drizzle-orm/sqlite-core";

// El proyecto con el que nació el visor: el caso actual del usuario.
// Las filas de progreso previas a la migración multiproyecto se le
// asignan a este proyecto para no perder nada.
export const DEFAULT_PROJECT_ID = "proyecto-inicial";

// El proyecto EC1835 del usuario, creado por él desde la interfaz: la
// acción loadBaseB carga en él (una sola vez, sin sobrescribir
// nada suyo) la base mapeada desde su expediente R02.
export const BASE_B_PROJECT_ID = "3e60c0a6-e722-4fd1-99b5-d743348d1ed5";

export const STATUS_VALUES = [
  "pendiente",
  "en_proceso",
  "cumple",
  "no_aplica",
] as const;

export const projects = sqliteTable("projects", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  org: text("org").notNull().default(""),
  description: text("description").notNull().default(""),
  // Estándar de certificación al que pertenece el proyecto. Registro:
  // ec1830, ec1835, ec1836 y ec1848 (los 4 de FUNDES), todos con su
  // plantilla cargada desde su PDF oficial del CONOCER (ec1830 y
  // ec1848 desde el 2026-12-05). La plantilla de cada estándar vive en
  // el catálogo del cliente, separada de los proyectos, y los
  // proyectos de un estándar nunca se mezclan con los de otro.
  standardId: text("standard_id").notNull().default("ec1836"),
  // Identidad de color del proyecto en la interfaz (clave de la paleta
  // fija del cliente: "indigo", "teal", "ambar", "ciruela", "oliva",
  // "terracota"). Se asigna por orden de creación y persiste con el
  // proyecto para que su tinte sea estable entre sesiones. Es solo
  // interfaz: no entra al PDF ni toca el progreso. Vacío = aún sin
  // asignar; listProjects lo asigna por su orden al primer cálculo.
  color: text("color").notNull().default(""),
  // Perfil de estilo editorial asignado al proyecto (id en
  // style_profiles: «neutro» o un perfil personalizado).
  // Es SOLO presentación: cambiarlo no toca ningún contenido del
  // proyecto. Vacío = aún sin asignar; listProjects le asigna el
  // perfil de respaldo («neutro») al primer cálculo. Un proyecto
  // NUEVO nace con «neutro» desde createProject.
  profileId: text("profile_id").notNull().default(""),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const charProgress = sqliteTable(
  "char_progress",
  {
    projectId: text("project_id").notNull(),
    // Clave de la característica, p. ej. "2.4-a" o "D3.1".
    charKey: text("char_key").notNull(),
    productId: text("product_id").notNull(),
    status: text("status", { enum: STATUS_VALUES })
      .notNull()
      .default("pendiente"),
    myText: text("my_text").notNull().default(""),
    note: text("note").notNull().default(""),
    // Origen de la versión vigente (etapa 4, §5.2): cómo llegó este
    // contenido a la celda — «edicion» (edición manual, el defecto,
    // también para todo lo guardado antes de que existiera el
    // historial), «carga» (una carga de base) o «restauracion»
    // (volvió desde el historial). Viaja a char_history cuando la
    // versión se archiva, para que cada versión sepa su origen.
    origin: text("origin").notNull().default("edicion"),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" })
      .notNull()
      .$defaultFn(() => new Date()),
  },
  (t) => [primaryKey({ columns: [t.projectId, t.charKey] })],
);

// Historial de versiones por inciso (etapa 4, §5.2 del mandato):
// cada guardado que cambia el contenido de un inciso ARCHIVA primero
// la versión que reemplaza (texto, estado, nota, origen y fecha) en
// esta tabla — sobre la MISMA base SQLite del artefacto, sin ninguna
// dependencia de almacenamiento nueva. Retención: las últimas 20
// versiones por (proyecto, inciso); la poda ocurre al archivar.
// Restaurar una versión escribe SOLO ese inciso (y archiva la
// vigente como una versión más, con origen «restauracion» en la
// fila restaurada): ningún otro contenido, palomita, guía, adjunto
// o perfil se toca. El id autoincremental da el orden exacto de
// archivo aunque dos versiones caigan en el mismo milisegundo.
export const charHistory = sqliteTable("char_history", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  projectId: text("project_id").notNull(),
  charKey: text("char_key").notNull(),
  productId: text("product_id").notNull(),
  status: text("status", { enum: STATUS_VALUES })
    .notNull()
    .default("pendiente"),
  myText: text("my_text").notNull().default(""),
  note: text("note").notNull().default(""),
  origin: text("origin").notNull().default("edicion"),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const productProgress = sqliteTable(
  "product_progress",
  {
    projectId: text("project_id").notNull(),
    productId: text("product_id").notNull(),
    myText: text("my_text").notNull().default(""),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" })
      .notNull()
      .$defaultFn(() => new Date()),
  },
  (t) => [primaryKey({ columns: [t.projectId, t.productId] })],
);

// Guía de trabajo por elemento (conocimientos, AHV y términos del
// glosario del estándar): una fila por (proyecto, renglón) tocado. El
// contenido oficial del criterio es fijo (vive en el catálogo); aquí
// solo se guarda la CAPA PERSONAL del usuario: su estado de estudio/
// trabajo y su enriquecimiento en tres campos — notas de estudio
// (note), cómo lo cumple/demuestra en su proyecto (how) y material de
// apoyo propio, enlaces o referencias (support). Vive APARTE de
// char_progress a propósito: su avance no se suma al contador oficial
// de 84 puntos del estándar.
export const guideProgress = sqliteTable(
  "guide_progress",
  {
    projectId: text("project_id").notNull(),
    // Clave del renglón: "C1-1"…"C3-2" (conocimientos), "AHV1"…"AHV4"
    // (actitudes/hábitos/valores) o "G1-1"…"G4-9" (glosario), según el
    // catálogo.
    itemKey: text("item_key").notNull(),
    status: text("status", { enum: STATUS_VALUES })
      .notNull()
      .default("pendiente"),
    note: text("note").notNull().default(""),
    how: text("how").notNull().default(""),
    support: text("support").notNull().default(""),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" })
      .notNull()
      .$defaultFn(() => new Date()),
  },
  (t) => [primaryKey({ columns: [t.projectId, t.itemKey] })],
);

// Palomitas de la lista de verificación de requerimientos de cada
// característica: una fila por (proyecto, característica, renglón)
// que el usuario ha tocado ALGUNA VEZ en el sistema de checklists. La
// fila existe aunque la palomita se haya quitado después (checked=0):
// su sola presencia marca la característica como «tocada», y desde
// ese primer toque el estado de la característica se DERIVA de su
// texto y sus palomitas (ver deriveCharStatus en el cliente). Las
// características sin ninguna fila conservan el estado guardado en
// char_progress tal cual (herencia de los estados marcados a mano
// antes de que existieran las listas activables). Los renglones
// salen de la plantilla oficial fija del estándar, así que el índice
// es estable entre sesiones.
export const checkProgress = sqliteTable(
  "check_progress",
  {
    projectId: text("project_id").notNull(),
    charKey: text("char_key").notNull(),
    itemIndex: integer("item_index").notNull(),
    checked: integer("checked").notNull().default(0),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" })
      .notNull()
      .$defaultFn(() => new Date()),
  },
  (t) => [primaryKey({ columns: [t.projectId, t.charKey, t.itemIndex] })],
);

// Perfiles de estilo editorial (etapa 3 de la evolución universal):
// la identidad de presentación de los documentos — textos de
// portada/encabezado/pie, colores, tipografías y tamaños base,
// márgenes y espaciados — como CONFIGURACIÓN (una fila por perfil,
// su config completa en JSON), no como código. El motor de PDF lee
// los valores del perfil asignado al proyecto; ningún valor de
// identidad vive en el motor. Un perfil integrado nace con la
// herramienta y no se puede borrar: «neutro» (profesional, sin
// nombre de persona ni consultoría: es el predeterminado de los
// proyectos nuevos). El integrado SÍ
// se pueden editar, duplicar y restaurar a sus valores canónicos
// (restoreStyleProfile). La forma exacta del JSON la define
// profileConfigSchema en actions.ts y el tipo StyleProfileConfig
// en el cliente (client/src/profiles.ts); los valores canónicos de
// los integrados viven en server/src/profile-defaults.ts.
export const styleProfiles = sqliteTable("style_profiles", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  builtin: integer("builtin").notNull().default(0),
  config: text("config").notNull().default("{}"),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// Ajustes del artefacto (clave/valor): hoy solo el tema visual
// elegido por el usuario («azul» | «morado»); solo cambia la paleta.
export const settings = sqliteTable("settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull().default(""),
});

// Imágenes/diagramas que el usuario adjunta en su editor completo: una fila
// por imagen, ligada a un proyecto y a un ámbito («char» = una
// característica o el desempeño, con ref_key = charKey; «product» = el
// documento del producto, con ref_key = productId). Los bytes viven en
// ctx.blobs bajo blob_key; aquí solo va la referencia.
export const attachments = sqliteTable("attachments", {
  id: text("id").primaryKey(),
  projectId: text("project_id").notNull(),
  scope: text("scope", { enum: ["char", "product"] }).notNull(),
  refKey: text("ref_key").notNull(),
  blobKey: text("blob_key").notNull(),
  name: text("name").notNull().default(""),
  mime: text("mime").notNull().default(""),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});
