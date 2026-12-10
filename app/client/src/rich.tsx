// Editor completo y renderizadores del visor EC1836.
//
// - RefBlocksView: reproduce la referencia del ejemplo de referencia por característica
//   tal como está en su documento: párrafos, listas, TABLAS completas,
//   recuadros «Así no / Así sí» y figuras (diagramas con sus nodos).
// - RichView: presenta el texto del usuario con formato (Markdown ligero:
//   títulos, negritas, cursivas, código, listas, citas y tablas).
// - RichEditor: el editor libre del usuario — escribe con formato con la
//   barra de herramientas o directo en Markdown, inserta TABLAS y
//   adjunta IMÁGENES/DIAGRAMAS (botón o pegando desde el portapapeles);
//   el guardado lo hace el componente padre (automático, con debounce).
// - AttachmentStrip: las imágenes adjuntas de una característica o de
//   un producto, con su botón para quitarlas.

import {
useEffect,
useRef,
useState,
type ChangeEvent,
type ClipboardEvent,
type ReactNode,
} from "react";
import type { RefBlock } from "./example-ref";

/* ————————————————— Utilidades ————————————————— */

export interface AttachmentInfo {
  id: string;
  scope: "char" | "product";
  refKey: string;
  name: string;
  url: string;
  createdAt: string;
}

const MONO = "var(--font-mono)";

/* ————————————————— Referencia del ejemplo de referencia (bloques) ————————————————— */

function RefTable(props: { head: string[]; rows: string[][]; title?: string }) {
  return (
    <figure className="mt-2">
      {props.title ? (
        <figcaption
          className="mb-1 text-xs font-bold"
          style={{ fontFamily: MONO, color: "var(--ref)" }}
        >
          {props.title}
        </figcaption>
      ) : null}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-[13px] leading-snug">
          <thead>
            <tr>
              {props.head.map((h, i) => (
                <th
                  key={i}
                  className="border px-2 py-1.5 text-left align-top font-bold"
                  style={{
                    borderColor: "var(--border)",
                    backgroundColor: "var(--surface)",
                    color: "var(--principal)",
                  }}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {props.rows.map((row, ri) => (
              <tr key={ri}>
                {row.map((cell, ci) => (
                  <td
                    key={ci}
                    className="border px-2 py-1.5 align-top"
                    style={{
                      borderColor: "var(--border)",
                      fontWeight: ci === 0 ? 600 : 400,
                    }}
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  );
}

function RefBlockView({ block }: { block: RefBlock }) {
  switch (block.kind) {
    case "p":
      return <p className="mt-2 text-sm leading-relaxed first:mt-0">{block.text}</p>;
    case "note":
      return (
        <p
          className="mt-2 border-l-2 py-0.5 pl-3 text-[13px] leading-relaxed first:mt-0"
          style={{ borderColor: "var(--ref)", color: "var(--dim)" }}
        >
          {block.text}
        </p>
      );
    case "list": {
      const items = block.items.map((item, i) => (
        <li key={i} className="leading-relaxed">
          {item}
        </li>
      ));
      return block.ordered ? (
        <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm first:mt-0">{items}</ol>
      ) : (
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm first:mt-0">{items}</ul>
      );
    }
    case "table":
      return <RefTable head={block.head} rows={block.rows} title={block.title} />;
    case "keybox":
      return (
        <div
          className="mt-2 rounded-[3px] border p-3 first:mt-0"
          style={{ borderColor: "var(--ref)", backgroundColor: "var(--surface)" }}
        >
          <p className="text-sm leading-relaxed">
            <span className="font-bold" style={{ color: "var(--dim)" }}>
              Así no:{" "}
            </span>
            {block.wrong}
          </p>
          <p className="mt-1.5 text-sm leading-relaxed">
            <span className="font-bold" style={{ color: "var(--principal)" }}>
              Así sí:{" "}
            </span>
            {block.right}
          </p>
        </div>
      );
    case "figure":
      return (
        <figure
          className="mt-2 rounded-[3px] border p-3 first:mt-0"
          style={{ borderColor: "var(--border)", backgroundColor: "var(--surface)" }}
        >
          <figcaption
            className="text-xs font-bold"
            style={{ fontFamily: MONO, color: "var(--ref)" }}
          >
            {block.caption}
          </figcaption>
          <ol className="mt-2 space-y-1" aria-label="Componentes del diagrama">
            {block.nodes.map((node, i) => {
              const sep = node.indexOf(" — ");
              const name = sep >= 0 ? node.slice(0, sep) : node;
              const desc = sep >= 0 ? node.slice(sep + 3) : "";
              return (
                <li key={i} className="flex gap-2 text-[13px] leading-snug">
                  <span
                    aria-hidden="true"
                    className="font-bold"
                    style={{ fontFamily: MONO, color: "var(--ref)" }}
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span>
                    <strong style={{ color: "var(--principal)" }}>{name}</strong>
                    {desc ? <span> — {desc}</span> : null}
                  </span>
                </li>
              );
            })}
          </ol>
          {block.note ? (
            <p className="mt-2 text-xs leading-relaxed" style={{ color: "var(--dim)" }}>
              {block.note}
            </p>
          ) : null}
        </figure>
      );
  }
}

export function RefBlocksView({ blocks }: { blocks: RefBlock[] }) {
  if (blocks.length === 0) {
    return (
      <p className="text-sm leading-relaxed" style={{ color: "var(--dim)" }}>
        La extracción no trae contenido de ejemplo para esta sección.
      </p>
    );
  }
  return (
    <div>
      {blocks.map((block, i) => (
        <RefBlockView key={i} block={block} />
      ))}
    </div>
  );
}

/* ————————————————— Markdown ligero (lo del usuario) ————————————————— */

/** Formato en línea sin enlaces: negritas, cursivas y código. */
function renderFormattedInline(text: string, keyPrefix: string): ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g);
  return parts.map((part, i) => {
    const key = `${keyPrefix}-${i}`;
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={key}>{renderFormattedInline(part.slice(2, -2), key)}</strong>;
    }
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
      return <em key={key}>{renderFormattedInline(part.slice(1, -1), key)}</em>;
    }
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code
          key={key}
          className="rounded-[3px] px-1 py-0.5 text-[0.85em]"
          style={{ fontFamily: MONO, backgroundColor: "var(--surface-alt)" }}
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <span key={key}>{part}</span>;
  });
}

function isSafeLinkUrl(url: string): boolean {
  return /^https?:\/\//i.test(url) || /^mailto:/i.test(url);
}

/** Negritas, cursivas, código y ENLACES Markdown en línea.
    Sintaxis: [texto visible](https://destino) — se muestra SOLO el
    texto visible, como enlace clicable que se abre en pestaña nueva,
    con el índigo del tema y subrayado (distinguible sin romper la
    maquetación). La URL nunca se muestra como texto. Un destino que
    no sea http(s)/mailto no se enlaza: se muestra solo su texto
    visible, sin la sintaxis cruda. Las URL sueltas sin sintaxis de
    enlace se conservan como texto ordinario, como hasta ahora. */
function renderInline(text: string, keyPrefix: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  const re = /\[([^\]\n]+)\]\(([^)\s]+)\)/g;
  let last = 0;
  let linkIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = re.exec(text)) !== null) {
    const start = match.index;
    if (start > last) {
      nodes.push(
        ...renderFormattedInline(text.slice(last, start), `${keyPrefix}-t${linkIndex}`),
      );
    }
    const label = match[1] ?? "";
    const url = match[2] ?? "";
    const key = `${keyPrefix}-link${linkIndex}`;
    if (isSafeLinkUrl(url)) {
      nodes.push(
        <a
          key={key}
          href={url}
          target="_blank"
          rel="noreferrer"
          style={{
            color: "var(--accent)",
            textDecoration: "underline",
            textUnderlineOffset: "2px",
          }}
        >
          {renderFormattedInline(label, key)}
        </a>,
      );
    } else {
      nodes.push(
        <span key={key}>{renderFormattedInline(label, key)}</span>,
      );
    }
    last = start + match[0].length;
    linkIndex += 1;
  }
  if (last < text.length) {
    nodes.push(...renderFormattedInline(text.slice(last), `${keyPrefix}-tail`));
  }
  if (nodes.length === 0) return renderFormattedInline(text, keyPrefix);
  return nodes;
}

function splitTableRow(line: string): string[] {
  const trimmed = line.trim().replace(/^\|/, "").replace(/\|$/, "");
  return trimmed.split("|").map((cell) => cell.trim());
}

function isTableSeparator(line: string): boolean {
  return /^\|?[\s:|-]+\|?$/.test(line.trim()) && line.includes("-");
}

/** Marca de figura: una línea que es SOLO «[[figura:nombre]]»
    ubica en ese punto la imagen adjunta con ese nombre exacto. */
const FIGURE_LINE = /^\[\[figura:([^\]]+)\]\]$/i;

function figureNameOf(line: string): string | null {
  const m = FIGURE_LINE.exec(line.trim());
  return m ? (m[1] ?? "").trim() : null;
}

/** Tipos de bloque que la segmentación de RichView distingue, para
    saber qué bloque precede a cada tabla. */
type RichBlockKind = "p" | "h" | "quote" | "ul" | "ol" | "figure" | "table";

/** ¿Tiene esta tabla su PÁRRAFO DE ENTRADA? Cada tabla del texto de
    el usuario puede llevar su propio párrafo introductorio: el párrafo de
    texto inmediatamente anterior a la tabla en el Markdown ES su
    entrada (las líneas en blanco no cuentan como bloque). Si entre
    el párrafo y la tabla hay un subtítulo, la entrada es el párrafo
    que precede al subtítulo — la cadena párrafo → subtítulo →
    tabla que también une el exportador PDF —. Cualquier otra cosa
    antes (otra tabla, una lista, una cita, una figura o el inicio
    del texto) deja la tabla SIN entrada. Los párrafos existentes se
    conservan tal cual: el sistema no genera texto por sí mismo. */
function tableHasEntry(
  prev: RichBlockKind | null,
  prevPrev: RichBlockKind | null,
): boolean {
  if (prev === "p") return true;
  if (prev === "h" && prevPrev === "p") return true;
  return false;
}

/** Cuenta las tablas del texto y cuántas quedan sin párrafo de
    entrada, con la misma segmentación que RichView dibuja. Es el
    conteo por característica/producto que acompaña a la señal. */
function countTablesWithoutEntry(text: string): { total: number; missing: number } {
  const lines = text.trim().split("\n");
  let total = 0;
  let missing = 0;
  let prev: RichBlockKind | null = null;
  let prevPrev: RichBlockKind | null = null;
  const push = (kind: RichBlockKind) => {
    prevPrev = prev;
    prev = kind;
  };
  let i = 0;
  while (i < lines.length) {
    const t = (lines[i] ?? "").trim();
    if (t === "") {
      i += 1;
      continue;
    }
    if (figureNameOf(t) !== null) {
      push("figure");
      i += 1;
      continue;
    }
    if (t.startsWith("|") && i + 1 < lines.length && isTableSeparator(lines[i + 1] ?? "")) {
      total += 1;
      if (!tableHasEntry(prev, prevPrev)) missing += 1;
      i += 2;
      while (i < lines.length && (lines[i] ?? "").trim().startsWith("|")) i += 1;
      push("table");
      continue;
    }
    if (/^(#{1,3})\s+/.test(t)) {
      push("h");
      i += 1;
      continue;
    }
    if (t.startsWith(">")) {
      // Cita completa: las líneas consecutivas que abren con «>»
      // forman un solo bloque (la línea «>» sola es separador de
      // párrafos dentro de la cita) — la misma lectura del PDF.
      while (i < lines.length && (lines[i] ?? "").trim().startsWith(">")) i += 1;
      push("quote");
      continue;
    }
    if (/^[-*]\s+/.test(t)) {
      while (i < lines.length && /^[-*]\s+/.test((lines[i] ?? "").trim())) i += 1;
      push("ul");
      continue;
    }
    if (/^\d+[.)]\s+/.test(t)) {
      while (i < lines.length && /^\d+[.)]\s+/.test((lines[i] ?? "").trim())) i += 1;
      push("ol");
      continue;
    }
    // Párrafo: líneas seguidas hasta línea vacía o bloque nuevo,
    // con los mismos cortes que el dibujo de RichView.
    i += 1;
    while (i < lines.length) {
      const nt = (lines[i] ?? "").trim();
      if (
        nt === "" ||
        nt.startsWith("|") ||
        nt.startsWith("#") ||
        nt.startsWith(">") ||
        figureNameOf(nt) !== null ||
        /^[-*]\s+/.test(nt) ||
        /^\d+[.)]\s+/.test(nt)
      ) {
        break;
      }
      i += 1;
    }
    push("p");
  }
  return { total, missing };
}

/** Presenta el texto del usuario ya con formato (títulos, listas, tablas…).
    Con `attachments`, una línea [[figura:nombre]] muestra la imagen
    adjunta insertada en ese punto, centrada; sin el adjunto (o sin
    lista de adjuntos) muestra un marcador visual claro de «figura
    aquí» con el nombre pedido. Una tabla SIN párrafo de entrada
    (ver tableHasEntry) lleva encima la marca discreta «Tabla sin
    entrada — revisión editorial»: es una señal SOLO de la interfaz
    para el trabajo editorial del usuario; el exportador PDF no la
    conoce y nunca la imprime. */
export function RichView({
  text,
  emptyHint,
  attachments,
}: {
  text: string;
  emptyHint: string;
  attachments?: AttachmentInfo[];
}) {
  const trimmed = text.trim();
  if (!trimmed) {
    return (
      <p className="text-sm leading-relaxed" style={{ color: "var(--dim)" }}>
        {emptyHint}
      </p>
    );
  }
  const lines = trimmed.split("\n");
  const out: ReactNode[] = [];
  let i = 0;
  let blockIndex = 0;
  const nextKey = () => `rv-${blockIndex++}`;
  // Entradas de tabla: conteo del texto y seguimiento del bloque
  // anterior, para señalar cada tabla que no trae su párrafo de
  // entrada (solo interfaz; nunca sale en el PDF).
  const tableStats = countTablesWithoutEntry(trimmed);
  let prevBlock: RichBlockKind | null = null;
  let prevPrevBlock: RichBlockKind | null = null;
  const pushBlock = (kind: RichBlockKind) => {
    prevPrevBlock = prevBlock;
    prevBlock = kind;
  };

  while (i < lines.length) {
    const line = lines[i] ?? "";
    const t = line.trim();

    if (t === "") {
      i += 1;
      continue;
    }

    // Marca de figura: la imagen adjunta con ese nombre, en este
    // punto y centrada; si no está adjunta, un marcador visible.
    const figName = figureNameOf(t);
    if (figName !== null) {
      const att = attachments?.find((a) => a.name === figName);
      const key = nextKey();
      if (att) {
        out.push(
          <figure key={key} className="my-2">
            <img
              src={att.url}
              alt={att.name || "Figura adjunta"}
              className="mx-auto block max-h-80 w-auto max-w-full rounded-[3px] border object-contain"
              style={{ borderColor: "var(--border)", backgroundColor: "var(--surface)" }}
              loading="lazy"
            />
          </figure>,
        );
      } else {
        out.push(
          <p
            key={key}
            className="my-2 rounded-[3px] border border-dashed px-3 py-2 text-center text-xs font-semibold"
            style={{ borderColor: "var(--border)", color: "var(--dim)" }}
          >
            Figura aquí: {figName} (imagen aún no adjunta a este inciso)
          </p>,
        );
      }
      pushBlock("figure");
      i += 1;
      continue;
    }

    // Tabla Markdown: fila con | seguida de separador |---|.
    if (t.startsWith("|") && i + 1 < lines.length && isTableSeparator(lines[i + 1] ?? "")) {
      const head = splitTableRow(t);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && (lines[i] ?? "").trim().startsWith("|")) {
        rows.push(splitTableRow(lines[i] ?? ""));
        i += 1;
      }
      const key = nextKey();
      // SEÑAL DE REVISIÓN EDITORIAL (solo interfaz, nunca en el
      // PDF): esta tabla no trae párrafo de entrada inmediatamente
      // antes — queda marcada de forma visible pero discreta para
      // que el usuario la revise cuando quiera; el sistema no escribe
      // la entrada por él.
      if (!tableHasEntry(prevBlock, prevPrevBlock)) {
        out.push(
          <p
            key={`${key}-sin-entrada`}
            role="note"
            className="mt-2 mb-1 inline-flex items-center gap-1.5 rounded-[3px] border border-dashed px-2 py-1 text-[11px] font-semibold"
            style={{
              borderColor: "var(--border)",
              backgroundColor: "var(--surface-alt)",
              color: "var(--dim)",
            }}
          >
            Tabla sin entrada — revisión editorial
            {tableStats.missing > 1 ? (
              <span className="font-normal">
                ({tableStats.missing} tablas sin entrada en este texto)
              </span>
            ) : null}
          </p>,
        );
      }
      out.push(
        <div key={key} className="my-2 overflow-x-auto">
          <table className="w-full border-collapse text-[13px] leading-snug">
            <thead>
              <tr>
                {head.map((h, hi) => (
                  <th
                    key={hi}
                    className="border px-2 py-1.5 text-left align-top font-bold"
                    style={{
                      borderColor: "var(--border)",
                      backgroundColor: "var(--mine-soft)",
                      color: "var(--principal)",
                    }}
                  >
                    {renderInline(h, `${key}-h${hi}`)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, ri) => (
                <tr key={ri}>
                  {head.map((_, ci) => (
                    <td
                      key={ci}
                      className="border px-2 py-1.5 align-top"
                      style={{ borderColor: "var(--border)" }}
                    >
                      {renderInline(row[ci] ?? "", `${key}-r${ri}c${ci}`)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>,
      );
      pushBlock("table");
      continue;
    }

    // Títulos.
    const heading = /^(#{1,3})\s+(.*)$/.exec(t);
    if (heading) {
      const level = (heading[1] ?? "#").length;
      const content = heading[2] ?? "";
      const key = nextKey();
      const cls =
        level === 1
          ? "mt-3 text-lg font-bold first:mt-0"
          : level === 2
            ? "mt-3 text-base font-bold first:mt-0"
            : "mt-2 text-sm font-bold first:mt-0";
      out.push(
        <p key={key} className={cls} style={{ fontFamily: "var(--font-display)", color: "var(--principal)" }}>
          {renderInline(content, key)}
        </p>,
      );
      pushBlock("h");
      i += 1;
      continue;
    }

    // Cita: las líneas consecutivas que abren con «>» forman UNA
    // sola cita, igual que en el PDF. La línea «>» sola separa
    // párrafos dentro de la cita (así se escriben los prompts de
    // varios párrafos) y no muestra signo alguno; «>texto» sin
    // espacio también es cita.
    if (t.startsWith(">")) {
      const paras: string[] = [];
      let cur: string[] = [];
      while (i < lines.length) {
        const q = (lines[i] ?? "").trim();
        if (!q.startsWith(">")) break;
        const content = q.slice(1).replace(/^ /, "").trim();
        if (content === "") {
          if (cur.length > 0) {
            paras.push(cur.join(" "));
            cur = [];
          }
        } else {
          cur.push(content);
        }
        i += 1;
      }
      if (cur.length > 0) paras.push(cur.join(" "));
      if (paras.length > 0) {
        const key = nextKey();
        out.push(
          <blockquote
            key={key}
            className="my-2 border-l-2 py-0.5 pl-3 text-sm leading-relaxed"
            style={{ borderColor: "var(--mine)", color: "var(--dim)" }}
          >
            {paras.map((para, pi) => (
              <p key={pi} className={pi > 0 ? "mt-2" : undefined}>
                {renderInline(para, `${key}-${pi}`)}
              </p>
            ))}
          </blockquote>,
        );
        pushBlock("quote");
      }
      continue;
    }

    // Lista con viñetas.
    if (/^[-*]\s+/.test(t)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*]\s+/.test((lines[i] ?? "").trim())) {
        items.push((lines[i] ?? "").trim().replace(/^[-*]\s+/, ""));
        i += 1;
      }
      const key = nextKey();
      out.push(
        <ul key={key} className="my-1.5 list-disc space-y-1 pl-5 text-sm">
          {items.map((item, ii) => (
            <li key={ii} className="leading-relaxed">
              {renderInline(item, `${key}-${ii}`)}
            </li>
          ))}
        </ul>,
      );
      pushBlock("ul");
      continue;
    }

    // Lista numerada.
    if (/^\d+[.)]\s+/.test(t)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+[.)]\s+/.test((lines[i] ?? "").trim())) {
        items.push((lines[i] ?? "").trim().replace(/^\d+[.)]\s+/, ""));
        i += 1;
      }
      const key = nextKey();
      out.push(
        <ol key={key} className="my-1.5 list-decimal space-y-1 pl-5 text-sm">
          {items.map((item, ii) => (
            <li key={ii} className="leading-relaxed">
              {renderInline(item, `${key}-${ii}`)}
            </li>
          ))}
        </ol>,
      );
      pushBlock("ol");
      continue;
    }

    // Párrafo: líneas seguidas hasta línea vacía o bloque nuevo.
    const paraLines: string[] = [t];
    i += 1;
    while (i < lines.length) {
      const nt = (lines[i] ?? "").trim();
      if (
        nt === "" ||
        nt.startsWith("|") ||
        nt.startsWith("#") ||
        nt.startsWith(">") ||
        figureNameOf(nt) !== null ||
        /^[-*]\s+/.test(nt) ||
        /^\d+[.)]\s+/.test(nt)
      ) {
        break;
      }
      paraLines.push(nt);
      i += 1;
    }
    const key = nextKey();
    out.push(
      <p key={key} className="my-1.5 text-sm leading-relaxed first:mt-0">
        {renderInline(paraLines.join(" "), key)}
      </p>,
    );
    pushBlock("p");
  }

  return <div>{out}</div>;
}

/* ————————————————— Imágenes adjuntas ————————————————— */

export function AttachmentStrip(props: {
  items: AttachmentInfo[];
  onDelete: (item: AttachmentInfo) => void;
}) {
  if (props.items.length === 0) return null;
  return (
    <div className="mt-3">
      <div className="flex flex-wrap gap-3">
        {props.items.map((item) => (
          <figure key={item.id} className="w-40 max-w-full">
            <a href={item.url} target="_blank" rel="noreferrer" aria-label={`Abrir imagen ${item.name || "adjunta"}`}>
              <img
                src={item.url}
                alt={item.name || "Imagen adjunta"}
                className="max-h-40 w-full rounded-[3px] border object-contain"
                style={{ borderColor: "var(--border)", backgroundColor: "var(--surface)" }}
                loading="lazy"
              />
            </a>
            <figcaption className="mt-1 flex items-start justify-between gap-1">
              <span
                className="min-w-0 flex-1 truncate text-[11px]"
                style={{ color: "var(--dim)" }}
                title={item.name}
              >
                {item.name || "Imagen"}
              </span>
              <button
                onClick={() => props.onDelete(item)}
                aria-label={`Quitar la imagen ${item.name || "adjunta"}`}
                className="rounded-[3px] border px-1.5 py-0.5 text-[11px] font-semibold"
                style={{
                  borderColor: "var(--border)",
                  backgroundColor: "var(--surface)",
                  color: "var(--dim)",
                  minHeight: 24,
                }}
              >
                Quitar
              </button>
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}

/* ————————————————— Ejemplo → código del editor ————————————————— */

/** Escapa una celda para que viva dentro de una tabla Markdown. */
function mdCell(text: string): string {
  return text.replace(/\|/g, "\\|").replace(/\s*\n\s*/g, " ");
}

/**
 * Convierte los bloques de la referencia (el Ejemplo) al MISMO código
 * que usa el editor del usuario (Markdown ligero): párrafos como texto,
 * listas como listas, tablas como tablas Markdown editables, recuadros
 * «Así no / Así sí» como párrafos con etiqueta en negrita, notas como
 * citas y figuras como su título con los nodos en cadena. Así, al
 * copiar el Ejemplo a su celda, el usuario lo recibe en el formato que su
 * editor ya sabe mostrar y puede adaptarlo libremente.
 */
export function refBlocksToMarkdown(blocks: RefBlock[]): string {
  const parts: string[] = [];
  for (const block of blocks) {
    switch (block.kind) {
      case "p":
        parts.push(block.text);
        break;
      case "note":
        parts.push(`> ${block.text}`);
        break;
      case "list":
        parts.push(
          block.items
            .map((item, i) => (block.ordered ? `${i + 1}. ${item}` : `- ${item}`))
            .join("\n"),
        );
        break;
      case "table": {
        const lines: string[] = [];
        if (block.title) lines.push(`### ${block.title}`, "");
        lines.push(`| ${block.head.map(mdCell).join(" | ")} |`);
        lines.push(`| ${block.head.map(() => "---").join(" | ")} |`);
        for (const row of block.rows) {
          const cells = block.head.map((_, ci) => mdCell(row[ci] ?? ""));
          lines.push(`| ${cells.join(" | ")} |`);
        }
        parts.push(lines.join("\n"));
        break;
      }
      case "keybox":
        parts.push(`**Así no:** ${block.wrong}`, `**Así sí:** ${block.right}`);
        break;
      case "figure": {
        const lines = [`**${block.caption}**`, block.nodes.join(" → ")];
        if (block.note) lines.push(block.note);
        parts.push(lines.join("\n\n"));
        break;
      }
    }
  }
  return parts.filter((p) => p.trim() !== "").join("\n\n");
}

/** Icono de copiar (dos hojas): el botón de la barra única que copia
    a la celda del usuario lo que la columna izquierda esté mostrando
    (el Ejemplo o los Requerimientos, con su contenido y su diseño). */
export function CopyIcon(props: { size?: number }) {
  const size = props.size ?? 15;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <rect x="9" y="9" width="12" height="12" rx="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  );
}

/* ————————————————— Editor completo del usuario ————————————————— */

const TABLE_TEMPLATE =
  "| Columna 1 | Columna 2 | Columna 3 |\n| --- | --- | --- |\n|  |  |  |\n|  |  |  |";

export function RichEditor(props: {
  value: string;
  onChange: (value: string) => void;
  ariaLabel: string;
  placeholder: string;
  maxLength?: number;
  attachments: AttachmentInfo[];
  onFiles: (files: File[]) => void;
  onDeleteAttachment: (item: AttachmentInfo) => void;
  emptyHint: string;
  /** Acción de copiar de la barra única: copia a esta celda lo que la
      columna izquierda esté visualizando (Ejemplo o Requerimientos). */
  copyAction?: { ariaLabel: string; onClick: () => void; expanded: boolean };
  /** Contenido que va justo debajo de la barra (p. ej. la pregunta de
      reemplazar/agregar al copiar): no es otra barra, es el aviso de
      esa única acción. */
  belowBar?: ReactNode;
}) {
  // Modo inicial según contenido: si la celda YA trae texto guardado,
  // abre en VISTA PREVIA (ojo); si está vacía, abre en EDICIÓN (lápiz)
  // lista para escribir. El texto guardado puede llegar un instante
  // después del montaje (los borradores se siembran desde el servidor),
  // así que la decisión automática se aplica cuando el texto aparece,
  // pero SOLO hasta la primera interacción del usuario: en cuanto toca el
  // interruptor lápiz/ojo, escribe, da formato o copia, el modo es el
  // que él eligió y nada lo cambia por él durante la sesión.
  const [mode, setMode] = useState<"editar" | "vista">("editar");
  // ——— Deshacer / rehacer de la SESIÓN de edición (antes de que el
  // guardado automático fije el texto): pila propia del editor, con
  // agrupación por ráfaga de escritura (~0.9 s) para que deshacer
  // regrese a estados con sentido y no letra por letra. El historial
  // durable entre sesiones vive en el servidor (char_history).
  const [past, setPast] = useState<string[]>([]);
  const [future, setFuture] = useState<string[]>([]);
  const lastPushRef = useRef(0);
  const handleChange = (next: string) => {
    if (next !== props.value) {
      const now = Date.now();
      if (now - lastPushRef.current > 900) {
        lastPushRef.current = now;
        setPast((p) => [...p.slice(-49), props.value]);
      }
      setFuture([]);
    }
    props.onChange(next);
  };
  const doUndo = () => {
    const prev = past[past.length - 1];
    if (prev === undefined) return;
    interactedRef.current = true;
    lastPushRef.current = 0;
    setPast(past.slice(0, -1));
    setFuture((f) => [props.value, ...f].slice(0, 50));
    props.onChange(prev);
  };
  const doRedo = () => {
    const next = future[0];
    if (next === undefined) return;
    interactedRef.current = true;
    lastPushRef.current = 0;
    setFuture(future.slice(1));
    setPast((p) => [...p.slice(-49), props.value]);
    props.onChange(next);
  };
  const interactedRef = useRef(false);
  useEffect(() => {
    if (interactedRef.current) return;
    if (props.value.trim() !== "") setMode("vista");
  }, [props.value]);
  const areaRef = useRef<HTMLTextAreaElement | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const el = areaRef.current;
    if (!el || mode !== "editar") return;
    el.style.height = "auto";
    el.style.height = `${Math.max(el.scrollHeight, 120)}px`;
  }, [props.value, mode]);

  /** Inserta un fragmento en el cursor (o envuelve la selección). */
  const applyEdit = (build: (selected: string) => string, selectAllInserted = false) => {
    interactedRef.current = true;
    const el = areaRef.current;
    const value = props.value;
    if (!el) {
      handleChange(value + build(""));
      return;
    }
    const start = el.selectionStart ?? value.length;
    const end = el.selectionEnd ?? value.length;
    const selected = value.slice(start, end);
    const inserted = build(selected);
    const next = value.slice(0, start) + inserted + value.slice(end);
    handleChange(next);
    requestAnimationFrame(() => {
      const el2 = areaRef.current;
      if (!el2) return;
      el2.focus();
      const pos = selectAllInserted ? start + inserted.length : start + inserted.length;
      el2.setSelectionRange(pos, pos);
    });
  };

  const prefixLines = (prefix: string) =>
    applyEdit((selected) => {
      const base = selected || "Texto";
      return base
        .split("\n")
        .map((l) => (l.trim() ? `${prefix}${l}` : l))
        .join("\n");
    });

  const toolbarButton =
    "flex items-center justify-center rounded-[3px] px-1.5 py-1 text-xs font-semibold transition-colors";
  const toolbarStyle = {
    color: "var(--text)",
    minHeight: 32,
    minWidth: 32,
  } as const;
  const barSeparator = (
    <span
      aria-hidden="true"
      className="mx-0.5 h-5 w-px flex-none"
      style={{ backgroundColor: "var(--border)" }}
    />
  );
  const listIcon = (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <line x1="8" x2="21" y1="6" y2="6" />
      <line x1="8" x2="21" y1="12" y2="12" />
      <line x1="8" x2="21" y1="18" y2="18" />
      <line x1="3" x2="3.01" y1="6" y2="6" />
      <line x1="3" x2="3.01" y1="12" y2="12" />
      <line x1="3" x2="3.01" y1="18" y2="18" />
    </svg>
  );
  const tableIcon = (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d="M12 3v18" />
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <path d="M3 9h18" />
      <path d="M3 15h18" />
    </svg>
  );
  const imageIcon = (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
      <circle cx="9" cy="9" r="2" />
      <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
    </svg>
  );

  const handlePaste = (e: ClipboardEvent<HTMLTextAreaElement>) => {
    const files: File[] = [];
    for (const item of Array.from(e.clipboardData.items)) {
      if (item.kind === "file" && item.type.startsWith("image/")) {
        const f = item.getAsFile();
        if (f) files.push(f);
      }
    }
    if (files.length > 0) {
      e.preventDefault();
      props.onFiles(files);
    }
  };

  const handleFileInput = (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files ? Array.from(e.target.files) : [];
    if (files.length > 0) props.onFiles(files);
    e.target.value = "";
  };

  return (
    <div>
      {/* UNA SOLA BARRA de trabajo: copiar lo visualizado a la
          izquierda, formatos, imagen y modo editar/vista previa.
          Todo botón de trabajo del editor vive aquí, con iconos y
          abreviaturas (cada uno con su etiqueta accesible y su
          tooltip); fuera de la barra no queda ningún botón suelto. */}
      <div
        className="flex flex-wrap items-center gap-0.5 rounded-[3px] border p-1"
        style={{
          borderColor: "var(--border)",
          backgroundColor: "var(--surface-alt)",
        }}
        role="toolbar"
        aria-label={props.copyAction ? "Barra de trabajo del editor: copiar, formato y modo" : "Barra de trabajo del editor: formato y modo"}
      >
        {props.copyAction ? (
          <>
            <button
              type="button"
              className={toolbarButton}
              style={{ ...toolbarStyle, color: "var(--accent)" }}
              aria-label={props.copyAction.ariaLabel}
              aria-expanded={props.copyAction.expanded}
              title="Copiar lo que se ve a la izquierda"
              onClick={() => {
                interactedRef.current = true;
                props.copyAction?.onClick();
              }}
            >
              <CopyIcon size={15} />
            </button>
            {barSeparator}
          </>
        ) : null}
        <button type="button" className={toolbarButton} style={toolbarStyle} aria-label="Insertar título" title="Título" onClick={() => applyEdit((s) => `## ${s || "Título"}\n`)}>
          <span aria-hidden="true" className="text-sm font-bold" style={{ fontFamily: "var(--font-display)" }}>T</span>
        </button>
        <button type="button" className={toolbarButton} style={toolbarStyle} aria-label="Insertar subtítulo" title="Subtítulo" onClick={() => applyEdit((s) => `### ${s || "Subtítulo"}\n`)}>
          <span aria-hidden="true" className="text-[11px] font-bold" style={{ fontFamily: "var(--font-display)" }}>T</span>
        </button>
        <button type="button" className={toolbarButton} style={toolbarStyle} aria-label="Poner en negrita la selección" title="Negrita" onClick={() => applyEdit((s) => `**${s || "texto"}**`)}>
          <strong aria-hidden="true">N</strong>
        </button>
        <button type="button" className={toolbarButton} style={toolbarStyle} aria-label="Poner en cursiva la selección" title="Cursiva" onClick={() => applyEdit((s) => `*${s || "texto"}*`)}>
          <em aria-hidden="true">K</em>
        </button>
        <button type="button" className={toolbarButton} style={toolbarStyle} aria-label="Convertir en lista con viñetas" title="Lista con viñetas" onClick={() => prefixLines("- ")}>
          {listIcon}
        </button>
        <button type="button" className={toolbarButton} style={toolbarStyle} aria-label="Convertir en lista numerada" title="Lista numerada" onClick={() => applyEdit((s) => (s || "Primero\nSegundo").split("\n").map((l, idx) => (l.trim() ? `${idx + 1}. ${l}` : l)).join("\n"))}>
          <span aria-hidden="true" className="font-bold" style={{ fontFamily: "var(--font-mono)", fontSize: 11 }}>1.</span>
        </button>
        <button type="button" className={toolbarButton} style={toolbarStyle} aria-label="Insertar una tabla editable" title="Tabla" onClick={() => applyEdit(() => `\n${TABLE_TEMPLATE}\n`)}>
          {tableIcon}
        </button>
        <button type="button" className={toolbarButton} style={toolbarStyle} aria-label="Insertar imagen o diagrama" title="Imagen" onClick={() => fileRef.current?.click()}>
          {imageIcon}
        </button>
        <span className="ml-auto flex items-center gap-0.5">
          <button
            type="button"
            className={toolbarButton}
            style={{ ...toolbarStyle, opacity: mode === "editar" && past.length > 0 ? 1 : 0.45 }}
            disabled={mode !== "editar" || past.length === 0}
            aria-label="Deshacer el último cambio en este editor"
            title="Deshacer (Ctrl+Z)"
            onClick={doUndo}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
              <path d="M9 14 4 9l5-5" />
              <path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5 5.5 5.5 0 0 1-5.5 5.5H11" />
            </svg>
          </button>
          <button
            type="button"
            className={toolbarButton}
            style={{ ...toolbarStyle, opacity: mode === "editar" && future.length > 0 ? 1 : 0.45 }}
            disabled={mode !== "editar" || future.length === 0}
            aria-label="Rehacer el cambio deshecho en este editor"
            title="Rehacer (Ctrl+Mayús+Z)"
            onClick={doRedo}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
              <path d="m15 14 5-5-5-5" />
              <path d="M20 9H9.5A5.5 5.5 0 0 0 4 14.5 5.5 5.5 0 0 0 9.5 20H13" />
            </svg>
          </button>
          {barSeparator}
          <button
            type="button"
            aria-pressed={mode === "editar"}
            aria-label="Editar el texto"
            title="Editar"
            onClick={() => {
              interactedRef.current = true;
              setMode("editar");
            }}
            className={toolbarButton}
            style={{
              ...toolbarStyle,
              backgroundColor: mode === "editar" ? "var(--accent)" : "transparent",
              color: mode === "editar" ? "var(--on-fill)" : "var(--dim)",
            }}
          >
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              focusable="false"
            >
              <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
              <path d="m15 5 4 4" />
            </svg>
          </button>
          <button
            type="button"
            aria-pressed={mode === "vista"}
            aria-label="Ver la vista previa del texto"
            title="Vista previa"
            onClick={() => {
              interactedRef.current = true;
              setMode("vista");
            }}
            className={toolbarButton}
            style={{
              ...toolbarStyle,
              backgroundColor: mode === "vista" ? "var(--accent)" : "transparent",
              color: mode === "vista" ? "var(--on-fill)" : "var(--dim)",
            }}
          >
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              focusable="false"
            >
              <path d="M2.06 12.35a1 1 0 0 1 0-.7 10.75 10.75 0 0 1 19.88 0 1 1 0 0 1 0 .7 10.75 10.75 0 0 1-19.88 0" />
              <circle cx="12" cy="12" r="3" />
            </svg>
          </button>
        </span>
      </div>
      {props.belowBar}
      <input
        ref={fileRef}
        type="file"
        accept="image/png,image/jpeg,image/gif,image/webp"
        multiple
        className="hidden"
        aria-label="Elegir imágenes para adjuntar"
        onChange={handleFileInput}
      />

      {mode === "editar" ? (
        <textarea
          ref={areaRef}
          value={props.value}
          onChange={(e) => {
            interactedRef.current = true;
            handleChange(e.target.value);
          }}
          onKeyDown={(e) => {
            const mod = e.ctrlKey || e.metaKey;
            if (!mod) return;
            const k = e.key.toLowerCase();
            if (k === "z" && !e.shiftKey) {
              e.preventDefault();
              doUndo();
            } else if ((k === "z" && e.shiftKey) || k === "y") {
              e.preventDefault();
              doRedo();
            }
          }}
          onPaste={handlePaste}
          aria-label={props.ariaLabel}
          placeholder={props.placeholder}
          maxLength={props.maxLength}
          rows={5}
          className="mt-2 w-full resize-none overflow-hidden rounded-[3px] border px-3 py-2 text-sm leading-relaxed outline-none transition-colors focus:border-[var(--accent)]"
          style={{
            borderColor: "var(--border)",
            backgroundColor: "var(--mine-soft)",
            color: "var(--text)",
          }}
        />
      ) : (
        <div
          className="mt-2 rounded-[3px] border px-3 py-2"
          style={{ borderColor: "var(--border)", backgroundColor: "var(--surface)" }}
        >
          <RichView text={props.value} emptyHint={props.emptyHint} attachments={props.attachments} />
        </div>
      )}
      <AttachmentStrip items={props.attachments} onDelete={props.onDeleteAttachment} />
    </div>
  );
}
