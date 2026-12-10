// Motor ortográfico DETERMINISTA del Space (sin IA, sin red).
//
// Opción elegida por el usuario tras la crítica PENTA (Método 2.3):
// diccionario Hunspell de español CON sus reglas de afijos
// (dictionary-es, incrustado en dict-es.ts), interpretado por nspell
// en el servidor. Los afijos resuelven la morfología completa
// (conjugaciones, plurales, femeninos) sin falsos positivos masivos,
// y las sugerencias incluyen la forma correcta con tilde
// («informacion» → «información»). Mismo texto → mismos hallazgos.
//
// Hallazgos:
// - desconocida: palabra fuera del diccionario y de la lista blanca
//   del proyecto, con hasta 3 sugerencias.
// - repetida: la misma palabra dos veces seguidas.
// - doble_espacio: dos o más espacios seguidos en mitad de una línea.
// - minuscula_tras_punto: minúscula tras punto y seguido (con
//   guardas para abreviaturas, decimales y enumeraciones).
//
// El Markdown no se rompe: se enmascaran (con espacios, conservando
// posiciones) los bloques de código, el código en línea, las URL,
// los correos y los destinos de enlace; el texto dentro de tablas
// SÍ se revisa. La revisión nunca modifica texto: solo reporta
// rangos [start, end) sobre el texto original.

import nspell from "nspell";
import { ES_AFF, ES_DIC } from "./dict-es";

export type SpellFindingKind =
  | "desconocida"
  | "repetida"
  | "doble_espacio"
  | "minuscula_tras_punto";

export interface SpellFinding {
  kind: SpellFindingKind;
  /** La palabra o tramo señalado, tal como está en el texto. */
  word: string;
  /** Fragmento de contexto alrededor del hallazgo. */
  context: string;
  start: number;
  end: number;
  suggestions: string[];
}

export interface SpellGroup {
  charKey: string;
  findings: SpellFinding[];
}

type Spell = ReturnType<typeof nspell>;

let cachedSpell: Spell | null = null;
function spell(): Spell {
  if (!cachedSpell) cachedSpell = nspell(ES_AFF, ES_DIC);
  return cachedSpell;
}

const correctCache = new Map<string, boolean>();
function dictCorrect(word: string): boolean {
  const hit = correctCache.get(word);
  if (hit !== undefined) return hit;
  const value = spell().correct(word);
  correctCache.set(word, value);
  return value;
}

const suggestCache = new Map<string, string[]>();
function dictSuggest(word: string): string[] {
  const hit = suggestCache.get(word);
  if (hit) return hit;
  const value = spell().suggest(word);
  suggestCache.set(word, value);
  return value;
}

/** Sustituye por espacios (conservando saltos de línea y posiciones)
    los tramos que no se revisan: código, URL, correos y destinos de
    enlace Markdown. */
function maskIgnored(text: string): string {
  const chars = text.split("");
  const blank = (from: number, to: number) => {
    for (let i = from; i < to && i < chars.length; i += 1) {
      if (chars[i] !== "\n") chars[i] = " ";
    }
  };
  const maskAll = (re: RegExp) => {
    for (const m of text.matchAll(re)) {
      if (m.index !== undefined) blank(m.index, m.index + m[0].length);
    }
  };
  maskAll(/```[\s\S]*?(?:```|$)/g); // bloques de código cercados
  maskAll(/`[^`\n]*`/g); // código en línea
  maskAll(/https?:\/\/[^\s)\]]+/g); // URL
  maskAll(/www\.[^\s)\]]+/g);
  maskAll(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g); // correos
  maskAll(/\]\([^)\n]*\)/g); // destino de enlace [texto](destino)
  return chars.join("");
}

interface Token {
  word: string;
  start: number;
  end: number;
}

const WORD_RE = /[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+/g;

function tokenize(masked: string): Token[] {
  const tokens: Token[] = [];
  for (const m of masked.matchAll(WORD_RE)) {
    if (m.index === undefined) continue;
    tokens.push({ word: m[0], start: m.index, end: m.index + m[0].length });
  }
  return tokens;
}

function contextOf(text: string, start: number, end: number): string {
  const from = Math.max(0, start - 45);
  const to = Math.min(text.length, end + 45);
  const snippet = text.slice(from, to).replace(/\s+/g, " ").trim();
  return `${from > 0 ? "…" : ""}${snippet}${to < text.length ? "…" : ""}`;
}

/** ¿La palabra se conoce? Diccionario (con afijos), la propia forma
    en minúsculas para Capitalizadas, siglas en mayúsculas y la
    lista blanca del proyecto. */
function isKnown(word: string, whitelist: Set<string>): boolean {
  if (word.length < 2) return true;
  if (whitelist.has(word.toLowerCase())) return true;
  // Siglas y acrónimos en mayúsculas (IA, PDF, EC…): no se marcan.
  if (word.length >= 2 && word === word.toUpperCase()) return true;
  if (dictCorrect(word)) return true;
  const lower = word.toLowerCase();
  if (lower !== word && dictCorrect(lower)) return true;
  return false;
}

function capitalize(word: string): string {
  return word.length === 0
    ? word
    : word.charAt(0).toUpperCase() + word.slice(1);
}

function suggestionsFor(word: string): string[] {
  const isTitleCase =
    word.length > 1 &&
    word.charAt(0) === word.charAt(0).toUpperCase() &&
    word.slice(1) === word.slice(1).toLowerCase();
  const base = isTitleCase ? word.toLowerCase() : word;
  const raw = dictSuggest(base).slice(0, 3);
  return isTitleCase ? raw.map(capitalize) : raw;
}

// Abreviaturas frecuentes tras las que una minúscula es legítima.
const ABBREVIATIONS = new Set([
  "ej", "etc", "sr", "sra", "dr", "dra", "ing", "lic", "arq", "pág",
  "págs", "núm", "aprox", "máx", "mín", "vs", "ud", "uds", "av", "cía",
]);

const MAX_FINDINGS_PER_CHAR = 80;

export function checkText(
  text: string,
  whitelistWords: string[],
): SpellFinding[] {
  const whitelist = new Set(whitelistWords.map((w) => w.toLowerCase()));
  const masked = maskIgnored(text);
  const tokens = tokenize(masked);
  const findings: SpellFinding[] = [];

  // (a) Palabras desconocidas.
  for (const t of tokens) {
    if (!isKnown(t.word, whitelist)) {
      findings.push({
        kind: "desconocida",
        word: t.word,
        context: contextOf(text, t.start, t.end),
        start: t.start,
        end: t.end,
        suggestions: suggestionsFor(t.word),
      });
    }
  }

  // (b) Palabra repetida consecutiva (solo espacios o una coma entre
  // ambas).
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

  // (c) Doble espacio en mitad de línea (fuera de los bordes de
  // tabla, para no pelear con el alineado de celdas Markdown).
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

  // (d) Minúscula tras punto y seguido. Guardas: decimales y
  // enumeraciones (dígito antes del punto), abreviaturas de una
  // letra («p. ej.») y abreviaturas frecuentes.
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
    // Token inmediatamente anterior al punto: si es de una letra,
    // es una abreviatura («p.», «a. m.»).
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

  // Orden por posición; ante solapes se conserva el primer hallazgo
  // (p. ej. la repetida cubre a la desconocida de su segunda
  // ocurrencia; al corregirla y volver a correr, la otra aparece).
  findings.sort((a, b) => a.start - b.start || a.end - b.end);
  const kept: SpellFinding[] = [];
  for (const f of findings) {
    const overlaps = kept.some((k) => f.start < k.end && k.start < f.end);
    if (!overlaps) kept.push(f);
    if (kept.length >= MAX_FINDINGS_PER_CHAR) break;
  }
  return kept;
}

export function checkTexts(
  items: { charKey: string; text: string }[],
  whitelistWords: string[],
): SpellGroup[] {
  // Calienta el diccionario una sola vez por proceso.
  spell();
  const groups: SpellGroup[] = [];
  for (const item of items) {
    if (item.text.trim() === "") continue;
    const findings = checkText(item.text, whitelistWords);
    if (findings.length > 0) groups.push({ charKey: item.charKey, findings });
  }
  return groups;
}
