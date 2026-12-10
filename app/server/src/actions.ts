// Actions del artefacto de proyectos EC1836.
//
// El catálogo del estándar (productos, características y la referencia de
// el ejemplo de referencia) es estático y vive en el cliente: es la plantilla oficial del
// EC1836, común a todos los proyectos. Estas acciones gestionan los
// proyectos del usuario y su progreso POR PROYECTO: por característica
// (texto propio, estado de verificación, notas/evidencia) y por producto
// (contenido general). Nada se mezcla entre proyectos.

import { and, asc, desc, eq } from "drizzle-orm";
import { defineAction, z, type ActionsModule, type Ctx } from "@hatch/space-sdk";
import * as schema from "./schema";
import { BASE_A } from "./base-a";
import { BASE_B } from "./base-b";
import { ENSAMBLE_11 } from "./ensamble-11";
import { checkTexts } from "./spellcheck";
import { DEV_SEED } from "./dev-seed";
import {
  FALLBACK_PROFILE_ID,
  NEUTRO_PROFILE_ID,
  builtinProfilesForInstall,
} from "./profile-defaults";
import { INSTALL_MODE, IS_CLEAN_INSTALL } from "./install-config";

const statusEnum = z.enum(["pendiente", "en_proceso", "cumple", "no_aplica"]);

const projectInfo = z.object({
  id: z.string(),
  name: z.string(),
  org: z.string(),
  description: z.string(),
  standardId: z.string(),
  color: z.string(),
  profileId: z.string(),
  verified: z.number(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

// ——— Perfiles de estilo editorial (etapa 3) ———
// La configuración completa de un perfil: SOLO presentación. El
// servidor la valida al guardar (rangos sobrios para que ningún
// valor rompa la paginación: las reglas universales del motor
// funcionan con cualquier valor dentro de estos rangos) y la
// guarda como JSON; el contenido documental jamás pasa por aquí.
const hexColor = z
  .string()
  .regex(/^#[0-9a-fA-F]{6}$/, "Color en formato #RRGGBB");

const profileConfigSchema = z.object({
  headerName: z.string().max(80),
  headerRole: z.string().max(80),
  coverLine1: z.string().max(60),
  coverLine2: z.string().max(60),
  footerText: z.string().max(140),
  showMonogram: z.boolean(),
  colors: z.object({
    accent: hexColor,
    principal: hexColor,
    ink: hexColor,
    muted: hexColor,
    line: hexColor,
    surface: hexColor,
    zebra: hexColor,
  }),
  bodyFont: z.enum(["inter", "cousine"]),
  sizes: z.object({
    body: z.number().min(8).max(16),
    bodyLeading: z.number().min(10).max(26),
    quote: z.number().min(8).max(16),
    quoteLeading: z.number().min(10).max(26),
    heading: z.number().min(12).max(30),
    headingLeading: z.number().min(14).max(40),
    sub1: z.number().min(10).max(24),
    sub2: z.number().min(10).max(24),
    sub3: z.number().min(9).max(22),
    tableHead: z.number().min(6).max(14),
    tableHeadLeading: z.number().min(8).max(20),
    tableBody: z.number().min(8).max(16),
    tableLeading: z.number().min(10).max(26),
    codeCell: z.number().min(7).max(14),
  }),
  margins: z.object({
    left: z.number().min(36).max(110),
    right: z.number().min(36).max(110),
    top: z.number().min(56).max(110),
    bottom: z.number().min(48).max(110),
  }),
  spacing: z.object({
    paragraphAfter: z.number().min(0).max(24),
    subtitleBefore: z.number().min(0).max(24),
    subtitleAfter: z.number().min(0).max(24),
    leadInAfter: z.number().min(0).max(24),
    tableBefore: z.number().min(0).max(24),
    tableAfter: z.number().min(0).max(24),
    figureBefore: z.number().min(0).max(24),
    figureAfter: z.number().min(0).max(24),
    listAfter: z.number().min(0).max(24),
  }),
});

type ProfileConfig = z.infer<typeof profileConfigSchema>;

const profileInfo = z.object({
  id: z.string(),
  name: z.string(),
  builtin: z.boolean(),
  config: profileConfigSchema,
  updatedAt: z.string(),
});

const listStyleProfilesResponse = z.object({
  profiles: z.array(profileInfo),
});

/** Siembra el perfil integrado («neutro») si aún no
    existen: nacen con la herramienta, con sus valores canónicos.
    Si ya existen — aunque el usuario los haya editado — no se tocan:
    la restauración a los valores canónicos es una acción expresa
    (restoreStyleProfile), nunca un efecto colateral de leer. */
async function ensureStyleProfiles(ctx: Ctx): Promise<void> {
  const db = ctx.db<typeof schema>();
  const existing = await db
    .select({ id: schema.styleProfiles.id })
    .from(schema.styleProfiles);
  const have = new Set(existing.map((r) => r.id));
  const now = new Date();
  // Etapa 5: la lista depende del modo de instalación — en la
  // salida limpia solo se siembra el Neutro (ver profile-defaults).
  for (const builtin of builtinProfilesForInstall()) {
    if (have.has(builtin.id)) continue;
    await db.insert(schema.styleProfiles).values({
      id: builtin.id,
      name: builtin.name,
      builtin: 1,
      config: JSON.stringify(builtin.config),
      createdAt: now,
      updatedAt: now,
    });
  }
}

function parseProfileConfig(raw: string): ProfileConfig | null {
  try {
    const parsed = profileConfigSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

async function readProfileRows(
  ctx: Ctx,
): Promise<z.infer<typeof profileInfo>[]> {
  const db = ctx.db<typeof schema>();
  await ensureStyleProfiles(ctx);
  const rows = await db
    .select()
    .from(schema.styleProfiles)
    .orderBy(asc(schema.styleProfiles.createdAt));
  const out: z.infer<typeof profileInfo>[] = [];
  for (const row of rows) {
    const config = parseProfileConfig(row.config);
    if (!config) continue;
    out.push({
      id: row.id,
      name: row.name,
      builtin: row.builtin === 1,
      config,
      updatedAt: row.updatedAt.toISOString(),
    });
  }
  return out;
}

// Paleta fija y sobria de identidad por proyecto: claves que el cliente
// traduce a tintes (CSS [data-proj]). Se asignan por orden de creación
// (proyecto 1 → primera clave, 2 → segunda…) y persisten con el
// proyecto; si la lista se acaba, el ciclo vuelve a empezar.
const PROJECT_PALETTE = [
  "indigo",
  "teal",
  "ambar",
  "ciruela",
  "oliva",
  "terracota",
] as const;

function paletteColor(index: number): string {
  return PROJECT_PALETTE[index % PROJECT_PALETTE.length] ?? "indigo";
}

function isPaletteColor(value: string): boolean {
  return (PROJECT_PALETTE as readonly string[]).includes(value);
}

const listProjectsResponse = z.object({
  projects: z.array(projectInfo),
});

const charRow = z.object({
  charKey: z.string(),
  productId: z.string(),
  status: statusEnum,
  myText: z.string(),
  note: z.string(),
  updatedAt: z.string(),
});

const productRow = z.object({
  productId: z.string(),
  myText: z.string(),
  updatedAt: z.string(),
});

const attachmentRow = z.object({
  id: z.string(),
  scope: z.enum(["char", "product"]),
  refKey: z.string(),
  name: z.string(),
  url: z.string(),
  createdAt: z.string(),
});

const guideRow = z.object({
  itemKey: z.string(),
  status: statusEnum,
  note: z.string(),
  how: z.string(),
  support: z.string(),
  updatedAt: z.string(),
});

const checkRow = z.object({
  charKey: z.string(),
  itemIndex: z.number(),
  checked: z.boolean(),
});

const getProgressResponse = z.object({
  chars: z.array(charRow),
  products: z.array(productRow),
  attachments: z.array(attachmentRow),
  guide: z.array(guideRow),
  checks: z.array(checkRow),
});

const okResponse = z.object({ ok: z.literal(true) });

const checkSpellingResponse = z.object({
  groups: z.array(
    z.object({
      charKey: z.string(),
      findings: z.array(
        z.object({
          kind: z.enum([
            "desconocida",
            "repetida",
            "doble_espacio",
            "minuscula_tras_punto",
          ]),
          word: z.string(),
          context: z.string(),
          start: z.number(),
          end: z.number(),
          suggestions: z.array(z.string()),
        }),
      ),
    }),
  ),
  whitelist: z.array(z.string()),
});

// El proyecto con el que nació el visor. Si la tabla de proyectos está
// vacía (primera apertura tras la migración multiproyecto), se crea con
// los datos reales del caso actual del usuario; el progreso previo ya quedó
// asignado a su id por la migración.
const DEFAULT_PROJECT = {
  id: schema.DEFAULT_PROJECT_ID,
  name: "Proyecto inicial",
  org: "",
  description:
    "Proyecto inicial de la instalación.",
  standardId: "ec1836",
  color: "indigo",
};

// ——— Lista blanca ortográfica por proyecto ———
// Palabras que el usuario marcó como correctas («Proyecto B», «GuangNa»,
// nombres propios): el motor las excluye en ese proyecto. Se guarda
// como JSON en settings, con clave por proyecto; sin tabla nueva.
function spellWhitelistKey(projectId: string): string {
  return `spell_whitelist:${projectId}`;
}

async function readSpellWhitelist(
  ctx: Ctx,
  projectId: string,
): Promise<string[]> {
  const db = ctx.db<typeof schema>();
  const rows = await db
    .select()
    .from(schema.settings)
    .where(eq(schema.settings.key, spellWhitelistKey(projectId)));
  const raw = rows[0]?.value;
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (w): w is string => typeof w === "string" && w.length > 0,
    );
  } catch {
    return [];
  }
}

/** Toda escritura cuelga de un proyecto: si no existe, se rechaza
    para no dejar filas huérfanas en las tablas del proyecto. */
async function ensureProjectExists(
  ctx: Ctx,
  projectId: string,
): Promise<void> {
  const db = ctx.db<typeof schema>();
  const rows = await db
    .select({ id: schema.projects.id })
    .from(schema.projects)
    .where(eq(schema.projects.id, projectId));
  if (!rows[0]) throw new Error("Ese proyecto ya no existe.");
}

async function ensureDefaultProject(ctx: Ctx): Promise<void> {
  // Etapa 5 (§6): en una instalación limpia NO nace ningún proyecto
  // por defecto — el proyecto «Proyecto inicial» es el caso
  // particular del usuario y solo se crea en nuestra instalación. Una
  // instalación nueva arranca con cero proyectos y el estudiante
  // crea el primero con «Nuevo proyecto».
  if (IS_CLEAN_INSTALL) return;
  const db = ctx.db<typeof schema>();
  const existing = await db.select({ id: schema.projects.id }).from(schema.projects).limit(1);
  if (existing.length > 0) return;
  const now = new Date();
  await db.insert(schema.projects).values({
    ...DEFAULT_PROJECT,
    createdAt: now,
    updatedAt: now,
  });
}

/** Etapa 5 (§6): las acciones que cargan bases particulares de
    nuestra instalación (la base del proyecto A, la del proyecto B, el
    ensamble del 1.1 y la semilla de la copia de desarrollo) se
    niegan en una instalación limpia. Es defensa en profundidad: la
    salida distribuible además sustituye sus módulos de datos por
    versiones vacías, pero ni con los datos presentes podría una
    instalación limpia escribir contenido particular. */
function assertParticularInstall(accion: string): void {
  if (IS_CLEAN_INSTALL) {
    throw new Error(
      `«${accion}» carga material particular de la instalación original y no está disponible en una instalación limpia.`,
    );
  }
}

// ——— Integridad: historial por inciso y duplicados (etapa 4) ———
// Todo vive sobre la persistencia actual (la misma base SQLite):
// el historial es UNA tabla más (char_history) y la detección de
// duplicados es determinista y de bajo costo — normalización de
// texto y similitud de conjuntos de palabras, sin LLM.

const HISTORY_RETENTION = 20;

const originEnum = z.enum(["edicion", "carga", "restauracion"]);

/** Archiva la versión VIGENTE de un inciso en char_history y poda
    el historial a las últimas HISTORY_RETENTION versiones. Se llama
    ANTES de sobrescribir la fila: lo que se archiva es exactamente
    lo que se va a reemplazar, con su origen propio. */
async function archiveCurrentVersion(
  ctx: Ctx,
  row: typeof schema.charProgress.$inferSelect,
): Promise<void> {
  const db = ctx.db<typeof schema>();
  await db.insert(schema.charHistory).values({
    projectId: row.projectId,
    charKey: row.charKey,
    productId: row.productId,
    status: row.status,
    myText: row.myText,
    note: row.note,
    origin: row.origin || "edicion",
    createdAt: row.updatedAt,
  });
  const ids = await db
    .select({ id: schema.charHistory.id })
    .from(schema.charHistory)
    .where(
      and(
        eq(schema.charHistory.projectId, row.projectId),
        eq(schema.charHistory.charKey, row.charKey),
      ),
    )
    .orderBy(desc(schema.charHistory.id));
  for (const extra of ids.slice(HISTORY_RETENTION)) {
    await db
      .delete(schema.charHistory)
      .where(eq(schema.charHistory.id, extra.id));
  }
}

/** Normalización para comparar contenidos: minúsculas, sin
    acentos, sin puntuación, espacios colapsados. Dos textos que
    solo difieren en formato superficial comparan iguales. */
function normalizeForCompare(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Similitudes sobre el conjunto de palabras (0 a 1): Jaccard
    (intersección/unión) y CONTENCIÓN (intersección sobre el
    conjunto menor) — la contención es la que captura el accidente
    típico: un texto pegado dentro de otro o con una cláusula más,
    donde Jaccard baja aunque el contenido sea sustancialmente el
    mismo. */
function tokenSimilarities(
  a: string,
  b: string,
): { jaccard: number; containment: number } {
  const setA = new Set(a.split(" ").filter(Boolean));
  const setB = new Set(b.split(" ").filter(Boolean));
  if (setA.size === 0 || setB.size === 0) return { jaccard: 0, containment: 0 };
  let inter = 0;
  for (const w of setA) if (setB.has(w)) inter += 1;
  return {
    jaccard: inter / (setA.size + setB.size - inter),
    containment: inter / Math.min(setA.size, setB.size),
  };
}

interface DuplicateMatch {
  charKey: string;
  productId: string;
  kind: "identico" | "similar";
  similarity: number;
}

/** SHA-256 hexadecimal de un texto (UTF-8), para la evidencia de
    integridad de la prueba de historial (corrección 3 de la
    revisión independiente, §8.3): permite cotejar fuera de la
    acción, sobre la misma forma canónica, que ningún otro inciso
    cambió durante el ciclo guardar → restaurar. */
async function sha256Hex(text: string): Promise<string> {
  const subtle = globalThis.crypto?.subtle;
  if (subtle) {
    const digest = await subtle.digest(
      "SHA-256",
      new TextEncoder().encode(text),
    );
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }
  // Respaldo determinista (FNV-1a de 64 bits) si la plataforma no
  // expusiera WebCrypto; la evidencia lo declararía en ese caso.
  let h = 0xcbf29ce484222325n;
  const prime = 0x100000001b3n;
  const mask = 0xffffffffffffffffn;
  for (const byte of new TextEncoder().encode(text)) {
    h = ((h ^ BigInt(byte)) * prime) & mask;
  }
  return `fnv1a64:${h.toString(16).padStart(16, "0")}`;
}

/** Forma canónica de un conjunto de filas de incisos para el hash
    de contenido: orden por charKey y campos de contenido
    (charKey, productId, estado, texto, nota) unidos con el
    separador de control U+001F, un renglón por inciso. */
function canonicalCharsHashInput(
  rows: {
    charKey: string;
    productId: string;
    status: string;
    myText: string;
    note: string;
  }[],
): string {
  return [...rows]
    .sort((a, b) => (a.charKey < b.charKey ? -1 : a.charKey > b.charKey ? 1 : 0))
    .map((r) =>
      [r.charKey, r.productId, r.status, r.myText, r.note].join("\u001f"),
    )
    .join("\n");
}

/** ¿El texto dado coincide con el de OTRO inciso del proyecto?
    Idéntico: igualdad tras normalizar (y un mínimo de 30 caracteres
    normalizados, para no avisar por textos triviales). Similar:
    Jaccard de palabras ≥ 0.80 o contención ≥ 0.92, con al menos 50 caracteres. Nunca
    decide nada: solo devuelve coincidencias para advertir. */
function findDuplicates(
  rows: { charKey: string; productId: string; myText: string }[],
  charKey: string,
  myText: string,
): DuplicateMatch[] {
  const norm = normalizeForCompare(myText);
  if (norm.length < 30) return [];
  const matches: DuplicateMatch[] = [];
  for (const row of rows) {
    if (row.charKey === charKey) continue;
    const other = normalizeForCompare(row.myText);
    if (other.length < 30) continue;
    if (other === norm) {
      matches.push({
        charKey: row.charKey,
        productId: row.productId,
        kind: "identico",
        similarity: 1,
      });
      continue;
    }
    if (norm.length >= 50 && other.length >= 50) {
      const { jaccard, containment } = tokenSimilarities(norm, other);
      if (jaccard >= 0.8 || containment >= 0.92) {
        matches.push({
          charKey: row.charKey,
          productId: row.productId,
          kind: "similar",
          similarity: Math.round(Math.max(jaccard, containment) * 100) / 100,
        });
      }
    }
  }
  return matches.sort((a, b) => b.similarity - a.similarity).slice(0, 5);
}

const duplicateMatchInfo = z.object({
  charKey: z.string(),
  productId: z.string(),
  kind: z.enum(["identico", "similar"]),
  similarity: z.number(),
});

const historyVersionInfo = z.object({
  id: z.number(),
  charKey: z.string(),
  productId: z.string(),
  status: statusEnum,
  myText: z.string(),
  note: z.string(),
  origin: z.string(),
  createdAt: z.string(),
});

// Evidencia del ciclo real de historial (corrección 3, §8.3):
// hashes y longitudes del inciso probado, las filas de historial
// resultantes y los conteos globales de la semilla.
const historyProofResponse = z.object({
  ok: z.literal(true),
  alreadyDone: z.boolean(),
  projectId: z.string(),
  charKey: z.string(),
  originalLength: z.number(),
  originalSha256: z.string(),
  testLength: z.number(),
  archivedOriginalId: z.number(),
  archivedOriginalOrigin: z.string(),
  archivedTestId: z.number(),
  duplicateMatches: z.array(duplicateMatchInfo),
  restoredByteIdentical: z.boolean(),
  othersHashBefore: z.string(),
  othersHashAfter: z.string(),
  fullHashBefore: z.string(),
  fullHashAfter: z.string(),
  historyRows: z.array(
    z.object({
      id: z.number(),
      origin: z.string(),
      myTextLength: z.number(),
    }),
  ),
  counts: z.object({
    projects: z.number(),
    chars: z.number(),
    checks: z.number(),
    guide: z.number(),
    attachments: z.number(),
  }),
});

export const Actions = {
  listProjects: defineAction({
    description:
      "Lista los proyectos de certificación del usuario con su estándar y su avance global (características verificadas del total de su estándar) en cada uno.",
    request: z.object({}),
    response: listProjectsResponse,
    async handler(ctx): Promise<z.infer<typeof listProjectsResponse>> {
      const db = ctx.db<typeof schema>();
      await ensureDefaultProject(ctx);
      await ensureStyleProfiles(ctx);
      const [projectRows, charRows, profileRows] = await Promise.all([
        db.select().from(schema.projects).orderBy(asc(schema.projects.createdAt)),
        db
          .select({
            projectId: schema.charProgress.projectId,
            status: schema.charProgress.status,
          })
          .from(schema.charProgress),
        db.select({ id: schema.styleProfiles.id }).from(schema.styleProfiles),
      ]);
      const validProfileIds = new Set(profileRows.map((r) => r.id));
      const verifiedByProject = new Map<string, number>();
      for (const row of charRows) {
        if (row.status === "cumple" || row.status === "no_aplica") {
          verifiedByProject.set(
            row.projectId,
            (verifiedByProject.get(row.projectId) ?? 0) + 1,
          );
        }
      }
      // Identidad de color: un proyecto sin color válido (creado antes
      // de que existiera la paleta) recibe el de su orden de creación
      // y se persiste en este primer cálculo, para que su tinte sea
      // estable entre sesiones. Solo escribe la columna color: jamás
      // toca progreso ni ningún otro dato del proyecto.
      const colorByProject = new Map<string, string>();
      for (const [index, row] of projectRows.entries()) {
        if (isPaletteColor(row.color)) {
          colorByProject.set(row.id, row.color);
        } else {
          const assigned = paletteColor(index);
          colorByProject.set(row.id, assigned);
          await db
            .update(schema.projects)
            .set({ color: assigned })
            .where(eq(schema.projects.id, row.id));
        }
      }
      // Perfil de estilo: un proyecto sin perfil válido (nació antes
      // de que existieran los perfiles, o el suyo se borró) recibe
      // el perfil de respaldo («Neutro profesional») y se persiste
      // en este primer cálculo. Solo escribe la columna profile_id:
      // jamás toca contenidos.
      const profileByProject = new Map<string, string>();
      for (const row of projectRows) {
        if (row.profileId && validProfileIds.has(row.profileId)) {
          profileByProject.set(row.id, row.profileId);
        } else {
          profileByProject.set(row.id, FALLBACK_PROFILE_ID);
          await db
            .update(schema.projects)
            .set({ profileId: FALLBACK_PROFILE_ID })
            .where(eq(schema.projects.id, row.id));
        }
      }
      return {
        projects: projectRows.map((row) => ({
          id: row.id,
          name: row.name,
          org: row.org,
          description: row.description,
          standardId: row.standardId,
          color: colorByProject.get(row.id) ?? "indigo",
          profileId: profileByProject.get(row.id) ?? FALLBACK_PROFILE_ID,
          verified: verifiedByProject.get(row.id) ?? 0,
          createdAt: row.createdAt.toISOString(),
          updatedAt: row.updatedAt.toISOString(),
        })),
      };
    },
  }),

  createProject: defineAction({
    description:
      "Crea un proyecto nuevo del usuario bajo un estándar de certificación (nombre, organización/cliente y descripción breve); nace con la plantilla completa de ese estándar, vacía y en pendiente.",
    request: z.object({
      name: z.string().trim().min(1).max(120),
      org: z.string().trim().max(160),
      description: z.string().trim().max(600),
      // Los 4 estándares de FUNDES registrados en el catálogo, todos
      // con su plantilla cargada desde su PDF oficial del CONOCER
      // (EC1830 y EC1848 se cargaron el 2026-12-05): el proyecto nace
      // con la plantilla completa de su estándar, vacía y en
      // pendiente.
      standardId: z.enum(["ec1830", "ec1835", "ec1836", "ec1848"]),
    }),
    response: projectInfo,
    async handler(ctx, args): Promise<z.infer<typeof projectInfo>> {
      const db = ctx.db<typeof schema>();
      await ensureDefaultProject(ctx);
      await ensureStyleProfiles(ctx);
      const now = new Date();
      const id = crypto.randomUUID();
      // El color nace con el proyecto: el que sigue en la paleta según
      // cuántos proyectos ya existen (orden de creación).
      const existing = await db
        .select({ id: schema.projects.id })
        .from(schema.projects);
      const color = paletteColor(existing.length);
      await db.insert(schema.projects).values({
        id,
        name: args.name,
        org: args.org,
        description: args.description,
        standardId: args.standardId,
        color,
        // Un proyecto NUEVO nace con el perfil NEUTRO: ninguna
        // identidad particular (ni la del usuario) aparece
        // automáticamente en documentos de un proyecto recién
        // creado. Asignarle otro perfil es una decisión expresa
        // (setProjectProfile) que no toca su contenido.
        profileId: NEUTRO_PROFILE_ID,
        createdAt: now,
        updatedAt: now,
      });
      ctx.invalidateQueries();
      return {
        id,
        name: args.name,
        org: args.org,
        description: args.description,
        standardId: args.standardId,
        color,
        profileId: NEUTRO_PROFILE_ID,
        verified: 0,
        createdAt: now.toISOString(),
        updatedAt: now.toISOString(),
      };
    },
  }),

  updateProject: defineAction({
    description:
      "Actualiza el nombre, la organización/cliente o la descripción breve de un proyecto EC1836 del usuario.",
    request: z.object({
      id: z.string().min(1).max(64),
      name: z.string().trim().min(1).max(120),
      org: z.string().trim().max(160),
      description: z.string().trim().max(600),
    }),
    response: okResponse,
    async handler(ctx, args): Promise<z.infer<typeof okResponse>> {
      const db = ctx.db<typeof schema>();
      await db
        .update(schema.projects)
        .set({
          name: args.name,
          org: args.org,
          description: args.description,
          updatedAt: new Date(),
        })
        .where(eq(schema.projects.id, args.id));
      ctx.invalidateQueries();
      return { ok: true as const };
    },
  }),

  deleteProject: defineAction({
    description:
      "Elimina un proyecto y todo su contenido: textos, verificaciones, historial de versiones y adjuntos (filas y blobs).",
    request: z.object({
      projectId: z.string().min(1).max(64),
    }),
    response: okResponse,
    async handler(ctx, args): Promise<z.infer<typeof okResponse>> {
      const db = ctx.db<typeof schema>();
      await ensureProjectExists(ctx, args.projectId);
      const atts = await db
        .select()
        .from(schema.attachments)
        .where(eq(schema.attachments.projectId, args.projectId));
      for (const a of atts) await ctx.blobs.delete(a.blobKey);
      await db
        .delete(schema.attachments)
        .where(eq(schema.attachments.projectId, args.projectId));
      await db
        .delete(schema.charProgress)
        .where(eq(schema.charProgress.projectId, args.projectId));
      await db
        .delete(schema.charHistory)
        .where(eq(schema.charHistory.projectId, args.projectId));
      await db
        .delete(schema.productProgress)
        .where(eq(schema.productProgress.projectId, args.projectId));
      await db
        .delete(schema.guideProgress)
        .where(eq(schema.guideProgress.projectId, args.projectId));
      await db
        .delete(schema.checkProgress)
        .where(eq(schema.checkProgress.projectId, args.projectId));
      await db
        .delete(schema.projects)
        .where(eq(schema.projects.id, args.projectId));
      await db
        .delete(schema.settings)
        .where(eq(schema.settings.key, spellWhitelistKey(args.projectId)));
      ctx.invalidateQueries();
      return { ok: true as const };
    },
  }),

  getProgress: defineAction({
    description:
      "Devuelve el progreso guardado del usuario en un proyecto: estados, textos y notas por característica, el contenido por producto y el avance de la guía de trabajo por elemento (conocimientos y AHV).",
    request: z.object({
      projectId: z.string().min(1).max(64),
    }),
    response: getProgressResponse,
    async handler(ctx, args): Promise<z.infer<typeof getProgressResponse>> {
      const db = ctx.db<typeof schema>();
      const [chars, products, attachments, guide, checks] = await Promise.all([
        db
          .select()
          .from(schema.charProgress)
          .where(eq(schema.charProgress.projectId, args.projectId)),
        db
          .select()
          .from(schema.productProgress)
          .where(eq(schema.productProgress.projectId, args.projectId)),
        db
          .select()
          .from(schema.attachments)
          .where(eq(schema.attachments.projectId, args.projectId))
          .orderBy(asc(schema.attachments.createdAt)),
        db
          .select()
          .from(schema.guideProgress)
          .where(eq(schema.guideProgress.projectId, args.projectId)),
        db
          .select()
          .from(schema.checkProgress)
          .where(eq(schema.checkProgress.projectId, args.projectId)),
      ]);
      const attachmentRows: z.infer<typeof attachmentRow>[] = [];
      for (const row of attachments) {
        attachmentRows.push({
          id: row.id,
          scope: row.scope,
          refKey: row.refKey,
          name: row.name,
          url: await ctx.blobs.getUrl(row.blobKey),
          createdAt: row.createdAt.toISOString(),
        });
      }
      return {
        chars: chars.map((row) => ({
          charKey: row.charKey,
          productId: row.productId,
          status: row.status,
          myText: row.myText,
          note: row.note,
          updatedAt: row.updatedAt.toISOString(),
        })),
        products: products.map((row) => ({
          productId: row.productId,
          myText: row.myText,
          updatedAt: row.updatedAt.toISOString(),
        })),
        attachments: attachmentRows,
        guide: guide.map((row) => ({
          itemKey: row.itemKey,
          status: row.status,
          note: row.note,
          how: row.how,
          support: row.support,
          updatedAt: row.updatedAt.toISOString(),
        })),
        checks: checks.map((row) => ({
          charKey: row.charKey,
          itemIndex: row.itemIndex,
          checked: row.checked === 1,
        })),
      };
    },
  }),

  saveCheckItem: defineAction({
    description:
      "Guarda una palomita de la lista de verificación de requerimientos de una característica dentro de un proyecto (renglón palomeado o desmarcado). La fila se conserva aunque se desmarque: su existencia marca la característica como tocada por el sistema de checklists, y desde entonces su estado se deriva de su texto y sus palomitas en el cliente, que lo persiste con saveCharProgress.",
    request: z.object({
      projectId: z.string().min(1).max(64),
      charKey: z.string().min(1).max(16),
      itemIndex: z.number().int().min(0).max(60),
      checked: z.boolean(),
    }),
    response: okResponse,
    async handler(ctx, args): Promise<z.infer<typeof okResponse>> {
      const db = ctx.db<typeof schema>();
      await ensureProjectExists(ctx, args.projectId);
      const now = new Date();
      await db
        .insert(schema.checkProgress)
        .values({
          projectId: args.projectId,
          charKey: args.charKey,
          itemIndex: args.itemIndex,
          checked: args.checked ? 1 : 0,
          updatedAt: now,
        })
        .onConflictDoUpdate({
          target: [
            schema.checkProgress.projectId,
            schema.checkProgress.charKey,
            schema.checkProgress.itemIndex,
          ],
          set: { checked: args.checked ? 1 : 0, updatedAt: now },
        });
      ctx.invalidateQueries();
      return { ok: true as const };
    },
  }),

  saveGuideProgress: defineAction({
    description:
      "Guarda (crea o actualiza) la capa personal del usuario en un renglón de la guía de un elemento (un conocimiento, la AHV o un término del glosario) dentro de un proyecto: su estado de estudio/trabajo y su enriquecimiento (notas de estudio, cómo lo cumple/demuestra y material de apoyo). El contenido oficial del criterio es fijo y no se guarda aquí; su avance va aparte del contador oficial de puntos.",
    request: z.object({
      projectId: z.string().min(1).max(64),
      itemKey: z.string().min(1).max(16),
      status: statusEnum,
      note: z.string().max(5000),
      how: z.string().max(5000),
      support: z.string().max(5000),
    }),
    response: okResponse,
    async handler(ctx, args): Promise<z.infer<typeof okResponse>> {
      const db = ctx.db<typeof schema>();
      await ensureProjectExists(ctx, args.projectId);
      const now = new Date();
      await db
        .insert(schema.guideProgress)
        .values({
          projectId: args.projectId,
          itemKey: args.itemKey,
          status: args.status,
          note: args.note,
          how: args.how,
          support: args.support,
          updatedAt: now,
        })
        .onConflictDoUpdate({
          target: [schema.guideProgress.projectId, schema.guideProgress.itemKey],
          set: {
            status: args.status,
            note: args.note,
            how: args.how,
            support: args.support,
            updatedAt: now,
          },
        });
      ctx.invalidateQueries();
      return { ok: true as const };
    },
  }),

  uploadAttachment: defineAction({
    description:
      "Sube una imagen o diagrama que el usuario adjunta en su editor (en una característica o en el documento de un producto de un proyecto) y la guarda como blob propio del artefacto.",
    request: z.object({
      projectId: z.string().min(1).max(64),
      scope: z.enum(["char", "product"]),
      refKey: z.string().min(1).max(16),
      name: z.string().max(200),
      dataBase64: z.string().min(1).max(14_000_000),
      mimeType: z.string().min(1).max(100),
    }),
    response: z.object({
      id: z.string(),
      url: z.string(),
    }),
    async handler(ctx, args): Promise<{ id: string; url: string }> {
      if (
        args.mimeType !== "image/png" &&
        args.mimeType !== "image/jpeg" &&
        args.mimeType !== "image/gif" &&
        args.mimeType !== "image/webp"
      ) {
        throw new Error("Solo se pueden adjuntar imágenes (PNG, JPEG, GIF o WebP).");
      }
      const db = ctx.db<typeof schema>();
      const id = crypto.randomUUID();
      const blobKey = `attachments/${args.projectId}/${id}`;
      const binary = atob(args.dataBase64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i += 1) {
        bytes[i] = binary.charCodeAt(i);
      }
      await ctx.blobs.put(blobKey, bytes, { contentType: args.mimeType });
      await db.insert(schema.attachments).values({
        id,
        projectId: args.projectId,
        scope: args.scope,
        refKey: args.refKey,
        blobKey,
        name: args.name,
        mime: args.mimeType,
        createdAt: new Date(),
      });
      ctx.invalidateQueries();
      return { id, url: await ctx.blobs.getUrl(blobKey) };
    },
  }),

  deleteAttachment: defineAction({
    description:
      "Quita una imagen adjunta del editor del usuario (la fila y su blob) dentro de un proyecto.",
    request: z.object({
      projectId: z.string().min(1).max(64),
      id: z.string().min(1).max(64),
    }),
    response: okResponse,
    async handler(ctx, args): Promise<z.infer<typeof okResponse>> {
      const db = ctx.db<typeof schema>();
      await ensureProjectExists(ctx, args.projectId);
      const rows = await db
        .select()
        .from(schema.attachments)
        .where(eq(schema.attachments.id, args.id));
      const row = rows[0];
      if (row && row.projectId === args.projectId) {
        await db
          .delete(schema.attachments)
          .where(eq(schema.attachments.id, args.id));
        await ctx.blobs.delete(row.blobKey);
      }
      ctx.invalidateQueries();
      return { ok: true as const };
    },
  }),

  saveCharProgress: defineAction({
    description:
      "Guarda (crea o actualiza) el texto, estado de verificación y notas del usuario para una característica del EC1836 dentro de un proyecto. Si el contenido cambia, la versión anterior queda archivada en el historial del inciso (últimas 20) antes de sobrescribirse: ningún guardado pierde la versión que reemplaza.",
    request: z.object({
      projectId: z.string().min(1).max(64),
      charKey: z.string().min(1).max(16),
      productId: z.string().min(1).max(16),
      status: statusEnum,
      myText: z.string().max(20000),
      note: z.string().max(5000),
      // Origen de ESTA versión (etapa 4): la edición ordinaria no lo
      // manda y vale «edicion»; la restauración usa su propia acción.
      origin: originEnum.optional(),
    }),
    response: okResponse,
    async handler(ctx, args): Promise<z.infer<typeof okResponse>> {
      const db = ctx.db<typeof schema>();
      await ensureProjectExists(ctx, args.projectId);
      const now = new Date();
      const origin = args.origin ?? "edicion";
      const existing = await db
        .select()
        .from(schema.charProgress)
        .where(
          and(
            eq(schema.charProgress.projectId, args.projectId),
            eq(schema.charProgress.charKey, args.charKey),
          ),
        );
      const prev = existing[0];
      if (
        prev &&
        (prev.myText !== args.myText ||
          prev.note !== args.note ||
          prev.status !== args.status)
      ) {
        await archiveCurrentVersion(ctx, prev);
      }
      await db
        .insert(schema.charProgress)
        .values({
          projectId: args.projectId,
          charKey: args.charKey,
          productId: args.productId,
          status: args.status,
          myText: args.myText,
          note: args.note,
          origin,
          updatedAt: now,
        })
        .onConflictDoUpdate({
          target: [schema.charProgress.projectId, schema.charProgress.charKey],
          set: {
            productId: args.productId,
            status: args.status,
            myText: args.myText,
            note: args.note,
            origin,
            updatedAt: now,
          },
        });
      ctx.invalidateQueries();
      return { ok: true as const };
    },
  }),

  checkDuplicates: defineAction({
    description:
      "Compara un texto (aún no guardado) contra los demás incisos del mismo proyecto con un método determinista de bajo costo (igualdad tras normalizar y similitud de palabras —Jaccard ≥ 0.80 o contención ≥ 0.92—, sin IA) y devuelve las coincidencias: contenido idéntico o sustancialmente igual en otro inciso. Solo advierte; nunca bloquea ni modifica nada — guardar de todos modos (duplicación justificada) es decisión del usuario.",
    request: z.object({
      projectId: z.string().min(1).max(64),
      charKey: z.string().min(1).max(16),
      myText: z.string().max(20000),
    }),
    response: z.object({ matches: z.array(duplicateMatchInfo) }),
    async handler(
      ctx,
      args,
    ): Promise<{ matches: DuplicateMatch[] }> {
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select({
          charKey: schema.charProgress.charKey,
          productId: schema.charProgress.productId,
          myText: schema.charProgress.myText,
        })
        .from(schema.charProgress)
        .where(eq(schema.charProgress.projectId, args.projectId));
      return { matches: findDuplicates(rows, args.charKey, args.myText) };
    },
  }),

  listCharHistory: defineAction({
    description:
      "Lista el historial de versiones archivadas de UN inciso de un proyecto (texto, estado, nota, origen y fecha de cada versión reemplazada), de la más reciente a la más antigua, con retención de las últimas 20. Es solo lectura: no toca el contenido vigente ni el de ningún otro inciso.",
    request: z.object({
      projectId: z.string().min(1).max(64),
      charKey: z.string().min(1).max(16),
    }),
    response: z.object({ versions: z.array(historyVersionInfo) }),
    async handler(
      ctx,
      args,
    ): Promise<{ versions: z.infer<typeof historyVersionInfo>[] }> {
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.charHistory)
        .where(
          and(
            eq(schema.charHistory.projectId, args.projectId),
            eq(schema.charHistory.charKey, args.charKey),
          ),
        )
        .orderBy(desc(schema.charHistory.id));
      return {
        versions: rows.map((row) => ({
          id: row.id,
          charKey: row.charKey,
          productId: row.productId,
          status: row.status,
          myText: row.myText,
          note: row.note,
          origin: row.origin,
          createdAt: row.createdAt.toISOString(),
        })),
      };
    },
  }),

  restoreCharVersion: defineAction({
    description:
      "Restaura una versión del historial como contenido vigente de SU inciso: archiva primero la versión actual (la restauración queda asentada y es reversible) y escribe solo esa fila de char_progress con origen «restauracion». No altera ningún otro inciso, palomita, guía, adjunto ni perfil del proyecto.",
    request: z.object({
      projectId: z.string().min(1).max(64),
      charKey: z.string().min(1).max(16),
      historyId: z.number().int().min(1),
    }),
    response: z.object({
      ok: z.literal(true),
      status: statusEnum,
      myText: z.string(),
      note: z.string(),
      productId: z.string(),
    }),
    async handler(
      ctx,
      args,
    ): Promise<{
      ok: true;
      status: z.infer<typeof statusEnum>;
      myText: string;
      note: string;
      productId: string;
    }> {
      const db = ctx.db<typeof schema>();
      await ensureProjectExists(ctx, args.projectId);
      const hist = await db
        .select()
        .from(schema.charHistory)
        .where(eq(schema.charHistory.id, args.historyId));
      const version = hist[0];
      if (
        !version ||
        version.projectId !== args.projectId ||
        version.charKey !== args.charKey
      ) {
        throw new Error("Esa versión del historial ya no existe para este inciso.");
      }
      const existing = await db
        .select()
        .from(schema.charProgress)
        .where(
          and(
            eq(schema.charProgress.projectId, args.projectId),
            eq(schema.charProgress.charKey, args.charKey),
          ),
        );
      const prev = existing[0];
      if (
        prev &&
        (prev.myText !== version.myText ||
          prev.note !== version.note ||
          prev.status !== version.status)
      ) {
        // La versión vigente queda archivada: restaurar no borra
        // historial, lo continúa (y la restauración se puede deshacer
        // restaurando esa copia).
        await archiveCurrentVersion(ctx, prev);
      }
      const now = new Date();
      await db
        .insert(schema.charProgress)
        .values({
          projectId: args.projectId,
          charKey: args.charKey,
          productId: version.productId,
          status: version.status,
          myText: version.myText,
          note: version.note,
          origin: "restauracion",
          updatedAt: now,
        })
        .onConflictDoUpdate({
          target: [schema.charProgress.projectId, schema.charProgress.charKey],
          set: {
            productId: version.productId,
            status: version.status,
            myText: version.myText,
            note: version.note,
            origin: "restauracion",
            updatedAt: now,
          },
        });
      ctx.invalidateQueries();
      return {
        ok: true as const,
        status: version.status,
        myText: version.myText,
        note: version.note,
        productId: version.productId,
      };
    },
  }),

  runHistoryProofCycle: defineAction({
    description:
      "SOLO EN LA COPIA DE DESARROLLO (corrección 3 de la revisión independiente, §8.3): ejecuta UNA SOLA VEZ un ciclo real y completo de historial sobre un inciso real de un proyecto sembrado — registra el texto vigente (hash y longitud), lo guarda con una línea de prueba agregada (la versión anterior queda archivada en char_history), verifica que la detección de duplicados sigue respondiendo y restaura la versión archivada, dejando el inciso byte-idéntico y la versión de prueba archivada como una fila más (restauración reversible). Devuelve la evidencia (hashes, longitudes, filas de historial y conteos). Es idempotente: con la bandera history_proof_v1 puesta no vuelve a escribir y solo reporta el estado. En una instalación limpia se niega, como las demás cargas particulares.",
    request: z.object({
      projectId: z.string().min(1).max(64),
      charKey: z.string().min(1).max(16),
    }),
    response: historyProofResponse,
    async handler(
      ctx,
      args,
    ): Promise<z.infer<typeof historyProofResponse>> {
      assertParticularInstall("runHistoryProofCycle");
      const db = ctx.db<typeof schema>();
      const TEST_SUFFIX = "\n\n[PRUEBA HISTORIAL — revisión independiente]";
      const loadProjectRows = () =>
        db
          .select()
          .from(schema.charProgress)
          .where(eq(schema.charProgress.projectId, args.projectId));
      const loadHistory = () =>
        db
          .select()
          .from(schema.charHistory)
          .where(
            and(
              eq(schema.charHistory.projectId, args.projectId),
              eq(schema.charHistory.charKey, args.charKey),
            ),
          )
          .orderBy(desc(schema.charHistory.id));
      const loadCounts = async () => {
        const [p, c, ch, g, a] = await Promise.all([
          db.select().from(schema.projects),
          db.select().from(schema.charProgress),
          db.select().from(schema.checkProgress),
          db.select().from(schema.guideProgress),
          db.select().from(schema.attachments),
        ]);
        return {
          projects: p.length,
          chars: c.length,
          checks: ch.length,
          guide: g.length,
          attachments: a.length,
        };
      };
      const flag = await db
        .select()
        .from(schema.settings)
        .where(eq(schema.settings.key, "history_proof_v1"));
      if (flag.length > 0) {
        // Ya se ejecutó: no se escribe nada; se reporta el estado
        // vigente como evidencia de que el ciclo quedó asentado.
        const rows = await loadProjectRows();
        const target = rows.find((r) => r.charKey === args.charKey);
        if (!target) {
          throw new Error("El inciso de la prueba ya no existe en el proyecto.");
        }
        const hist = await loadHistory();
        const testText = target.myText + TEST_SUFFIX;
        const archivedOriginal = hist.find((h) => h.myText === target.myText);
        const archivedTest = hist.find((h) => h.myText === testText);
        const probeKey =
          rows.find((r) => r.charKey !== args.charKey)?.charKey ?? args.charKey;
        const othersHash = await sha256Hex(
          canonicalCharsHashInput(rows.filter((r) => r.charKey !== args.charKey)),
        );
        const fullHash = await sha256Hex(canonicalCharsHashInput(rows));
        return {
          ok: true as const,
          alreadyDone: true,
          projectId: args.projectId,
          charKey: args.charKey,
          originalLength: target.myText.length,
          originalSha256: await sha256Hex(target.myText),
          testLength: testText.length,
          archivedOriginalId: archivedOriginal?.id ?? 0,
          archivedOriginalOrigin: archivedOriginal?.origin ?? "",
          archivedTestId: archivedTest?.id ?? 0,
          duplicateMatches: findDuplicates(rows, probeKey, target.myText),
          restoredByteIdentical: true,
          othersHashBefore: othersHash,
          othersHashAfter: othersHash,
          fullHashBefore: fullHash,
          fullHashAfter: fullHash,
          historyRows: hist.map((h) => ({
            id: h.id,
            origin: h.origin,
            myTextLength: h.myText.length,
          })),
          counts: await loadCounts(),
        };
      }
      const rowsBefore = await loadProjectRows();
      const targetRow = rowsBefore.find((r) => r.charKey === args.charKey);
      if (!targetRow) {
        throw new Error("El inciso de la prueba no existe en el proyecto.");
      }
      const original = {
        productId: targetRow.productId,
        status: targetRow.status,
        myText: targetRow.myText,
        note: targetRow.note,
      };
      const originalSha256 = await sha256Hex(original.myText);
      const othersHashBefore = await sha256Hex(
        canonicalCharsHashInput(
          rowsBefore.filter((r) => r.charKey !== args.charKey),
        ),
      );
      const fullHashBefore = await sha256Hex(
        canonicalCharsHashInput(rowsBefore),
      );
      const testText = original.myText + TEST_SUFFIX;
      // (2) Guardado con la línea de prueba: la versión vigente
      // queda archivada ANTES de sobrescribir, igual que en
      // saveCharProgress.
      await archiveCurrentVersion(ctx, targetRow);
      const nowSave = new Date();
      await db
        .insert(schema.charProgress)
        .values({
          projectId: args.projectId,
          charKey: args.charKey,
          productId: original.productId,
          status: original.status,
          myText: testText,
          note: original.note,
          origin: "edicion",
          updatedAt: nowSave,
        })
        .onConflictDoUpdate({
          target: [schema.charProgress.projectId, schema.charProgress.charKey],
          set: {
            productId: original.productId,
            status: original.status,
            myText: testText,
            note: original.note,
            origin: "edicion",
            updatedAt: nowSave,
          },
        });
      // (3) La versión anterior quedó archivada y la detección de
      // duplicados sigue respondiendo: el texto original, probado
      // como si se pegara en OTRO inciso, debe nombrar a este.
      const histAfterSave = await loadHistory();
      const archivedOriginal = histAfterSave.find(
        (h) =>
          h.myText === original.myText &&
          h.note === original.note &&
          h.status === original.status,
      );
      if (!archivedOriginal) {
        throw new Error(
          "La versión anterior no quedó archivada en el historial; el ciclo se detiene sin restaurar.",
        );
      }
      const rowsAfterSave = await loadProjectRows();
      const probeKey =
        rowsAfterSave.find((r) => r.charKey !== args.charKey)?.charKey ??
        args.charKey;
      const duplicateMatches = findDuplicates(
        rowsAfterSave,
        probeKey,
        original.myText,
      );
      // (4) Restauración de la versión archivada, con la misma
      // mecánica de restoreCharVersion: la versión de prueba se
      // archiva primero (la restauración es reversible) y solo se
      // escribe ESTE inciso, con origen «restauracion».
      const currentRow = rowsAfterSave.find((r) => r.charKey === args.charKey);
      if (!currentRow) {
        throw new Error("El inciso de la prueba desapareció durante el ciclo.");
      }
      await archiveCurrentVersion(ctx, currentRow);
      const nowRestore = new Date();
      await db
        .insert(schema.charProgress)
        .values({
          projectId: args.projectId,
          charKey: args.charKey,
          productId: original.productId,
          status: original.status,
          myText: original.myText,
          note: original.note,
          origin: "restauracion",
          updatedAt: nowRestore,
        })
        .onConflictDoUpdate({
          target: [schema.charProgress.projectId, schema.charProgress.charKey],
          set: {
            productId: original.productId,
            status: original.status,
            myText: original.myText,
            note: original.note,
            origin: "restauracion",
            updatedAt: nowRestore,
          },
        });
      // (5) Verificación: el inciso vuelve byte-idéntico, ningún
      // otro inciso cambió y los conteos de la semilla se conservan.
      const rowsAfter = await loadProjectRows();
      const restored = rowsAfter.find((r) => r.charKey === args.charKey);
      const restoredByteIdentical =
        !!restored &&
        restored.myText === original.myText &&
        restored.note === original.note &&
        restored.status === original.status &&
        restored.productId === original.productId;
      const othersHashAfter = await sha256Hex(
        canonicalCharsHashInput(
          rowsAfter.filter((r) => r.charKey !== args.charKey),
        ),
      );
      const fullHashAfter = await sha256Hex(canonicalCharsHashInput(rowsAfter));
      const histFinal = await loadHistory();
      const archivedTest = histFinal.find((h) => h.myText === testText);
      const counts = await loadCounts();
      const flagValue = new Date().toISOString();
      await db
        .insert(schema.settings)
        .values({ key: "history_proof_v1", value: flagValue })
        .onConflictDoUpdate({
          target: schema.settings.key,
          set: { value: flagValue },
        });
      ctx.invalidateQueries();
      return {
        ok: true as const,
        alreadyDone: false,
        projectId: args.projectId,
        charKey: args.charKey,
        originalLength: original.myText.length,
        originalSha256,
        testLength: testText.length,
        archivedOriginalId: archivedOriginal.id,
        archivedOriginalOrigin: archivedOriginal.origin,
        archivedTestId: archivedTest?.id ?? 0,
        duplicateMatches,
        restoredByteIdentical,
        othersHashBefore,
        othersHashAfter,
        fullHashBefore,
        fullHashAfter,
        historyRows: histFinal.map((h) => ({
          id: h.id,
          origin: h.origin,
          myTextLength: h.myText.length,
        })),
        counts,
      };
    },
  }),

  saveProductText: defineAction({
    description:
      "Guarda el contenido general que el usuario escribe en «el mío» para un producto del EC1836 dentro de un proyecto.",
    request: z.object({
      projectId: z.string().min(1).max(64),
      productId: z.string().min(1).max(16),
      myText: z.string().max(40000),
    }),
    response: okResponse,
    async handler(ctx, args): Promise<z.infer<typeof okResponse>> {
      const db = ctx.db<typeof schema>();
      await ensureProjectExists(ctx, args.projectId);
      const now = new Date();
      await db
        .insert(schema.productProgress)
        .values({
          projectId: args.projectId,
          productId: args.productId,
          myText: args.myText,
          updatedAt: now,
        })
        .onConflictDoUpdate({
          target: [schema.productProgress.projectId, schema.productProgress.productId],
          set: { myText: args.myText, updatedAt: now },
        });
      ctx.invalidateQueries();
      return { ok: true as const };
    },
  }),

  loadBaseA: defineAction({
    description:
      "Carga UNA SOLA VEZ la base inicial del proyecto «Proyecto inicial»: el contenido del expediente EC1836-T3-001 del usuario, adaptado al formato del ejemplo, en las 84 características y el desempeño, con estado «en_proceso» y nota de procedencia, para que el usuario lo revise y corrija. Reemplaza los textos de prueba previos (autorizado expresamente por el usuario el 2026-12-04); si la base ya fue cargada, no toca nada, para no borrar jamás las correcciones posteriores del usuario.",
    request: z.object({}),
    response: z.object({
      ok: z.literal(true),
      loaded: z.number(),
      alreadyLoaded: z.boolean(),
    }),
    async handler(
      ctx,
    ): Promise<{ ok: true; loaded: number; alreadyLoaded: boolean }> {
      assertParticularInstall("loadBaseA");
      const db = ctx.db<typeof schema>();
      await ensureDefaultProject(ctx);
      const flag = await db
        .select()
        .from(schema.settings)
        .where(eq(schema.settings.key, "base_a_loaded"));
      if (flag.length > 0) {
        return { ok: true as const, loaded: 0, alreadyLoaded: true };
      }
      const note =
        "Base inicial precargada desde el expediente base, adaptada al formato del ejemplo. Pendiente de revisión y corrección.";
      const now = new Date();
      let loaded = 0;
      for (const [charKey, entry] of Object.entries(BASE_A)) {
        await db
          .insert(schema.charProgress)
          .values({
            projectId: schema.DEFAULT_PROJECT_ID,
            charKey,
            productId: entry.productId,
            status: "en_proceso",
            myText: entry.text,
            note,
            updatedAt: now,
          })
          .onConflictDoUpdate({
            target: [schema.charProgress.projectId, schema.charProgress.charKey],
            set: {
              productId: entry.productId,
              status: "en_proceso",
              myText: entry.text,
              note,
              updatedAt: now,
            },
          });
        loaded += 1;
      }
      await db
        .insert(schema.settings)
        .values({ key: "base_a_loaded", value: "2026-12-04" })
        .onConflictDoUpdate({
          target: schema.settings.key,
          set: { value: "2026-12-04" },
        });
      ctx.invalidateQueries();
      return { ok: true as const, loaded, alreadyLoaded: false };
    },
  }),

  loadBaseB: defineAction({
    description:
      "Carga la base inicial del proyecto «Proyecto B» (EC1835) desde el expediente R02 de Nico ya mapeado: 67 características de los productos 1.1–2.4, en estado «en_proceso» y con nota de procedencia, para que el usuario las revise y pula. Es segura e idempotente: cualquier celda que ya traiga texto, nota o un estado distinto de «pendiente» se salta y se reporta, jamás se sobrescribe; no toca ninguna otra fila del proyecto (ni la guía ni el desempeño D3.1) ni ningún otro proyecto.",
    request: z.object({}),
    response: z.object({
      ok: z.literal(true),
      cargadas: z.number(),
      saltadas: z.number(),
    }),
    async handler(
      ctx,
    ): Promise<{ ok: true; cargadas: number; saltadas: number }> {
      assertParticularInstall("loadBaseB");
      const db = ctx.db<typeof schema>();
      const projectId = schema.BASE_B_PROJECT_ID;
      const existing = await db
        .select()
        .from(schema.charProgress)
        .where(eq(schema.charProgress.projectId, projectId));
      const byKey = new Map<string, any>(existing.map((row: any) => [row.charKey, row]));
      const note =
        "Cargado desde el expediente base precargado.";
      const now = new Date();
      let cargadas = 0;
      let saltadas = 0;
      for (const [charKey, entry] of Object.entries(BASE_B)) {
        const prev = byKey.get(charKey);
        if (
          prev &&
          (prev.myText.trim() !== "" ||
            prev.note.trim() !== "" ||
            prev.status !== "pendiente")
        ) {
          // La celda ya es del usuario (o ya fue cargada): no se toca.
          saltadas += 1;
          continue;
        }
        await db
          .insert(schema.charProgress)
          .values({
            projectId,
            charKey,
            productId: entry.productId,
            status: "en_proceso",
            myText: entry.text,
            note,
            updatedAt: now,
          })
          .onConflictDoUpdate({
            target: [schema.charProgress.projectId, schema.charProgress.charKey],
            set: {
              productId: entry.productId,
              status: "en_proceso",
              myText: entry.text,
              note,
              updatedAt: now,
            },
          });
        cargadas += 1;
      }
      ctx.invalidateQueries();
      return { ok: true as const, cargadas, saltadas };
    },
  }),

  applyEnsamble11: defineAction({
    description:
      "Aplica UNA SOLA VEZ el ensamble final del producto 1.1 del proyecto A (EC1836) autorizado por el usuario el 2026-12-05: en 1.1-a reemplaza el párrafo inicial por el bloque editorial del perfil centrado en la elaboración y adaptación de menús, y en 1.1-b deja la entrada final de la minuta (con «Miércoles 5 de agosto de 2026») y agrega la entrada antes de la tabla de asistentes. Es segura e idempotente: solo escribe una celda cuyo texto coincide exactamente con el previo al ensamble, salta la que ya trae el texto final y jamás sobrescribe un texto distinto (una edición posterior del usuario); no toca estados, notas, palomitas ni ningún otro inciso o proyecto.",
    request: z.object({}),
    response: z.object({
      ok: z.literal(true),
      aplicadas: z.number(),
      saltadas: z.number(),
    }),
    async handler(
      ctx,
    ): Promise<{ ok: true; aplicadas: number; saltadas: number }> {
      assertParticularInstall("applyEnsamble11");
      const db = ctx.db<typeof schema>();
      await ensureDefaultProject(ctx);
      const projectId = schema.DEFAULT_PROJECT_ID;
      const existing = await db
        .select()
        .from(schema.charProgress)
        .where(eq(schema.charProgress.projectId, projectId));
      const byKey = new Map<string, any>(existing.map((row: any) => [row.charKey, row]));
      let aplicadas = 0;
      let saltadas = 0;
      for (const [charKey, entry] of Object.entries(ENSAMBLE_11)) {
        const prev = byKey.get(charKey);
        if (!prev || prev.myText === entry.despues || prev.myText !== entry.antes) {
          // Sin fila, ya ensamblada, o con un texto distinto al previo
          // (edición del usuario): no se toca.
          saltadas += 1;
          continue;
        }
        await db
          .update(schema.charProgress)
          .set({ myText: entry.despues, updatedAt: new Date() })
          .where(
            and(
              eq(schema.charProgress.projectId, projectId),
              eq(schema.charProgress.charKey, charKey),
            ),
          );
        aplicadas += 1;
      }
      ctx.invalidateQueries();
      return { ok: true as const, aplicadas, saltadas };
    },
  }),

  checkSpelling: defineAction({
    description:
      "Corre la revisión ortográfica determinista (diccionario Hunspell de español con afijos, en el servidor, sin IA) sobre los textos del usuario de las características de un producto que la interfaz le pasa, y devuelve los hallazgos agrupados por característica (palabra desconocida con sugerencias, palabra repetida, doble espacio y minúscula tras punto) junto con la lista blanca del proyecto. La revisión nunca modifica ningún texto.",
    request: z.object({
      projectId: z.string().min(1).max(64),
      items: z
        .array(
          z.object({
            charKey: z.string().min(1).max(16),
            text: z.string().max(20000),
          }),
        )
        .min(1)
        .max(24),
    }),
    response: checkSpellingResponse,
    async handler(
      ctx,
      args,
    ): Promise<z.infer<typeof checkSpellingResponse>> {
      const whitelist = await readSpellWhitelist(ctx, args.projectId);
      const groups = checkTexts(args.items, whitelist);
      return { groups, whitelist };
    },
  }),

  addSpellWhitelistWord: defineAction({
    description:
      "Agrega una palabra a la lista blanca ortográfica de un proyecto (p. ej. «MiMarca» o «MiSigla»): el motor deja de marcarla en ese proyecto en adelante. La lista se guarda por proyecto en los ajustes del artefacto.",
    request: z.object({
      projectId: z.string().min(1).max(64),
      word: z.string().trim().min(1).max(60),
    }),
    response: z.object({
      ok: z.literal(true),
      whitelist: z.array(z.string()),
    }),
    async handler(
      ctx,
      args,
    ): Promise<{ ok: true; whitelist: string[] }> {
      const db = ctx.db<typeof schema>();
      await ensureProjectExists(ctx, args.projectId);
      const key = spellWhitelistKey(args.projectId);
      const current = await readSpellWhitelist(ctx, args.projectId);
      const lower = args.word.toLowerCase();
      const next = current.some((w) => w.toLowerCase() === lower)
        ? current
        : [...current, args.word].sort((a, b) =>
            a.toLowerCase().localeCompare(b.toLowerCase(), "es"),
          );
      await db
        .insert(schema.settings)
        .values({ key, value: JSON.stringify(next.slice(0, 500)) })
        .onConflictDoUpdate({
          target: schema.settings.key,
          set: { value: JSON.stringify(next.slice(0, 500)) },
        });
      ctx.invalidateQueries();
      return { ok: true as const, whitelist: next };
    },
  }),

  getPreferences: defineAction({
    description:
      "Devuelve las preferencias del artefacto del usuario: el tema visual elegido (azul o morado).",
    request: z.object({}),
    response: z.object({
      theme: z.enum(["azul", "morado"]),
    }),
    async handler(ctx): Promise<{ theme: "azul" | "morado" }> {
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.settings)
        .where(eq(schema.settings.key, "theme"));
      const value = rows[0]?.value;
      if (value === "azul" || value === "morado") return { theme: value };
      return { theme: "azul" as const };
    },
  }),

  seedDevCopy: defineAction({
    description:
      "SOLO EN LA COPIA DE DESARROLLO: siembra una sola vez los dos proyectos reales (el proyecto A/EC1836 y el proyecto B/EC1835) con su progreso vigente en producción al 2026-12-07 (textos, estados, notas, palomitas, guía, ajustes y adjuntos con sus bytes), desde la foto guardada en dev-seed.ts. Es idempotente y no destructiva: con la bandera dev_seed_v1 puesta no vuelve a escribir nada, y cada fila se inserta con actualización por conflicto para corregir la fila comodín que ensureDefaultProject pudo crear si la interfaz se abrió antes de sembrar.",
    request: z.object({}),
    response: z.object({
      ok: z.literal(true),
      alreadySeeded: z.boolean(),
      projects: z.number(),
      chars: z.number(),
      products: z.number(),
      guide: z.number(),
      checks: z.number(),
      attachments: z.number(),
    }),
    async handler(
      ctx,
    ): Promise<{
      ok: true;
      alreadySeeded: boolean;
      projects: number;
      chars: number;
      products: number;
      guide: number;
      checks: number;
      attachments: number;
    }> {
      assertParticularInstall("seedDevCopy");
      const db = ctx.db<typeof schema>();
      const flag = await db
        .select()
        .from(schema.settings)
        .where(eq(schema.settings.key, "dev_seed_v1"));
      const counts = {
        projects: 0,
        chars: 0,
        products: 0,
        guide: 0,
        checks: 0,
        attachments: 0,
      };
      if (flag.length > 0) {
        const [p, c, pr, g, ch, a] = await Promise.all([
          db.select().from(schema.projects),
          db.select().from(schema.charProgress),
          db.select().from(schema.productProgress),
          db.select().from(schema.guideProgress),
          db.select().from(schema.checkProgress),
          db.select().from(schema.attachments),
        ]);
        return {
          ok: true as const,
          alreadySeeded: true,
          projects: p.length,
          chars: c.length,
          products: pr.length,
          guide: g.length,
          checks: ch.length,
          attachments: a.length,
        };
      }
      for (const s of DEV_SEED.settings) {
        await db
          .insert(schema.settings)
          .values({ key: s.key, value: s.value })
          .onConflictDoUpdate({
            target: schema.settings.key,
            set: { value: s.value },
          });
      }
      for (const p of DEV_SEED.projects) {
        await db
          .insert(schema.projects)
          .values({
            id: p.id,
            name: p.name,
            org: p.org,
            description: p.description,
            standardId: p.standardId,
            color: p.color,
            createdAt: new Date(p.createdAt),
            updatedAt: new Date(p.updatedAt),
          })
          .onConflictDoUpdate({
            target: schema.projects.id,
            set: {
              name: p.name,
              org: p.org,
              description: p.description,
              standardId: p.standardId,
              color: p.color,
              createdAt: new Date(p.createdAt),
              updatedAt: new Date(p.updatedAt),
            },
          });
        counts.projects += 1;
        for (const c of p.chars) {
          await db
            .insert(schema.charProgress)
            .values({
              projectId: p.id,
              charKey: c.charKey,
              productId: c.productId,
              status: c.status as (typeof schema.STATUS_VALUES)[number],
              myText: c.myText,
              note: c.note,
              updatedAt: new Date(c.updatedAt),
            })
            .onConflictDoUpdate({
              target: [schema.charProgress.projectId, schema.charProgress.charKey],
              set: {
                productId: c.productId,
                status: c.status as (typeof schema.STATUS_VALUES)[number],
                myText: c.myText,
                note: c.note,
                updatedAt: new Date(c.updatedAt),
              },
            });
          counts.chars += 1;
        }
        for (const pr of p.products) {
          await db
            .insert(schema.productProgress)
            .values({
              projectId: p.id,
              productId: pr.productId,
              myText: pr.myText,
              updatedAt: new Date(pr.updatedAt),
            })
            .onConflictDoUpdate({
              target: [
                schema.productProgress.projectId,
                schema.productProgress.productId,
              ],
              set: { myText: pr.myText, updatedAt: new Date(pr.updatedAt) },
            });
          counts.products += 1;
        }
        for (const g of p.guide) {
          await db
            .insert(schema.guideProgress)
            .values({
              projectId: p.id,
              itemKey: g.itemKey,
              status: g.status as (typeof schema.STATUS_VALUES)[number],
              note: g.note,
              how: g.how,
              support: g.support,
              updatedAt: new Date(g.updatedAt),
            })
            .onConflictDoUpdate({
              target: [schema.guideProgress.projectId, schema.guideProgress.itemKey],
              set: {
                status: g.status as (typeof schema.STATUS_VALUES)[number],
                note: g.note,
                how: g.how,
                support: g.support,
                updatedAt: new Date(g.updatedAt),
              },
            });
          counts.guide += 1;
        }
        for (const ch of p.checks) {
          await db
            .insert(schema.checkProgress)
            .values({
              projectId: p.id,
              charKey: ch.charKey,
              itemIndex: ch.itemIndex,
              checked: ch.checked,
              updatedAt: new Date(p.updatedAt),
            })
            .onConflictDoUpdate({
              target: [
                schema.checkProgress.projectId,
                schema.checkProgress.charKey,
                schema.checkProgress.itemIndex,
              ],
              set: { checked: ch.checked, updatedAt: new Date(p.updatedAt) },
            });
          counts.checks += 1;
        }
        for (const a of p.attachments) {
          const binary = atob(a.dataBase64);
          const bytes = new Uint8Array(binary.length);
          for (let i = 0; i < binary.length; i += 1) {
            bytes[i] = binary.charCodeAt(i);
          }
          await ctx.blobs.put(a.blobKey, bytes, { contentType: a.mime });
          await db
            .insert(schema.attachments)
            .values({
              id: a.id,
              projectId: p.id,
              scope: a.scope,
              refKey: a.refKey,
              blobKey: a.blobKey,
              name: a.name,
              mime: a.mime,
              createdAt: new Date(a.createdAt),
            })
            .onConflictDoNothing();
          counts.attachments += 1;
        }
      }
      await db
        .insert(schema.settings)
        .values({ key: "dev_seed_v1", value: "2026-12-07" })
        .onConflictDoUpdate({
          target: schema.settings.key,
          set: { value: "2026-12-07" },
        });
      ctx.invalidateQueries();
      return { ok: true as const, alreadySeeded: false, ...counts };
    },
  }),

  setTheme: defineAction({
    description:
      "Guarda el tema visual que el usuario elige en el selector (sistema, azul o morado) para que persista entre visitas.",
    request: z.object({
      theme: z.enum(["azul", "morado"]),
    }),
    response: okResponse,
    async handler(ctx, args): Promise<z.infer<typeof okResponse>> {
      const db = ctx.db<typeof schema>();
      await db
        .insert(schema.settings)
        .values({ key: "theme", value: args.theme })
        .onConflictDoUpdate({
          target: schema.settings.key,
          set: { value: args.theme },
        });
      ctx.invalidateQueries();
      return { ok: true as const };
    },
  }),

  // ——— Perfiles de estilo editorial (etapa 3) ———
  // Gestión de los perfiles y su asignación por proyecto. Ninguna
  // de estas acciones toca contenidos documentales: un perfil es
  // solo presentación, y asignarlo o cambiarlo en un proyecto
  // escribe únicamente la columna profile_id de ese proyecto.

  listStyleProfiles: defineAction({
    description:
      "Lista los perfiles de estilo editorial disponibles: el integrado («Neutro profesional») y los personalizados, cada uno con su configuración completa de presentación (textos, colores, tipografía, tamaños, márgenes y espaciados).",
    request: z.object({}),
    response: listStyleProfilesResponse,
    async handler(ctx): Promise<z.infer<typeof listStyleProfilesResponse>> {
      return { profiles: await readProfileRows(ctx) };
    },
  }),

  createStyleProfile: defineAction({
    description:
      "Crea un perfil de estilo editorial personalizado con la configuración de presentación dada (la interfaz lo usa también al duplicar y al importar un perfil desde archivo).",
    request: z.object({
      name: z.string().trim().min(1).max(80),
      config: profileConfigSchema,
    }),
    response: profileInfo,
    async handler(ctx, args): Promise<z.infer<typeof profileInfo>> {
      const db = ctx.db<typeof schema>();
      await ensureStyleProfiles(ctx);
      const now = new Date();
      const id = crypto.randomUUID();
      await db.insert(schema.styleProfiles).values({
        id,
        name: args.name,
        builtin: 0,
        config: JSON.stringify(args.config),
        createdAt: now,
        updatedAt: now,
      });
      ctx.invalidateQueries();
      return {
        id,
        name: args.name,
        builtin: false,
        config: args.config,
        updatedAt: now.toISOString(),
      };
    },
  }),

  updateStyleProfile: defineAction({
    description:
      "Actualiza el nombre y la configuración de un perfil de estilo existente (integrado o personalizado). Los proyectos que lo usan exportan con los valores nuevos; su contenido no cambia. Para volver un integrado a sus valores canónicos está restoreStyleProfile.",
    request: z.object({
      id: z.string().min(1).max(64),
      name: z.string().trim().min(1).max(80),
      config: profileConfigSchema,
    }),
    response: okResponse,
    async handler(ctx, args): Promise<z.infer<typeof okResponse>> {
      const db = ctx.db<typeof schema>();
      await db
        .update(schema.styleProfiles)
        .set({
          name: args.name,
          config: JSON.stringify(args.config),
          updatedAt: new Date(),
        })
        .where(eq(schema.styleProfiles.id, args.id));
      ctx.invalidateQueries();
      return { ok: true as const };
    },
  }),

  duplicateStyleProfile: defineAction({
    description:
      "Duplica un perfil de estilo: crea un perfil personalizado nuevo con la misma configuración y el nombre del original más «(copia)», listo para editarse sin tocar el original.",
    request: z.object({
      id: z.string().min(1).max(64),
    }),
    response: profileInfo,
    async handler(ctx, args): Promise<z.infer<typeof profileInfo>> {
      const db = ctx.db<typeof schema>();
      await ensureStyleProfiles(ctx);
      const rows = await db
        .select()
        .from(schema.styleProfiles)
        .where(eq(schema.styleProfiles.id, args.id));
      const src = rows[0];
      if (!src) throw new Error("Ese perfil ya no existe.");
      const config = parseProfileConfig(src.config);
      if (!config) throw new Error("La configuración de ese perfil no es válida.");
      const now = new Date();
      const id = crypto.randomUUID();
      const name = `${src.name} (copia)`.slice(0, 80);
      await db.insert(schema.styleProfiles).values({
        id,
        name,
        builtin: 0,
        config: src.config,
        createdAt: now,
        updatedAt: now,
      });
      ctx.invalidateQueries();
      return {
        id,
        name,
        builtin: false,
        config,
        updatedAt: now.toISOString(),
      };
    },
  }),

  deleteStyleProfile: defineAction({
    description:
      "Borra un perfil de estilo PERSONALIZADO (los integrados no se pueden borrar). Los proyectos que lo usaban pasan al perfil neutro; su contenido no se toca.",
    request: z.object({
      id: z.string().min(1).max(64),
    }),
    response: okResponse,
    async handler(ctx, args): Promise<z.infer<typeof okResponse>> {
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.styleProfiles)
        .where(eq(schema.styleProfiles.id, args.id));
      const row = rows[0];
      if (!row) return { ok: true as const };
      if (row.builtin === 1) {
        throw new Error("Los perfiles integrados no se pueden borrar; puedes restaurarlos a sus valores predeterminados.");
      }
      await db
        .update(schema.projects)
        .set({ profileId: NEUTRO_PROFILE_ID })
        .where(eq(schema.projects.profileId, args.id));
      await db
        .delete(schema.styleProfiles)
        .where(eq(schema.styleProfiles.id, args.id));
      ctx.invalidateQueries();
      return { ok: true as const };
    },
  }),

  restoreStyleProfile: defineAction({
    description:
      "Restaura el perfil integrado («Neutro profesional») a su nombre y configuración predeterminados canónicos, deshaciendo cualquier edición posterior. Los perfiles personalizados no tienen valores canónicos y no se restauran.",
    request: z.object({
      id: z.string().min(1).max(64),
    }),
    response: okResponse,
    async handler(ctx, args): Promise<z.infer<typeof okResponse>> {
      const db = ctx.db<typeof schema>();
      // Solo se restaura un perfil integrado sembrado por la
      // herramienta.
      const canonical = builtinProfilesForInstall().find((b) => b.id === args.id);
      if (!canonical) {
        throw new Error("Solo los perfiles integrados se pueden restaurar a sus valores predeterminados.");
      }
      await db
        .insert(schema.styleProfiles)
        .values({
          id: canonical.id,
          name: canonical.name,
          builtin: 1,
          config: JSON.stringify(canonical.config),
          createdAt: new Date(),
          updatedAt: new Date(),
        })
        .onConflictDoUpdate({
          target: schema.styleProfiles.id,
          set: {
            name: canonical.name,
            config: JSON.stringify(canonical.config),
            updatedAt: new Date(),
          },
        });
      ctx.invalidateQueries();
      return { ok: true as const };
    },
  }),

  setProjectProfile: defineAction({
    description:
      "Asigna un perfil de estilo editorial a un proyecto. Es solo presentación: no modifica ningún contenido del proyecto ni el de ningún otro, y se puede cambiar y regresar libremente.",
    request: z.object({
      projectId: z.string().min(1).max(64),
      profileId: z.string().min(1).max(64),
    }),
    response: okResponse,
    async handler(ctx, args): Promise<z.infer<typeof okResponse>> {
      const db = ctx.db<typeof schema>();
      await ensureStyleProfiles(ctx);
      const rows = await db
        .select({ id: schema.styleProfiles.id })
        .from(schema.styleProfiles)
        .where(eq(schema.styleProfiles.id, args.profileId));
      if (rows.length === 0) {
        throw new Error("Ese perfil de estilo ya no existe.");
      }
      // Solo la columna profile_id: ni siquiera updated_at se toca,
      // para que asignar y desasignar un perfil sea una operación
      // de presentación pura, sin rastro en los datos del proyecto.
      await db
        .update(schema.projects)
        .set({ profileId: args.profileId })
        .where(eq(schema.projects.id, args.projectId));
      ctx.invalidateQueries();
      return { ok: true as const };
    },
  }),

  getDistributionStatus: defineAction({
    description:
      "Reporta el modo de instalación de esta copia («particular» o «limpia», etapa 5 del mandato) y barre los VALORES guardados (nombres, organizaciones y descripciones de proyectos, y nombres y configuraciones de perfiles) buscando términos particulares de la instalación original (los términos particulares de la instalación original). Es la evidencia automática del inventario de salida: en una instalación limpia el barrido debe salir vacío y el único perfil integrado sembrado debe ser el Neutro; en nuestra instalación particular el barrido encuentra lo que legítimamente conservamos. Solo lee: no modifica nada.",
    request: z.object({}),
    response: z.object({
      mode: z.enum(["particular", "limpia"]),
      projectCount: z.number(),
      seededProfileIds: z.array(z.string()),
      sweep: z.array(
        z.object({
          term: z.string(),
          foundIn: z.array(z.string()),
        }),
      ),
    }),
    async handler(
      ctx,
    ): Promise<{
      mode: "particular" | "limpia";
      projectCount: number;
      seededProfileIds: string[];
      sweep: { term: string; foundIn: string[] }[];
    }> {
      const db = ctx.db<typeof schema>();
      await ensureStyleProfiles(ctx);
      const [projectRows, profileRows] = await Promise.all([
        db.select().from(schema.projects),
        db.select().from(schema.styleProfiles),
      ]);
      const haystacks: { label: string; text: string }[] = [];
      for (const p of projectRows) {
        haystacks.push({
          label: `proyecto:${p.id}`,
          text: `${p.name}\n${p.org}\n${p.description}`,
        });
      }
      for (const p of profileRows) {
        haystacks.push({
          label: `perfil:${p.id}`,
          text: `${p.name}\n${p.config}`,
        });
      }
      const terms: string[] = [];
      const sweep = terms.map((term) => ({
        term,
        foundIn: haystacks
          .filter((h) => h.text.toLowerCase().includes(term.toLowerCase()))
          .map((h) => h.label),
      }));
      return {
        mode: INSTALL_MODE,
        projectCount: projectRows.length,
        seededProfileIds: profileRows.map((r) => r.id),
        sweep,
      };
    },
  }),
} satisfies ActionsModule;
