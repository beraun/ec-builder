// Backend del Constructor de certificaciones — salida LIMPIA.
// Dos modos de persistencia, la misma lógica de acciones:
// - Local (BASE_DE_DATOS=sqlite): un archivo SQLite y una carpeta de
//   adjuntos; es el modo de local.mjs, pensado para cargar el sistema
//   en tu propio entorno (127.0.0.1), sin servidor de base de datos.
// - Nube: función serverless tras una API HTTP, con tabla
//   llave-valor y almacén de objetos (todo acotado por usuario:
//   pk = "U#<sub>").
//
// Puerto fiel de server/src/actions.ts del artefacto original: las
// mismas acciones, las mismas formas de respuesta (el cliente está
// tipado contra ellas) y la misma semántica de historial, estados y
// perfiles. Las diferencias son solo de plataforma:
// - Los adjuntos viven en S3 y se sirven con URL firmadas (1 h).
// - Los perfiles integrados NO se guardan: el «Neutro profesional»
//   canónico vive en este código (como en profile-defaults.ts de la
//   instalación limpia, que solo siembra el Neutro); si el usuario lo
//   edita, su edición se guarda como renglón propio y
//   restoreStyleProfile la retira, volviendo al canónico.
// - Las cargas particulares (loadBaseA, loadBaseB, applyEnsamble11)
//   y el reporte de distribución (getDistributionStatus) NO existen
//   en este puerto. runHistoryProofCycle y seedDevCopy existen solo
//   como negativa, igual que en una instalación limpia del original.
//
// Entrada: cuerpo JSON { action, args }.
//
// Identidad: la autenticación la decide quien instala. Por defecto el
// En local el servidor NO exige identidad: trabaja con un único
// operador local (pk = "U#local"), pensado para cargar el sistema en
// un entorno propio, con su servidor HTTP y su base de datos. En la
// nube, detrás de un autorizador JWT, la identidad sale de los claims
// que el autorizador ya validó
// (event.requestContext.authorizer.jwt.claims: sub y email), los
// datos se aíslan por usuario y la identidad es obligatoria por
// defecto (ver AUTH_REQUERIDA más abajo).

import { createRequire } from "node:module";
import { mkdirSync, readFileSync, rmSync, unlinkSync, writeFileSync } from "node:fs";
import path from "node:path";

// ——— Modos de almacenamiento ———
// BASE_DE_DATOS=sqlite (el modo local, el que usa local.mjs): los
// datos viven en UN archivo SQLite (constructor.db) y los adjuntos
// en una carpeta local. No hace falta ningún servidor de base de
// datos ni instalar paquetes: SQLite viene dentro de Node.
// Sin esa variable, el modo nube original: tabla llave-valor y
// almacén de objetos de tu proveedor (el SDK se carga solo entonces,
// de forma diferida).
const USE_SQLITE = process.env.BASE_DE_DATOS === "sqlite";
// Identidad exigida: en local NO (operador único, salvo que se pida
// con AUTH_REQUERIDA=1); en la nube SÍ por defecto — un despliegue
// público nunca debe tratar a todos como el mismo operador — y solo
// se apaga con AUTH_REQUERIDA=0 explícito.
const AUTH_REQUERIDA = USE_SQLITE
  ? process.env.AUTH_REQUERIDA === "1"
  : process.env.AUTH_REQUERIDA !== "0";
const TABLE_NAME = process.env.TABLE_NAME ?? "constructor";
const BUCKET_NAME = process.env.BUCKET_NAME ?? "";
const ADJUNTOS_DIR = process.env.ADJUNTOS_DIR ?? "./adjuntos";

let docPromise = null;
async function getDoc() {
  if (!docPromise) {
    docPromise = (async () => {
      const { DynamoDBClient } = await import("@aws-sdk/client-dynamodb");
      const { DynamoDBDocumentClient } = await import(
        "@aws-sdk/lib-dynamodb"
      );
      return DynamoDBDocumentClient.from(
        new DynamoDBClient(
          process.env.DDB_ENDPOINT
            ? { endpoint: process.env.DDB_ENDPOINT }
            : {},
        ),
        { removeUndefinedValues: true },
      );
    })();
  }
  return docPromise;
}

let s3Promise = null;
async function getS3() {
  if (!s3Promise) {
    s3Promise = (async () => {
      const { S3Client } = await import("@aws-sdk/client-s3");
      return new S3Client(
        process.env.S3_ENDPOINT
          ? { endpoint: process.env.S3_ENDPOINT, forcePathStyle: true }
          : {},
      );
    })();
  }
  return s3Promise;
}

let sqliteDb = null;
async function getSqlite() {
  if (!sqliteDb) {
    const { DatabaseSync } = await import("node:sqlite");
    sqliteDb = new DatabaseSync(process.env.SQLITE_PATH ?? "./constructor.db");
    sqliteDb.exec(
      "CREATE TABLE IF NOT EXISTS kv (pk TEXT NOT NULL, sk TEXT NOT NULL, item TEXT NOT NULL, PRIMARY KEY (pk, sk))",
    );
  }
  return sqliteDb;
}

const STATUS_VALUES = ["pendiente", "en_proceso", "cumple", "no_aplica"];
const STANDARD_IDS = ["ec1830", "ec1835", "ec1836", "ec1848"];
const ORIGIN_VALUES = ["edicion", "carga", "restauracion"];
const THEMES = ["azul", "morado"];
const HISTORY_RETENTION = 20;
const ATTACHMENT_URL_TTL = 3600; // 1 hora

// Paleta fija de identidad por proyecto (igual que actions.ts).
const PROJECT_PALETTE = [
  "indigo",
  "teal",
  "ambar",
  "ciruela",
  "oliva",
  "terracota",
];
function paletteColor(index) {
  return PROJECT_PALETTE[index % PROJECT_PALETTE.length] ?? "indigo";
}
function isPaletteColor(value) {
  return PROJECT_PALETTE.includes(value);
}

// ——— Perfil integrado canónico de la instalación limpia ———
// Copia de profile-defaults.ts: en modo limpio solo existe el
// «Neutro profesional» y es el respaldo de todo proyecto sin perfil
// válido (FALLBACK_PROFILE_ID = "neutro" en la salida limpia).
const NEUTRO_PROFILE_ID = "neutro";
const FALLBACK_PROFILE_ID = NEUTRO_PROFILE_ID;

const BASE_SIZES = {
  body: 11.2,
  bodyLeading: 15.5,
  quote: 10.5,
  quoteLeading: 14.5,
  heading: 20,
  headingLeading: 22.6,
  sub1: 16,
  sub2: 13.5,
  sub3: 12,
  tableHead: 8.8,
  tableHeadLeading: 11.5,
  tableBody: 10.3,
  tableLeading: 13.8,
  codeCell: 9.5,
};
const BASE_MARGINS = { left: 53.3, right: 53.35, top: 64, bottom: 61 };
const BASE_SPACING = {
  paragraphAfter: 6,
  subtitleBefore: 8,
  subtitleAfter: 6,
  leadInAfter: 6,
  tableBefore: 8,
  tableAfter: 8,
  figureBefore: 8,
  figureAfter: 8,
  listAfter: 6,
};

const NEUTRO_BUILTIN = {
  id: NEUTRO_PROFILE_ID,
  name: "Neutro profesional",
  config: {
    headerName: "Expediente de certificación",
    headerRole: "",
    coverLine1: "Expediente",
    coverLine2: "de certificación",
    footerText: "Expediente de certificación / {proyecto}",
    showMonogram: false,
    colors: {
      accent: "#3D5A80",
      principal: "#243B53",
      ink: "#26292E",
      muted: "#5F6B7A",
      line: "#C9CED6",
      surface: "#EEF1F5",
      zebra: "#F7F8FA",
    },
    bodyFont: "inter",
    sizes: { ...BASE_SIZES },
    margins: { ...BASE_MARGINS },
    spacing: { ...BASE_SPACING },
  },
};
// Integrados que ESTA instalación siembra (salida limpia: solo Neutro).
const BUILTINS = [NEUTRO_BUILTIN];

// ——— Capa de datos (DynamoDB, tabla única) ———
const pkOf = (sub) => `U#${sub}`;

async function getItem(pk, sk) {
  if (USE_SQLITE) {
    const db = await getSqlite();
    const row = db
      .prepare("SELECT item FROM kv WHERE pk = ? AND sk = ?")
      .get(pk, sk);
    return row ? JSON.parse(row.item) : null;
  }
  const { GetCommand } = await import("@aws-sdk/lib-dynamodb");
  const out = await (await getDoc()).send(
    new GetCommand({ TableName: TABLE_NAME, Key: { pk, sk } }),
  );
  return out.Item ?? null;
}

async function putItem(item) {
  if (USE_SQLITE) {
    const db = await getSqlite();
    db.prepare(
      "INSERT OR REPLACE INTO kv (pk, sk, item) VALUES (?, ?, ?)",
    ).run(item.pk, item.sk, JSON.stringify(item));
    return;
  }
  const { PutCommand } = await import("@aws-sdk/lib-dynamodb");
  await (await getDoc()).send(
    new PutCommand({ TableName: TABLE_NAME, Item: item }),
  );
}

async function deleteItem(pk, sk) {
  if (USE_SQLITE) {
    const db = await getSqlite();
    db.prepare("DELETE FROM kv WHERE pk = ? AND sk = ?").run(pk, sk);
    return;
  }
  const { DeleteCommand } = await import("@aws-sdk/lib-dynamodb");
  await (await getDoc()).send(
    new DeleteCommand({ TableName: TABLE_NAME, Key: { pk, sk } }),
  );
}

/** Todos los renglones del usuario cuyo sk empieza con el prefijo
    (recorre la paginación completa). */
async function queryPrefix(pk, prefix) {
  if (USE_SQLITE) {
    const db = await getSqlite();
    const rows = db
      .prepare(
        "SELECT item FROM kv WHERE pk = ? AND substr(sk, 1, length(?)) = ? ORDER BY sk",
      )
      .all(pk, prefix, prefix);
    return rows.map((r) => JSON.parse(r.item));
  }
  const { QueryCommand } = await import("@aws-sdk/lib-dynamodb");
  const doc = await getDoc();
  const items = [];
  let last;
  do {
    const out = await doc.send(
      new QueryCommand({
        TableName: TABLE_NAME,
        KeyConditionExpression: "pk = :pk AND begins_with(sk, :prefix)",
        ExpressionAttributeValues: { ":pk": pk, ":prefix": prefix },
        ExclusiveStartKey: last,
      }),
    );
    items.push(...(out.Items ?? []));
    last = out.LastEvaluatedKey;
  } while (last);
  return items;
}

const queryUser = (sub) => queryPrefix(pkOf(sub), "");

// ——— Validación (espejo de los esquemas zod del original) ———
// El puerto no usa zod (no está entre las dependencias pedidas):
// estas comprobaciones reproducen los límites, recortes (trim) y
// enumeraciones de actions.ts para que las entradas inválidas se
// rechacen igual que en el servidor original.
function fail(msg) {
  throw new Error(msg);
}
function reqString(v, { min = 0, max = Infinity, trim = false, label = "texto" } = {}) {
  if (typeof v !== "string") fail(`«${label}» debe ser una cadena de texto.`);
  const s = trim ? v.trim() : v;
  if (s.length < min) fail(`«${label}» es demasiado corto.`);
  if (s.length > max) fail(`«${label}» es demasiado largo.`);
  return s;
}
function optString(v, opts) {
  return v === undefined ? "" : reqString(v, opts);
}
function reqEnum(v, values, label) {
  if (!values.includes(v)) fail(`«${label}» no es un valor válido.`);
  return v;
}
function reqInt(v, { min = -Infinity, max = Infinity, label = "número" } = {}) {
  if (typeof v !== "number" || !Number.isInteger(v)) {
    fail(`«${label}» debe ser un número entero.`);
  }
  if (v < min || v > max) fail(`«${label}» está fuera de rango.`);
  return v;
}
function reqBool(v, label) {
  if (typeof v !== "boolean") fail(`«${label}» debe ser verdadero o falso.`);
  return v;
}

const HEX_COLOR = /^#[0-9a-fA-F]{6}$/;
function numIn(v, min, max, label) {
  if (typeof v !== "number" || Number.isNaN(v) || v < min || v > max) {
    fail(`«${label}» está fuera de rango.`);
  }
  return v;
}
function strMax(v, max, label) {
  if (typeof v !== "string" || v.length > max) {
    fail(`«${label}» es demasiado largo.`);
  }
  return v;
}
function objOf(v, label) {
  if (typeof v !== "object" || v === null || Array.isArray(v)) {
    fail(`«${label}» no es válido.`);
  }
  return v;
}

/** Espejo de profileConfigSchema: devuelve la configuración ya
    depurada (solo los campos del esquema, como hace zod) o null si
    no es válida — la misma distinción que parseProfileConfig. */
function validateProfileConfig(raw) {
  try {
    const c = objOf(raw, "config");
    const colors = objOf(c.colors, "colors");
    const sizes = objOf(c.sizes, "sizes");
    const margins = objOf(c.margins, "margins");
    const spacing = objOf(c.spacing, "spacing");
    const color = (v, label) => {
      if (typeof v !== "string" || !HEX_COLOR.test(v)) {
        fail(`«${label}» debe ser un color #RRGGBB.`);
      }
      return v;
    };
    if (typeof c.showMonogram !== "boolean") fail("«showMonogram» no es válido.");
    return {
      headerName: strMax(c.headerName, 80, "headerName"),
      headerRole: strMax(c.headerRole, 80, "headerRole"),
      coverLine1: strMax(c.coverLine1, 60, "coverLine1"),
      coverLine2: strMax(c.coverLine2, 60, "coverLine2"),
      footerText: strMax(c.footerText, 140, "footerText"),
      showMonogram: c.showMonogram,
      colors: {
        accent: color(colors.accent, "accent"),
        principal: color(colors.principal, "principal"),
        ink: color(colors.ink, "ink"),
        muted: color(colors.muted, "muted"),
        line: color(colors.line, "line"),
        surface: color(colors.surface, "surface"),
        zebra: color(colors.zebra, "zebra"),
      },
      bodyFont: reqEnum(c.bodyFont, ["inter", "cousine"], "bodyFont"),
      sizes: {
        body: numIn(sizes.body, 8, 16, "body"),
        bodyLeading: numIn(sizes.bodyLeading, 10, 26, "bodyLeading"),
        quote: numIn(sizes.quote, 8, 16, "quote"),
        quoteLeading: numIn(sizes.quoteLeading, 10, 26, "quoteLeading"),
        heading: numIn(sizes.heading, 12, 30, "heading"),
        headingLeading: numIn(sizes.headingLeading, 14, 40, "headingLeading"),
        sub1: numIn(sizes.sub1, 10, 24, "sub1"),
        sub2: numIn(sizes.sub2, 10, 24, "sub2"),
        sub3: numIn(sizes.sub3, 9, 22, "sub3"),
        tableHead: numIn(sizes.tableHead, 6, 14, "tableHead"),
        tableHeadLeading: numIn(sizes.tableHeadLeading, 8, 20, "tableHeadLeading"),
        tableBody: numIn(sizes.tableBody, 8, 16, "tableBody"),
        tableLeading: numIn(sizes.tableLeading, 10, 26, "tableLeading"),
        codeCell: numIn(sizes.codeCell, 7, 14, "codeCell"),
      },
      margins: {
        left: numIn(margins.left, 36, 110, "left"),
        right: numIn(margins.right, 36, 110, "right"),
        top: numIn(margins.top, 56, 110, "top"),
        bottom: numIn(margins.bottom, 48, 110, "bottom"),
      },
      spacing: {
        paragraphAfter: numIn(spacing.paragraphAfter, 0, 24, "paragraphAfter"),
        subtitleBefore: numIn(spacing.subtitleBefore, 0, 24, "subtitleBefore"),
        subtitleAfter: numIn(spacing.subtitleAfter, 0, 24, "subtitleAfter"),
        leadInAfter: numIn(spacing.leadInAfter, 0, 24, "leadInAfter"),
        tableBefore: numIn(spacing.tableBefore, 0, 24, "tableBefore"),
        tableAfter: numIn(spacing.tableAfter, 0, 24, "tableAfter"),
        figureBefore: numIn(spacing.figureBefore, 0, 24, "figureBefore"),
        figureAfter: numIn(spacing.figureAfter, 0, 24, "figureAfter"),
        listAfter: numIn(spacing.listAfter, 0, 24, "listAfter"),
      },
    };
  } catch {
    return null;
  }
}
function reqProfileConfig(raw) {
  const parsed = validateProfileConfig(raw);
  if (!parsed) fail("La configuración del perfil no es válida.");
  return parsed;
}

// ——— Motor ortográfico determinista (puerto de spellcheck.ts) ———
// Mismo algoritmo y mismos hallazgos; solo cambia la carga del
// diccionario: en vez del texto incrustado (dict-es.ts, generado
// desde el paquete dictionary-es v4) se lee el paquete npm
// dictionary-es en el primer uso y la instancia nspell se conserva
// entre invocaciones cálidas de la Lambda.
let spellPromise = null;
function loadSpell() {
  if (!spellPromise) {
    spellPromise = (async () => {
      let aff;
      let dic;
      try {
        const mod = await import("dictionary-es");
        const loader = mod.default ?? mod;
        const data = typeof loader === "function" ? await loader() : loader;
        aff = data?.aff;
        dic = data?.dic;
      } catch {
        aff = undefined;
        dic = undefined;
      }
      if (!aff || !dic) {
        let base;
        try {
          const require = createRequire(import.meta.url);
          base = path.dirname(require.resolve("dictionary-es/package.json"));
        } catch {
          throw new Error(
            "El corrector ortográfico necesita los paquetes «nspell» y «dictionary-es»: corre «npm install» en la carpeta servidor/. El resto de la herramienta no los necesita.",
          );
        }
        aff = readFileSync(path.join(base, "index.aff"));
        dic = readFileSync(path.join(base, "index.dic"));
      }
      const { default: nspell } = await import("nspell");
      return nspell(aff, dic);
    })();
  }
  return spellPromise;
}

const correctCache = new Map();
function dictCorrect(sp, word) {
  const hit = correctCache.get(word);
  if (hit !== undefined) return hit;
  const value = sp.correct(word);
  correctCache.set(word, value);
  return value;
}
const suggestCache = new Map();
function dictSuggest(sp, word) {
  const hit = suggestCache.get(word);
  if (hit) return hit;
  const value = sp.suggest(word);
  suggestCache.set(word, value);
  return value;
}

function maskIgnored(text) {
  const chars = text.split("");
  const blank = (from, to) => {
    for (let i = from; i < to && i < chars.length; i += 1) {
      if (chars[i] !== "\n") chars[i] = " ";
    }
  };
  const maskAll = (re) => {
    for (const m of text.matchAll(re)) {
      if (m.index !== undefined) blank(m.index, m.index + m[0].length);
    }
  };
  maskAll(/```[\s\S]*?(?:```|$)/g);
  maskAll(/`[^`\n]*`/g);
  maskAll(/https?:\/\/[^\s)\]]+/g);
  maskAll(/www\.[^\s)\]]+/g);
  maskAll(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g);
  maskAll(/\]\([^)\n]*\)/g);
  return chars.join("");
}

const WORD_RE = /[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+/g;
function tokenize(masked) {
  const tokens = [];
  for (const m of masked.matchAll(WORD_RE)) {
    if (m.index === undefined) continue;
    tokens.push({ word: m[0], start: m.index, end: m.index + m[0].length });
  }
  return tokens;
}

function contextOf(text, start, end) {
  const from = Math.max(0, start - 45);
  const to = Math.min(text.length, end + 45);
  const snippet = text.slice(from, to).replace(/\s+/g, " ").trim();
  return `${from > 0 ? "…" : ""}${snippet}${to < text.length ? "…" : ""}`;
}

function isKnown(sp, word, whitelist) {
  if (word.length < 2) return true;
  if (whitelist.has(word.toLowerCase())) return true;
  if (word.length >= 2 && word === word.toUpperCase()) return true;
  if (dictCorrect(sp, word)) return true;
  const lower = word.toLowerCase();
  if (lower !== word && dictCorrect(sp, lower)) return true;
  return false;
}

function capitalize(word) {
  return word.length === 0 ? word : word.charAt(0).toUpperCase() + word.slice(1);
}

function suggestionsFor(sp, word) {
  const isTitleCase =
    word.length > 1 &&
    word.charAt(0) === word.charAt(0).toUpperCase() &&
    word.slice(1) === word.slice(1).toLowerCase();
  const base = isTitleCase ? word.toLowerCase() : word;
  const raw = dictSuggest(sp, base).slice(0, 3);
  return isTitleCase ? raw.map(capitalize) : raw;
}

const ABBREVIATIONS = new Set([
  "ej", "etc", "sr", "sra", "dr", "dra", "ing", "lic", "arq", "pág",
  "págs", "núm", "aprox", "máx", "mín", "vs", "ud", "uds", "av", "cía",
]);
const MAX_FINDINGS_PER_CHAR = 80;

function checkText(sp, text, whitelistWords) {
  const whitelist = new Set(whitelistWords.map((w) => w.toLowerCase()));
  const masked = maskIgnored(text);
  const tokens = tokenize(masked);
  const findings = [];

  for (const t of tokens) {
    if (!isKnown(sp, t.word, whitelist)) {
      findings.push({
        kind: "desconocida",
        word: t.word,
        context: contextOf(text, t.start, t.end),
        start: t.start,
        end: t.end,
        suggestions: suggestionsFor(sp, t.word),
      });
    }
  }
  for (let i = 1; i < tokens.length; i += 1) {
    const prev = tokens[i - 1];
    const cur = tokens[i];
    if (!prev || !cur) continue;
    if (prev.word.toLowerCase() !== cur.word.toLowerCase()) continue;
    const gap = masked.slice(prev.end, cur.start);
    if (!/^[\s,]*$/.test(gap)) continue;
    findings.push({
      kind: "repetida",
      word: prev.word,
      context: contextOf(text, prev.start, cur.end),
      start: prev.start,
      end: cur.end,
      suggestions: [prev.word],
    });
  }
  for (const m of masked.matchAll(/ {2,}/g)) {
    if (m.index === undefined) continue;
    const start = m.index;
    const end = start + m[0].length;
    const before = start > 0 ? masked.charAt(start - 1) : "\n";
    const after = end < masked.length ? masked.charAt(end) : "\n";
    if (before === "\n" || before === "|" || before === " ") continue;
    if (after === "\n" || after === "|") continue;
    findings.push({
      kind: "doble_espacio",
      word: m[0],
      context: contextOf(text, start, end),
      start,
      end,
      suggestions: [" "],
    });
  }
  const sentenceRe = /([.!?])(\s+)([a-záéíóúñü][A-Za-zÁÉÍÓÚÜÑáéíóúüñ]*)/g;
  for (const m of masked.matchAll(sentenceRe)) {
    if (m.index === undefined) continue;
    const punct = m[1] ?? ".";
    const word = m[3] ?? "";
    if (word.length < 2) continue;
    if (ABBREVIATIONS.has(word.toLowerCase())) continue;
    const beforePunct = m.index > 0 ? masked.charAt(m.index - 1) : "";
    if (/\d/.test(beforePunct)) continue;
    if (punct === "." && beforePunct === ".") continue;
    const upto = masked.slice(0, m.index);
    const prevToken = /([A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+)$/.exec(upto);
    if (prevToken && (prevToken[1] ?? "").length === 1) continue;
    const start = m.index + (m[1] ?? "").length + (m[2] ?? "").length;
    findings.push({
      kind: "minuscula_tras_punto",
      word,
      context: contextOf(text, start, start + word.length),
      start,
      end: start + word.length,
      suggestions: [capitalize(word)],
    });
  }

  findings.sort((a, b) => a.start - b.start || a.end - b.end);
  const kept = [];
  for (const f of findings) {
    const overlaps = kept.some((k) => f.start < k.end && k.start < f.end);
    if (!overlaps) kept.push(f);
    if (kept.length >= MAX_FINDINGS_PER_CHAR) break;
  }
  return kept;
}

async function checkTexts(items, whitelistWords) {
  const sp = await loadSpell();
  const groups = [];
  for (const item of items) {
    if (item.text.trim() === "") continue;
    const findings = checkText(sp, item.text, whitelistWords);
    if (findings.length > 0) groups.push({ charKey: item.charKey, findings });
  }
  return groups;
}

// ——— Duplicados (idéntico a actions.ts) ———
function normalizeForCompare(text) {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}
function tokenSimilarities(a, b) {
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
function findDuplicates(rows, charKey, myText) {
  const norm = normalizeForCompare(myText);
  if (norm.length < 30) return [];
  const matches = [];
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

// ——— Ajustes por usuario (tabla settings del original) ———
const settingSk = (key) => `SETTING#${key}`;
async function readSetting(sub, key) {
  const item = await getItem(pkOf(sub), settingSk(key));
  return item?.value ?? null;
}
async function writeSetting(sub, key, value) {
  await putItem({ pk: pkOf(sub), sk: settingSk(key), value });
}

// ——— Lista blanca ortográfica por proyecto ———
// Igual que el original: JSON en los ajustes, con clave por proyecto.
const spellWhitelistKey = (projectId) => `spell_whitelist:${projectId}`;
async function readSpellWhitelist(sub, projectId) {
  const raw = await readSetting(sub, spellWhitelistKey(projectId));
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((w) => typeof w === "string" && w.length > 0);
  } catch {
    return [];
  }
}

// ——— Proyectos ———
const projectSk = (id) => `PROJECT#${id}`;
const projectPrefix = (id) => `P#${id}#`;
const byCreatedAt = (a, b) =>
  a.created_at < b.created_at ? -1 : a.created_at > b.created_at ? 1
  : a.id < b.id ? -1 : a.id > b.id ? 1 : 0;

async function listProjectItems(sub) {
  const rows = await queryPrefix(pkOf(sub), "PROJECT#");
  return rows.sort(byCreatedAt);
}
async function getProjectItem(sub, projectId) {
  return getItem(pkOf(sub), projectSk(projectId));
}
// Toda escritura cuelga de un proyecto: si no existe, se rechaza
// para no dejar filas huérfanas (la tabla llave-valor no tiene
// llaves foráneas que lo impidan).
async function requireProjectItem(sub, projectId) {
  const row = await getProjectItem(sub, projectId);
  if (!row) throw new Error("Ese proyecto ya no existe.");
  return row;
}
function projectToItem(sub, p) {
  return {
    pk: pkOf(sub),
    sk: projectSk(p.id),
    id: p.id,
    name: p.name,
    org: p.org,
    description: p.description,
    standard_id: p.standard_id,
    color: p.color,
    profile_id: p.profile_id,
    created_at: p.created_at,
    updated_at: p.updated_at,
  };
}

// ——— Perfiles de estilo ———
// Los personalizados viven en renglones PROFILE#<id> del usuario.
// El integrado (Neutro) vive en el código; si el usuario lo edita,
// su edición se guarda como renglón PROFILE#neutro con builtin=true
// y manda sobre el canónico hasta que restoreStyleProfile lo borra.
const profileSk = (id) => `PROFILE#${id}`;
const isBuiltinId = (id) => BUILTINS.some((b) => b.id === id);
const builtinById = (id) => BUILTINS.find((b) => b.id === id) ?? null;

async function listProfileItems(sub) {
  const rows = await queryPrefix(pkOf(sub), "PROFILE#");
  return rows.sort(byCreatedAt);
}

/** Perfiles visibles del usuario, con la misma forma y orden que
    readProfileRows: integrados sembrados primero (en la práctica el
    Neutro nace en la primera lectura) y personalizados por fecha de
    creación; los de configuración inválida se omiten, como en el
    original. */
async function readProfiles(sub) {
  const rows = await listProfileItems(sub);
  const overrides = new Map();
  const customs = [];
  for (const row of rows) {
    if (row.builtin === true && isBuiltinId(row.id)) overrides.set(row.id, row);
    else customs.push(row);
  }
  const out = [];
  for (const builtin of BUILTINS) {
    const override = overrides.get(builtin.id);
    if (override) {
      const config = validateProfileConfig(safeParse(override.config));
      if (!config) continue;
      out.push({
        id: builtin.id,
        name: override.name,
        builtin: true,
        config,
        updatedAt: override.updated_at,
      });
    } else {
      out.push({
        id: builtin.id,
        name: builtin.name,
        builtin: true,
        config: structuredClone(builtin.config),
        updatedAt: builtinSeedTime(rows),
      });
    }
  }
  for (const row of customs) {
    const config = validateProfileConfig(safeParse(row.config));
    if (!config) continue;
    out.push({
      id: row.id,
      name: row.name,
      builtin: false,
      config,
      updatedAt: row.updated_at,
    });
  }
  return out;
}
function safeParse(raw) {
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}
// El original reporta para el integrado su updated_at de siembra;
// aquí no hay siembra, así que se usa la fecha del renglón más
// antiguo del usuario (o el momento de la primera lectura).
function builtinSeedTime(rows) {
  return rows.length > 0 ? rows[0].created_at : new Date().toISOString();
}

/** Ids de perfil válidos para asignar (espejo de listProjects: en el
    original son TODOS los ids de la tabla, valga o no su config). */
async function validProfileIds(sub) {
  const rows = await listProfileItems(sub);
  const ids = new Set(BUILTINS.map((b) => b.id));
  for (const row of rows) ids.add(row.id);
  return ids;
}

/** Contenido vigente de un perfil (integrado o personalizado) para
    duplicar: null si no existe. */
async function readProfileSource(sub, id) {
  const rows = await listProfileItems(sub);
  const row = rows.find((r) => r.id === id);
  if (row) {
    return { name: row.name, configRaw: row.config };
  }
  const builtin = builtinById(id);
  if (builtin) {
    return { name: builtin.name, configRaw: JSON.stringify(builtin.config) };
  }
  return null;
}

// ——— Historial por inciso ———
// hid reproduce el id autoincremental del original: un número
// creciente por orden de archivo (el mayor hid es la versión
// archivada más reciente). created_at del renglón de historial es,
// como en el original, el updated_at de la versión archivada.
const histPrefix = (projectId, charKey) =>
  `P#${projectId}#HIST#${charKey}#`;
async function listHistoryItems(sub, projectId, charKey) {
  const rows = await queryPrefix(pkOf(sub), histPrefix(projectId, charKey));
  return rows.sort((a, b) => b.hid - a.hid); // más reciente primero
}

/** Archiva la versión VIGENTE de un inciso y poda a las últimas
    HISTORY_RETENTION versiones. Se llama ANTES de sobrescribir. */
async function archiveCurrentVersion(sub, projectId, charRow) {
  const existing = await listHistoryItems(sub, projectId, charRow.char_key);
  let hid = Date.now();
  if (existing.length > 0 && hid <= existing[0].hid) hid = existing[0].hid + 1;
  const createdAt = charRow.updated_at;
  await putItem({
    pk: pkOf(sub),
    sk: `${histPrefix(projectId, charRow.char_key)}${createdAt}#${hid}`,
    hid,
    project_id: projectId,
    char_key: charRow.char_key,
    product_id: charRow.product_id,
    status: charRow.status,
    my_text: charRow.my_text,
    note: charRow.note,
    origin: charRow.origin || "edicion",
    created_at: createdAt,
  });
  const all = await listHistoryItems(sub, projectId, charRow.char_key);
  for (const extra of all.slice(HISTORY_RETENTION)) {
    await deleteItem(pkOf(sub), extra.sk);
  }
}

// ——— Filas de un proyecto ———
async function projectRows(sub, projectId, kind) {
  const rows = await queryPrefix(pkOf(sub), projectPrefix(projectId));
  return rows.filter((r) => r.sk.includes(`#${kind}#`));
}
const charSk = (projectId, charKey) => `P#${projectId}#CHAR#${charKey}`;
async function getCharRow(sub, projectId, charKey) {
  return getItem(pkOf(sub), charSk(projectId, charKey));
}
function charItem(sub, projectId, v) {
  return {
    pk: pkOf(sub),
    sk: charSk(projectId, v.charKey),
    project_id: projectId,
    char_key: v.charKey,
    product_id: v.productId,
    status: v.status,
    my_text: v.myText,
    note: v.note,
    origin: v.origin,
    updated_at: v.updatedAt,
  };
}

const ok = () => ({ ok: true });

// ——— Acciones ———
const Actions = {
  // En la instalación limpia el proyecto por defecto NO nace
  // (ensureDefaultProject es no-op) y los perfiles integrados no se
  // siembran: listProjects solo asigna color y perfil de respaldo a
  // los proyectos que aún no los tengan, como el original.
  async listProjects(user) {
    const sub = user.sub;
    const [projects, charRows, validIds] = await Promise.all([
      listProjectItems(sub),
      queryPrefix(pkOf(sub), "P#"),
      validProfileIds(sub),
    ]);
    const verifiedByProject = new Map();
    for (const row of charRows) {
      if (!row.sk.includes("#CHAR#")) continue;
      if (row.status === "cumple" || row.status === "no_aplica") {
        verifiedByProject.set(
          row.project_id,
          (verifiedByProject.get(row.project_id) ?? 0) + 1,
        );
      }
    }
    const out = [];
    for (const [index, row] of projects.entries()) {
      let color = row.color;
      if (!isPaletteColor(color)) {
        color = paletteColor(index);
        row.color = color;
        await putItem(row);
      }
      let profileId = row.profile_id;
      if (!profileId || !validIds.has(profileId)) {
        profileId = FALLBACK_PROFILE_ID;
        row.profile_id = profileId;
        await putItem(row);
      }
      out.push({
        id: row.id,
        name: row.name,
        org: row.org,
        description: row.description,
        standardId: row.standard_id,
        color,
        profileId,
        verified: verifiedByProject.get(row.id) ?? 0,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
      });
    }
    return { projects: out };
  },

  async createProject(user, args) {
    const sub = user.sub;
    const name = reqString(args.name, { min: 1, max: 120, trim: true, label: "name" });
    const org = optString(args.org, { max: 160, trim: true, label: "org" });
    const description = optString(args.description, {
      max: 600,
      trim: true,
      label: "description",
    });
    const standardId = reqEnum(args.standardId, STANDARD_IDS, "standardId");
    const existing = await listProjectItems(sub);
    const color = paletteColor(existing.length);
    const now = new Date().toISOString();
    const id = crypto.randomUUID();
    await putItem(
      projectToItem(sub, {
        id,
        name,
        org,
        description,
        standard_id: standardId,
        color,
        profile_id: NEUTRO_PROFILE_ID,
        created_at: now,
        updated_at: now,
      }),
    );
    return {
      id,
      name,
      org,
      description,
      standardId,
      color,
      profileId: NEUTRO_PROFILE_ID,
      verified: 0,
      createdAt: now,
      updatedAt: now,
    };
  },

  async updateProject(user, args) {
    const sub = user.sub;
    const id = reqString(args.id, { min: 1, max: 64, label: "id" });
    const name = reqString(args.name, { min: 1, max: 120, trim: true, label: "name" });
    const org = optString(args.org, { max: 160, trim: true, label: "org" });
    const description = optString(args.description, {
      max: 600,
      trim: true,
      label: "description",
    });
    const row = await getProjectItem(sub, id);
    if (row) {
      row.name = name;
      row.org = org;
      row.description = description;
      row.updated_at = new Date().toISOString();
      await putItem(row);
    }
    return ok();
  },

  async deleteProject(user, args) {
    const sub = user.sub;
    const projectId = reqString(args.projectId, { min: 1, max: 64, label: "projectId" });
    await requireProjectItem(sub, projectId);
    // Todo lo del proyecto vive bajo el prefijo P#<id># (criterios,
    // productos, guías, historial y adjuntos) más su propia fila.
    const items = await queryPrefix(pkOf(sub), `P#${projectId}#`);
    for (const item of items) {
      if (item.s3_key) await removeObject(item.s3_key);
      await deleteItem(item.pk, item.sk);
    }
    await deleteItem(pkOf(sub), projectSk(projectId));
    // Su lista de palabras del corrector vive en un ajuste propio:
    // también se elimina, para no dejar ajustes huérfanos.
    await deleteItem(pkOf(sub), settingSk(spellWhitelistKey(projectId)));
    if (USE_SQLITE) {
      // En local, la carpeta del proyecto en adjuntos/ queda vacía
      // tras borrar sus archivos: se retira para que no se acumule.
      try {
        rmSync(adjuntoPath(`${sub}/${projectId}`), { recursive: true, force: true });
      } catch {}
    }
    return { ok: true, id: projectId };
  },

  async getProgress(user, args) {
    const sub = user.sub;
    const projectId = reqString(args.projectId, { min: 1, max: 64, label: "projectId" });
    const rows = await queryPrefix(pkOf(sub), projectPrefix(projectId));
    const chars = [];
    const products = [];
    const attachments = [];
    const guide = [];
    const checks = [];
    for (const row of rows) {
      if (row.sk.includes("#CHAR#")) {
        chars.push({
          charKey: row.char_key,
          productId: row.product_id,
          status: row.status,
          myText: row.my_text,
          note: row.note,
          updatedAt: row.updated_at,
        });
      } else if (row.sk.includes("#PROD#")) {
        products.push({
          productId: row.product_id,
          myText: row.my_text,
          updatedAt: row.updated_at,
        });
      } else if (row.sk.includes("#GUIDE#")) {
        guide.push({
          itemKey: row.item_key,
          status: row.status,
          note: row.note,
          how: row.how,
          support: row.support,
          updatedAt: row.updated_at,
        });
      } else if (row.sk.includes("#CHECK#")) {
        checks.push({
          charKey: row.char_key,
          itemIndex: row.item_index,
          checked: row.checked === 1,
        });
      } else if (row.sk.includes("#ATT#")) {
        attachments.push(row);
      }
    }
    attachments.sort((a, b) =>
      a.created_at < b.created_at ? -1 : a.created_at > b.created_at ? 1 : 0,
    );
    const attachmentRows = [];
    for (const row of attachments) {
      attachmentRows.push({
        id: row.id,
        scope: row.scope,
        refKey: row.ref_key,
        name: row.name,
        url: await presignGet(row.s3_key),
        createdAt: row.created_at,
      });
    }
    return { chars, products, attachments: attachmentRows, guide, checks };
  },

  async saveCheckItem(user, args) {
    const sub = user.sub;
    const projectId = reqString(args.projectId, { min: 1, max: 64, label: "projectId" });
    await requireProjectItem(sub, projectId);
    const charKey = reqString(args.charKey, { min: 1, max: 16, label: "charKey" });
    const itemIndex = reqInt(args.itemIndex, { min: 0, max: 60, label: "itemIndex" });
    const checked = reqBool(args.checked, "checked");
    await putItem({
      pk: pkOf(sub),
      sk: `P#${projectId}#CHECK#${charKey}#${itemIndex}`,
      project_id: projectId,
      char_key: charKey,
      item_index: itemIndex,
      checked: checked ? 1 : 0,
      updated_at: new Date().toISOString(),
    });
    return ok();
  },

  async saveGuideProgress(user, args) {
    const sub = user.sub;
    const projectId = reqString(args.projectId, { min: 1, max: 64, label: "projectId" });
    await requireProjectItem(sub, projectId);
    const itemKey = reqString(args.itemKey, { min: 1, max: 16, label: "itemKey" });
    const status = reqEnum(args.status, STATUS_VALUES, "status");
    const note = reqString(args.note, { max: 5000, label: "note" });
    const how = reqString(args.how, { max: 5000, label: "how" });
    const support = reqString(args.support, { max: 5000, label: "support" });
    await putItem({
      pk: pkOf(sub),
      sk: `P#${projectId}#GUIDE#${itemKey}`,
      project_id: projectId,
      item_key: itemKey,
      status,
      note,
      how,
      support,
      updated_at: new Date().toISOString(),
    });
    return ok();
  },

  async saveProductText(user, args) {
    const sub = user.sub;
    const projectId = reqString(args.projectId, { min: 1, max: 64, label: "projectId" });
    await requireProjectItem(sub, projectId);
    const productId = reqString(args.productId, { min: 1, max: 16, label: "productId" });
    const myText = reqString(args.myText, { max: 40000, label: "myText" });
    await putItem({
      pk: pkOf(sub),
      sk: `P#${projectId}#PROD#${productId}`,
      project_id: projectId,
      product_id: productId,
      my_text: myText,
      updated_at: new Date().toISOString(),
    });
    return ok();
  },

  async saveCharProgress(user, args) {
    const sub = user.sub;
    const projectId = reqString(args.projectId, { min: 1, max: 64, label: "projectId" });
    await requireProjectItem(sub, projectId);
    const charKey = reqString(args.charKey, { min: 1, max: 16, label: "charKey" });
    const productId = reqString(args.productId, { min: 1, max: 16, label: "productId" });
    const status = reqEnum(args.status, STATUS_VALUES, "status");
    const myText = reqString(args.myText, { max: 20000, label: "myText" });
    const note = reqString(args.note, { max: 5000, label: "note" });
    const origin =
      args.origin === undefined
        ? "edicion"
        : reqEnum(args.origin, ORIGIN_VALUES, "origin");
    const prev = await getCharRow(sub, projectId, charKey);
    if (
      prev &&
      (prev.my_text !== myText || prev.note !== note || prev.status !== status)
    ) {
      await archiveCurrentVersion(sub, projectId, prev);
    }
    await putItem(
      charItem(sub, projectId, {
        charKey,
        productId,
        status,
        myText,
        note,
        origin,
        updatedAt: new Date().toISOString(),
      }),
    );
    return ok();
  },

  async checkDuplicates(user, args) {
    const sub = user.sub;
    const projectId = reqString(args.projectId, { min: 1, max: 64, label: "projectId" });
    const charKey = reqString(args.charKey, { min: 1, max: 16, label: "charKey" });
    const myText = reqString(args.myText, { max: 20000, label: "myText" });
    const rows = await projectRows(sub, projectId, "CHAR");
    const mapped = rows.map((r) => ({
      charKey: r.char_key,
      productId: r.product_id,
      myText: r.my_text,
    }));
    return { matches: findDuplicates(mapped, charKey, myText) };
  },

  async listCharHistory(user, args) {
    const sub = user.sub;
    const projectId = reqString(args.projectId, { min: 1, max: 64, label: "projectId" });
    const charKey = reqString(args.charKey, { min: 1, max: 16, label: "charKey" });
    const rows = await listHistoryItems(sub, projectId, charKey);
    return {
      versions: rows.map((row) => ({
        id: row.hid,
        charKey: row.char_key,
        productId: row.product_id,
        status: row.status,
        myText: row.my_text,
        note: row.note,
        origin: row.origin,
        createdAt: row.created_at,
      })),
    };
  },

  async restoreCharVersion(user, args) {
    const sub = user.sub;
    const projectId = reqString(args.projectId, { min: 1, max: 64, label: "projectId" });
    await requireProjectItem(sub, projectId);
    const charKey = reqString(args.charKey, { min: 1, max: 16, label: "charKey" });
    const historyId = reqInt(args.historyId, { min: 1, label: "historyId" });
    const rows = await listHistoryItems(sub, projectId, charKey);
    const version = rows.find((r) => r.hid === historyId);
    if (!version) {
      throw new Error("Esa versión del historial ya no existe para este inciso.");
    }
    const prev = await getCharRow(sub, projectId, charKey);
    if (
      prev &&
      (prev.my_text !== version.my_text ||
        prev.note !== version.note ||
        prev.status !== version.status)
    ) {
      await archiveCurrentVersion(sub, projectId, prev);
    }
    await putItem(
      charItem(sub, projectId, {
        charKey,
        productId: version.product_id,
        status: version.status,
        myText: version.my_text,
        note: version.note,
        origin: "restauracion",
        updatedAt: new Date().toISOString(),
      }),
    );
    return {
      ok: true,
      status: version.status,
      myText: version.my_text,
      note: version.note,
      productId: version.product_id,
    };
  },

  async uploadAttachment(user, args) {
    const sub = user.sub;
    const projectId = reqString(args.projectId, { min: 1, max: 64, label: "projectId" });
    // El adjunto cuelga de un proyecto: debe existir antes de guardar
    // nada en disco (el id del proyecto forma parte de la ruta).
    await requireProjectItem(sub, projectId);
    const scope = reqEnum(args.scope, ["char", "product"], "scope");
    const refKey = reqString(args.refKey, { min: 1, max: 16, label: "refKey" });
    const name = optString(args.name, { max: 200, label: "name" });
    const dataBase64 = reqString(args.dataBase64, {
      min: 1,
      max: 14_000_000,
      label: "dataBase64",
    });
    const mimeType = reqString(args.mimeType, { min: 1, max: 100, label: "mimeType" });
    if (
      mimeType !== "image/png" &&
      mimeType !== "image/jpeg" &&
      mimeType !== "image/gif" &&
      mimeType !== "image/webp"
    ) {
      throw new Error("Solo se pueden adjuntar imágenes (PNG, JPEG, GIF o WebP).");
    }
    const id = crypto.randomUUID();
    const s3Key = `${sub}/${projectId}/${id}`;
    const bytes = Buffer.from(dataBase64, "base64");
    await storeObject(s3Key, bytes, mimeType);
    await putItem({
      pk: pkOf(sub),
      sk: `P#${projectId}#ATT#${id}`,
      id,
      project_id: projectId,
      scope,
      ref_key: refKey,
      s3_key: s3Key,
      name,
      mime: mimeType,
      created_at: new Date().toISOString(),
    });
    return { id, url: await presignGet(s3Key) };
  },

  async deleteAttachment(user, args) {
    const sub = user.sub;
    const projectId = reqString(args.projectId, { min: 1, max: 64, label: "projectId" });
    await requireProjectItem(sub, projectId);
    const id = reqString(args.id, { min: 1, max: 64, label: "id" });
    const row = await getItem(pkOf(sub), `P#${projectId}#ATT#${id}`);
    if (row) {
      await deleteItem(pkOf(sub), row.sk);
      await removeObject(row.s3_key);
    }
    return ok();
  },

  async checkSpelling(user, args) {
    const sub = user.sub;
    const projectId = reqString(args.projectId, { min: 1, max: 64, label: "projectId" });
    if (!Array.isArray(args.items) || args.items.length < 1 || args.items.length > 24) {
      fail("«items» debe traer entre 1 y 24 textos.");
    }
    const items = args.items.map((it) => ({
      charKey: reqString(it?.charKey, { min: 1, max: 16, label: "charKey" }),
      text: reqString(it?.text, { max: 20000, label: "text" }),
    }));
    const whitelist = await readSpellWhitelist(sub, projectId);
    const groups = await checkTexts(items, whitelist);
    return { groups, whitelist };
  },

  async addSpellWhitelistWord(user, args) {
    const sub = user.sub;
    const projectId = reqString(args.projectId, { min: 1, max: 64, label: "projectId" });
    await requireProjectItem(sub, projectId);
    const word = reqString(args.word, { min: 1, max: 60, trim: true, label: "word" });
    const current = await readSpellWhitelist(sub, projectId);
    const lower = word.toLowerCase();
    const next = current.some((w) => w.toLowerCase() === lower)
      ? current
      : [...current, word].sort((a, b) =>
          a.toLowerCase().localeCompare(b.toLowerCase(), "es"),
        );
    // Como el original: se guardan hasta 500 y la respuesta trae la
    // lista completa resultante.
    await writeSetting(sub, spellWhitelistKey(projectId), JSON.stringify(next.slice(0, 500)));
    return { ok: true, whitelist: next };
  },

  async getPreferences(user) {
    const value = await readSetting(user.sub, "theme");
    if (value === "azul" || value === "morado") return { theme: value };
    return { theme: "azul" };
  },

  async setTheme(user, args) {
    const theme = reqEnum(args.theme, THEMES, "theme");
    await writeSetting(user.sub, "theme", theme);
    return ok();
  },

  async listStyleProfiles(user) {
    return { profiles: await readProfiles(user.sub) };
  },

  async createStyleProfile(user, args) {
    const sub = user.sub;
    const name = reqString(args.name, { min: 1, max: 80, trim: true, label: "name" });
    const config = reqProfileConfig(args.config);
    const now = new Date().toISOString();
    const id = crypto.randomUUID();
    await putItem({
      pk: pkOf(sub),
      sk: profileSk(id),
      id,
      name,
      builtin: false,
      config: JSON.stringify(config),
      created_at: now,
      updated_at: now,
    });
    return { id, name, builtin: false, config, updatedAt: now };
  },

  async updateStyleProfile(user, args) {
    const sub = user.sub;
    const id = reqString(args.id, { min: 1, max: 64, label: "id" });
    const name = reqString(args.name, { min: 1, max: 80, trim: true, label: "name" });
    const config = reqProfileConfig(args.config);
    const now = new Date().toISOString();
    if (isBuiltinId(id)) {
      // Editar un integrado guarda la edición del usuario como su
      // renglón propio; el canónico del código no se toca y
      // restoreStyleProfile vuelve a él borrando este renglón.
      const prev = await getItem(pkOf(sub), profileSk(id));
      await putItem({
        pk: pkOf(sub),
        sk: profileSk(id),
        id,
        name,
        builtin: true,
        config: JSON.stringify(config),
        created_at: prev?.created_at ?? now,
        updated_at: now,
      });
      return ok();
    }
    const row = await getItem(pkOf(sub), profileSk(id));
    if (row) {
      row.name = name;
      row.config = JSON.stringify(config);
      row.updated_at = now;
      await putItem(row);
    }
    return ok();
  },

  async duplicateStyleProfile(user, args) {
    const sub = user.sub;
    const id = reqString(args.id, { min: 1, max: 64, label: "id" });
    const src = await readProfileSource(sub, id);
    if (!src) throw new Error("Ese perfil ya no existe.");
    const config = validateProfileConfig(safeParse(src.configRaw));
    if (!config) throw new Error("La configuración de ese perfil no es válida.");
    const now = new Date().toISOString();
    const newId = crypto.randomUUID();
    const name = `${src.name} (copia)`.slice(0, 80);
    await putItem({
      pk: pkOf(sub),
      sk: profileSk(newId),
      id: newId,
      name,
      builtin: false,
      config: src.configRaw,
      created_at: now,
      updated_at: now,
    });
    return { id: newId, name, builtin: false, config, updatedAt: now };
  },

  async deleteStyleProfile(user, args) {
    const sub = user.sub;
    const id = reqString(args.id, { min: 1, max: 64, label: "id" });
    if (isBuiltinId(id)) {
      throw new Error(
        "Los perfiles integrados no se pueden borrar; puedes restaurarlos a sus valores predeterminados.",
      );
    }
    const row = await getItem(pkOf(sub), profileSk(id));
    if (!row) return ok();
    const projects = await listProjectItems(sub);
    for (const p of projects) {
      if (p.profile_id === id) {
        p.profile_id = NEUTRO_PROFILE_ID;
        await putItem(p);
      }
    }
    await deleteItem(pkOf(sub), profileSk(id));
    return ok();
  },

  async restoreStyleProfile(user, args) {
    const sub = user.sub;
    const id = reqString(args.id, { min: 1, max: 64, label: "id" });
    const canonical = builtinById(id);
    if (!canonical) {
      throw new Error(
        "Solo los perfiles integrados se pueden restaurar a sus valores predeterminados.",
      );
    }
    // El canónico vive en el código: restaurar = retirar la edición
    // guardada del usuario, si la hay.
    await deleteItem(pkOf(sub), profileSk(id));
    return ok();
  },

  async setProjectProfile(user, args) {
    const sub = user.sub;
    const projectId = reqString(args.projectId, { min: 1, max: 64, label: "projectId" });
    const profileId = reqString(args.profileId, { min: 1, max: 64, label: "profileId" });
    const valid = await validProfileIds(sub);
    if (!valid.has(profileId)) {
      throw new Error("Ese perfil de estilo ya no existe.");
    }
    const row = await getProjectItem(sub, projectId);
    if (row) {
      // Solo profile_id: ni siquiera updated_at se toca (presentación pura).
      row.profile_id = profileId;
      await putItem(row);
    }
    return ok();
  },

  // Acciones de la copia de desarrollo del original: en una
  // instalación limpia se niegan, exactamente como
  // assertParticularInstall hace en el servidor original.
  async runHistoryProofCycle() {
    throw new Error(
      "«runHistoryProofCycle» carga material particular de la instalación original y no está disponible en una instalación limpia.",
    );
  },
  async seedDevCopy() {
    throw new Error(
      "«seedDevCopy» carga material particular de la instalación original y no está disponible en una instalación limpia.",
    );
  },
};

// ——— Adjuntos: en local, archivos en disco; en la nube, objetos ———
function adjuntoPath(key) {
  // La ruta resuelta debe quedar SIEMPRE dentro de ADJUNTOS_DIR:
  // la clave se construye con datos de la petición y no puede escapar.
  const base = path.resolve(ADJUNTOS_DIR);
  const file = path.resolve(base, ...key.split("/"));
  if (file !== base && !file.startsWith(base + path.sep)) {
    throw new Error("Ruta de adjunto inválida.");
  }
  return file;
}

async function storeObject(key, bytes, mimeType) {
  if (USE_SQLITE) {
    const file = adjuntoPath(key);
    mkdirSync(path.dirname(file), { recursive: true });
    writeFileSync(file, bytes);
    writeFileSync(`${file}.mime`, mimeType);
    return;
  }
  const { PutObjectCommand } = await import("@aws-sdk/client-s3");
  await (await getS3()).send(
    new PutObjectCommand({
      Bucket: BUCKET_NAME,
      Key: key,
      Body: bytes,
      ContentType: mimeType,
    }),
  );
}

async function removeObject(key) {
  if (USE_SQLITE) {
    const file = adjuntoPath(key);
    try {
      unlinkSync(file);
    } catch {}
    try {
      unlinkSync(`${file}.mime`);
    } catch {}
    return;
  }
  const { DeleteObjectCommand } = await import("@aws-sdk/client-s3");
  await (await getS3()).send(
    new DeleteObjectCommand({ Bucket: BUCKET_NAME, Key: key }),
  );
}

async function presignGet(s3Key) {
  if (USE_SQLITE) {
    // El servidor local (local.mjs) sirve los adjuntos en /adjuntos/.
    return `${process.env.LOCAL_BASE_URL ?? ""}/adjuntos/${s3Key}`;
  }
  const { GetObjectCommand } = await import("@aws-sdk/client-s3");
  const { getSignedUrl } = await import("@aws-sdk/s3-request-presigner");
  return getSignedUrl(
    await getS3(),
    new GetObjectCommand({ Bucket: BUCKET_NAME, Key: s3Key }),
    { expiresIn: ATTACHMENT_URL_TTL },
  );
}

// ——— Handler ———
// El despachador acepta el nombre de la acción en su forma canónica
// (listProjects) o en minúsculas (listprojects), como la normaliza
// la API HTTP del artefacto original.
const dispatch = new Map();
for (const key of Object.keys(Actions)) dispatch.set(key.toLowerCase(), key);

function respond(statusCode, payload) {
  return {
    statusCode,
    headers: { "content-type": "application/json; charset=utf-8" },
    body: JSON.stringify(payload),
  };
}

export const handler = async (event) => {
  const claims = event?.requestContext?.authorizer?.jwt?.claims ?? {};
  const subClaim = typeof claims.sub === "string" ? claims.sub : "";
  if (!subClaim && AUTH_REQUERIDA) {
    return respond(401, {
      error: "Falta la identidad del usuario en el token.",
    });
  }
  const sub = subClaim || "local";
  const user = {
    sub,
    email: typeof claims.email === "string" ? claims.email : "",
  };
  let action = "";
  let args = {};
  try {
    const raw = event?.isBase64Encoded
      ? Buffer.from(event.body ?? "", "base64").toString("utf8")
      : (event?.body ?? "{}");
    const parsed = JSON.parse(raw || "{}");
    action = typeof parsed.action === "string" ? parsed.action : "";
    args =
      typeof parsed.args === "object" && parsed.args !== null
        ? parsed.args
        : {};
  } catch {
    return respond(400, { error: "El cuerpo debe ser JSON { action, args }." });
  }
  const canonical = dispatch.get(action.toLowerCase());
  if (!canonical) {
    return respond(400, {
      error: `Acción no disponible en esta instalación: «${action}».`,
    });
  }
  try {
    const result = await Actions[canonical](user, args);
    return respond(200, result ?? {});
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error(`[${canonical}] ${message}`);
    return respond(400, { error: message });
  }
};
