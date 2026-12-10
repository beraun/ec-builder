// Panel de gestión de PERFILES DE ESTILO editorial (etapa 3 de la
// evolución universal, §3 del mandato): listar, crear, editar,
// duplicar, importar, exportar y restaurar perfiles, asignarlos
// por proyecto y PREVISUALIZAR su efecto antes de exportar (una
// muestra representativa generada con el perfil candidato por el
// mismo motor de PDF). Un perfil es SOLO presentación: nada de lo
// que se hace aquí toca el contenido de ningún proyecto.

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api, type ApiResponse } from "./api";
import {
  NEUTRO_CONFIG,
  applyProjectVar,
  type StyleProfileConfig,
} from "./profiles";
import { buildPdf, type PdfProductData } from "./pdf";
import { IS_CLEAN_INSTALL } from "./install-config";

type StyleProfileInfo =
  ApiResponse<typeof api, "listStyleProfiles">["profiles"][number];
type ProjectInfo = ApiResponse<typeof api, "listProjects">["projects"][number];

const inputStyle: CSSProperties = {
  borderColor: "var(--border)",
  backgroundColor: "var(--surface)",
  color: "var(--text)",
};
const inputClass =
  "w-full rounded-[3px] border px-3 py-2 text-sm outline-none transition-colors focus:border-[var(--accent)]";
const btnPrimary =
  "rounded-[3px] px-4 py-2 text-sm font-semibold transition-opacity disabled:opacity-60";
const btnGhost =
  "rounded-[3px] border px-3 py-2 text-sm font-semibold transition-opacity disabled:opacity-60";

function downloadBytes(bytes: ArrayBuffer, filename: string) {
  const blob = new Blob([bytes], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

function downloadJson(data: unknown, filename: string) {
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

const slug = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "perfil";

/** Muestra representativa FICTICIA para previsualizar un perfil:
    un producto de ejemplo con párrafo, subtítulo con lista, cita
    de dos párrafos, una tabla con un encabezado largo y un enlace.
    No es contenido de ningún proyecto: solo ejerce el motor con
    el perfil candidato. */
function sampleProduct(): PdfProductData {
  return {
    id: "1.1",
    title: "Producto de muestra para previsualizar el estilo",
    elementLabel: "Elemento 1",
    elementName: "Elemento de muestra",
    productText: "",
    productImages: [],
    chars: [
      {
        code: "1.1-a",
        title: "Párrafo, subtítulo, lista y cita de muestra",
        isKey: false,
        text: [
          "Este es un párrafo de muestra para comprobar el cuerpo del texto, su tamaño y su interlineado con el perfil elegido. La segunda frase permite ver cómo se envuelve el texto en el ancho útil de la página.",
          "",
          "**Apartado de muestra**",
          "",
          "- Primer punto de la lista de muestra, con texto suficiente para envolverse en dos renglones y comprobar la viñeta.",
          "- Segundo punto, más breve.",
          "- Tercer punto de la lista.",
          "",
          "> Primera parte de una cita de muestra: los prompts y textos citados se componen con su filete lateral y su tono atenuado.",
          ">",
          "> Segunda parte de la misma cita, separada por la línea de cita sola, que nunca se imprime.",
        ].join("\n"),
        images: [],
      },
      {
        code: "1.1-b",
        title: "Tabla y enlace de muestra",
        isKey: false,
        text: [
          "La tabla siguiente es la entrada de muestra: reúne columnas de distinta naturaleza para comprobar el reparto de anchos, el encabezado completo y su repetición al continuar.",
          "",
          "| Dato | Valor para el usuario y oportunidad de mercado | Prioridad |",
          "| --- | --- | --- |",
          "| Alcance | Texto corrido de muestra que describe el valor con varias palabras para envolver la celda | Alta |",
          "| Recursos | Otro texto de muestra, también corrido, para la segunda fila | Media |",
          "| Revisión | Cierre de la muestra con un enlace visible: [EJEMPLO](https://ejemplo.invalid/) | Baja |",
        ].join("\n"),
        images: [],
      },
    ],
  };
}

function previewPdf(config: StyleProfileConfig, profileName: string) {
  const bytes = buildPdf({
    kind: "producto",
    projectName: "Proyecto de ejemplo",
    standardCode: "MUESTRA",
    products: [sampleProduct()],
    profile: config,
  });
  downloadBytes(bytes, `muestra-${slug(profileName)}.pdf`);
}

/* ————————————————— Campo numérico con texto local ————————————————— */

function NumField(props: {
  label: string;
  value: number;
  onChange: (n: number) => void;
  step?: number;
}) {
  const [text, setText] = useState(String(props.value));
  useEffect(() => {
    setText(String(props.value));
  }, [props.value]);
  return (
    <label className="block">
      <span className="text-xs font-semibold" style={{ color: "var(--dim)" }}>
        {props.label}
      </span>
      <input
        type="number"
        inputMode="decimal"
        step={props.step ?? 0.5}
        value={text}
        aria-label={props.label}
        onChange={(e) => {
          setText(e.target.value);
          const n = parseFloat(e.target.value);
          if (Number.isFinite(n)) props.onChange(n);
        }}
        className={`${inputClass} mt-1`}
        style={inputStyle}
      />
    </label>
  );
}

function ColorField(props: {
  label: string;
  value: string;
  onChange: (hex: string) => void;
}) {
  return (
    <label className="block">
      <span className="text-xs font-semibold" style={{ color: "var(--dim)" }}>
        {props.label}
      </span>
      <span className="mt-1 flex items-center gap-2">
        <input
          type="color"
          value={/^#[0-9a-fA-F]{6}$/.test(props.value) ? props.value : "#000000"}
          aria-label={`${props.label}: selector de color`}
          onChange={(e) => props.onChange(e.target.value)}
          className="h-9 w-10 flex-none cursor-pointer rounded-[3px] border"
          style={{ borderColor: "var(--border)", backgroundColor: "var(--surface)" }}
        />
        <input
          type="text"
          value={props.value}
          aria-label={`${props.label}: valor hexadecimal`}
          onChange={(e) => props.onChange(e.target.value)}
          className={`${inputClass}`}
          style={{ ...inputStyle, fontFamily: "var(--font-mono)" }}
        />
      </span>
    </label>
  );
}

function TextField(props: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  hint?: string;
}) {
  return (
    <label className="block">
      <span className="text-xs font-semibold" style={{ color: "var(--dim)" }}>
        {props.label}
      </span>
      <input
        type="text"
        value={props.value}
        aria-label={props.label}
        onChange={(e) => props.onChange(e.target.value)}
        className={`${inputClass} mt-1`}
        style={inputStyle}
      />
      {props.hint ? (
        <span className="mt-1 block text-xs leading-relaxed" style={{ color: "var(--dim)" }}>
          {props.hint}
        </span>
      ) : null}
    </label>
  );
}

/* ————————————————— Muestra visual en vivo ————————————————— */

/** Representación esquemática de una página interior con el perfil
    en edición: firma, regla de acento, título, párrafo, tabla y pie.
    Es una guía visual rápida; la previsualización fiel es el PDF de
    muestra, generado por el motor real. */
function LiveSample(props: { config: StyleProfileConfig }) {
  const c = props.config;
  const project = "Proyecto de ejemplo";
  return (
    <div
      className="rounded-[3px] border p-4"
      style={{ borderColor: c.colors.line, backgroundColor: "#ffffff", color: c.colors.ink }}
      aria-label="Muestra visual del perfil en edición"
    >
      <div className="flex items-baseline gap-2">
        {c.showMonogram && !IS_CLEAN_INSTALL ? (
          <span
            aria-hidden="true"
            className="inline-block h-3 w-4 flex-none"
            style={{ backgroundColor: c.colors.principal }}
          />
        ) : null}
        <span className="text-[13px] font-bold" style={{ color: c.colors.principal }}>
          {applyProjectVar(c.headerName, project) || "—"}
        </span>
        {c.headerRole.trim() !== "" ? (
          <span className="text-[11px]" style={{ color: c.colors.muted }}>
            / {applyProjectVar(c.headerRole, project)}
          </span>
        ) : null}
      </div>
      <div className="mt-2" style={{ borderBottom: `2px solid ${c.colors.accent}` }} />
      <p
        className="mt-3 font-bold leading-tight"
        style={{ color: c.colors.principal, fontSize: Math.min(c.sizes.heading, 22) }}
      >
        Título de sección de muestra
      </p>
      <p
        className="mt-2 leading-relaxed"
        style={{
          fontSize: c.sizes.body,
          lineHeight: `${c.sizes.bodyLeading}px`,
          fontFamily: c.bodyFont === "cousine" ? "var(--font-mono)" : undefined,
        }}
      >
        Párrafo de muestra con el cuerpo del perfil: así se lee el texto
        corrido de un inciso, con su tamaño e interlineado, antes de
        exportar el documento.
      </p>
      <table className="mt-3 w-full border-collapse" style={{ fontSize: c.sizes.tableBody }}>
        <thead>
          <tr style={{ backgroundColor: c.colors.principal, color: "#ffffff" }}>
            <th className="px-2 py-1 text-left font-semibold">Dato</th>
            <th className="px-2 py-1 text-left font-semibold">Descripción</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td className="px-2 py-1">Muestra</td>
            <td className="px-2 py-1">Fila ordinaria de la tabla</td>
          </tr>
          <tr style={{ backgroundColor: c.colors.zebra }}>
            <td className="px-2 py-1">Cebra</td>
            <td className="px-2 py-1">Fila alterna con el tono cebra</td>
          </tr>
        </tbody>
      </table>
      <div className="mt-3 pt-2" style={{ borderTop: `1px solid ${c.colors.line}` }}>
        <span className="text-[11px]" style={{ color: c.colors.muted }}>
          {applyProjectVar(c.footerText, project)}
        </span>
      </div>
    </div>
  );
}

/* ————————————————— Editor de un perfil ————————————————— */

function ProfileEditor(props: {
  initialName: string;
  initialConfig: StyleProfileConfig;
  saving: boolean;
  error: string | null;
  onSave: (name: string, config: StyleProfileConfig) => void;
  onCancel: () => void;
}) {
  const [name, setName] = useState(props.initialName);
  const [cfg, setCfg] = useState<StyleProfileConfig>(props.initialConfig);
  const set = (patch: Partial<StyleProfileConfig>) =>
    setCfg((prev) => ({ ...prev, ...patch }));
  const setColor = (key: keyof StyleProfileConfig["colors"], v: string) =>
    setCfg((prev) => ({ ...prev, colors: { ...prev.colors, [key]: v } }));
  const setSize = (key: keyof StyleProfileConfig["sizes"], v: number) =>
    setCfg((prev) => ({ ...prev, sizes: { ...prev.sizes, [key]: v } }));
  const setMargin = (key: keyof StyleProfileConfig["margins"], v: number) =>
    setCfg((prev) => ({ ...prev, margins: { ...prev.margins, [key]: v } }));
  const setSpacing = (key: keyof StyleProfileConfig["spacing"], v: number) =>
    setCfg((prev) => ({ ...prev, spacing: { ...prev.spacing, [key]: v } }));

  const sectionTitle = (t: string) => (
    <h4
      className="mt-5 text-sm font-bold first:mt-0"
      style={{ fontFamily: "var(--font-display)", color: "var(--principal)" }}
    >
      {t}
    </h4>
  );

  return (
    <div className="mt-4 border-t pt-4" style={{ borderColor: "var(--border)" }}>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,380px)]">
        <div>
          <label className="block">
            <span className="text-xs font-semibold" style={{ color: "var(--dim)" }}>
              Nombre del perfil *
            </span>
            <input
              type="text"
              value={name}
              aria-label="Nombre del perfil"
              onChange={(e) => setName(e.target.value)}
              className={`${inputClass} mt-1`}
              style={inputStyle}
            />
          </label>

          {sectionTitle("Textos de identidad")}
          <div className="mt-2 grid gap-3 sm:grid-cols-2">
            <TextField label="Firma del encabezado (nombre)" value={cfg.headerName} onChange={(v) => set({ headerName: v })} />
            <TextField label="Firma del encabezado (rol)" value={cfg.headerRole} onChange={(v) => set({ headerRole: v })} />
            <TextField label="Portada, línea 1" value={cfg.coverLine1} onChange={(v) => set({ coverLine1: v })} />
            <TextField label="Portada, línea 2" value={cfg.coverLine2} onChange={(v) => set({ coverLine2: v })} />
            <div className="sm:col-span-2">
              <TextField
                label="Pie de página"
                value={cfg.footerText}
                onChange={(v) => set({ footerText: v })}
                hint="Usa {proyecto} donde deba ir el nombre del proyecto al exportar."
              />
            </div>
            {IS_CLEAN_INSTALL ? (
              <p className="text-sm sm:col-span-2" style={{ color: "var(--dim)" }}>
                Esta instalación no incluye una marca o monograma: tus documentos
                se firman con los textos de nombre y rol de tu perfil.
              </p>
            ) : (
              <label className="flex items-center gap-2 text-sm font-medium sm:col-span-2">
                <input
                  type="checkbox"
                  checked={cfg.showMonogram}
                  onChange={(e) => set({ showMonogram: e.target.checked })}
                  aria-label="Mostrar el monograma o marca en portada y encabezado"
                />
                Mostrar el monograma/marca en portada y encabezado
              </label>
            )}
          </div>

          {sectionTitle("Colores")}
          <div className="mt-2 grid gap-3 sm:grid-cols-2">
            <ColorField label="Acento" value={cfg.colors.accent} onChange={(v) => setColor("accent", v)} />
            <ColorField label="Principal (titulares y tablas)" value={cfg.colors.principal} onChange={(v) => setColor("principal", v)} />
            <ColorField label="Tinta del texto" value={cfg.colors.ink} onChange={(v) => setColor("ink", v)} />
            <ColorField label="Atenuado (citas y pies)" value={cfg.colors.muted} onChange={(v) => setColor("muted", v)} />
            <ColorField label="Reglas y bordes" value={cfg.colors.line} onChange={(v) => setColor("line", v)} />
            <ColorField label="Superficie (motivo de portada)" value={cfg.colors.surface} onChange={(v) => setColor("surface", v)} />
            <ColorField label="Cebra de tablas" value={cfg.colors.zebra} onChange={(v) => setColor("zebra", v)} />
          </div>

          {sectionTitle("Tipografía y tamaños base (pt)")}
          <div className="mt-2 grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="text-xs font-semibold" style={{ color: "var(--dim)" }}>
                Fuente del cuerpo
              </span>
              <select
                value={cfg.bodyFont}
                aria-label="Fuente del cuerpo del documento"
                onChange={(e) => set({ bodyFont: e.target.value as "inter" | "cousine" })}
                className={`${inputClass} mt-1`}
                style={inputStyle}
              >
                <option value="inter">Inter (sans)</option>
                <option value="cousine">Cousine (mono)</option>
              </select>
            </label>
            <NumField label="Cuerpo: tamaño" value={cfg.sizes.body} onChange={(v) => setSize("body", v)} step={0.1} />
            <NumField label="Cuerpo: interlineado" value={cfg.sizes.bodyLeading} onChange={(v) => setSize("bodyLeading", v)} step={0.1} />
            <NumField label="Título de sección" value={cfg.sizes.heading} onChange={(v) => setSize("heading", v)} />
            <NumField label="Título: interlineado" value={cfg.sizes.headingLeading} onChange={(v) => setSize("headingLeading", v)} step={0.1} />
            <NumField label="Cita: tamaño" value={cfg.sizes.quote} onChange={(v) => setSize("quote", v)} step={0.1} />
            <NumField label="Cita: interlineado" value={cfg.sizes.quoteLeading} onChange={(v) => setSize("quoteLeading", v)} step={0.1} />
            <NumField label="Tabla: cuerpo" value={cfg.sizes.tableBody} onChange={(v) => setSize("tableBody", v)} step={0.1} />
            <NumField label="Tabla: interlineado" value={cfg.sizes.tableLeading} onChange={(v) => setSize("tableLeading", v)} step={0.1} />
            <NumField label="Tabla: encabezado" value={cfg.sizes.tableHead} onChange={(v) => setSize("tableHead", v)} step={0.1} />
            <NumField label="Subtítulo nivel 1 (#)" value={cfg.sizes.sub1} onChange={(v) => setSize("sub1", v)} step={0.5} />
            <NumField label="Subtítulo nivel 2 (##)" value={cfg.sizes.sub2} onChange={(v) => setSize("sub2", v)} step={0.5} />
            <NumField label="Subtítulo nivel 3 (###)" value={cfg.sizes.sub3} onChange={(v) => setSize("sub3", v)} step={0.5} />
          </div>

          {sectionTitle("Márgenes de página (pt, hoja carta)")}
          <div className="mt-2 grid gap-3 sm:grid-cols-2">
            <NumField label="Izquierdo" value={cfg.margins.left} onChange={(v) => setMargin("left", v)} step={0.05} />
            <NumField label="Derecho" value={cfg.margins.right} onChange={(v) => setMargin("right", v)} step={0.05} />
            <NumField label="Superior (inicio del contenido)" value={cfg.margins.top} onChange={(v) => setMargin("top", v)} />
            <NumField label="Inferior (el pie vive dentro)" value={cfg.margins.bottom} onChange={(v) => setMargin("bottom", v)} />
          </div>

          {sectionTitle("Espaciados entre bloques (pt)")}
          <div className="mt-2 grid gap-3 sm:grid-cols-2">
            <NumField label="Tras párrafo" value={cfg.spacing.paragraphAfter} onChange={(v) => setSpacing("paragraphAfter", v)} />
            <NumField label="Subtítulo: antes" value={cfg.spacing.subtitleBefore} onChange={(v) => setSpacing("subtitleBefore", v)} />
            <NumField label="Subtítulo: después" value={cfg.spacing.subtitleAfter} onChange={(v) => setSpacing("subtitleAfter", v)} />
            <NumField label="Tabla: antes" value={cfg.spacing.tableBefore} onChange={(v) => setSpacing("tableBefore", v)} />
            <NumField label="Tabla: después" value={cfg.spacing.tableAfter} onChange={(v) => setSpacing("tableAfter", v)} />
            <NumField label="Figura: antes" value={cfg.spacing.figureBefore} onChange={(v) => setSpacing("figureBefore", v)} />
            <NumField label="Figura: después" value={cfg.spacing.figureAfter} onChange={(v) => setSpacing("figureAfter", v)} />
            <NumField label="Tras lista o cita" value={cfg.spacing.listAfter} onChange={(v) => setSpacing("listAfter", v)} />
          </div>
        </div>

        <div>
          <p className="text-xs font-semibold" style={{ color: "var(--dim)" }}>
            Muestra en vivo
          </p>
          <div className="mt-1">
            <LiveSample config={cfg} />
          </div>
          <button
            type="button"
            onClick={() => previewPdf(cfg, name || "perfil")}
            className={`${btnGhost} mt-3 w-full`}
            style={{ borderColor: "var(--border)", backgroundColor: "var(--surface)", color: "var(--accent)", minHeight: 40 }}
          >
            Vista previa: generar el PDF de muestra con estos valores
          </button>
          <p className="mt-2 text-xs leading-relaxed" style={{ color: "var(--dim)" }}>
            La muestra es un documento ficticio de dos incisos (párrafo,
            lista, cita, tabla y enlace) generado por el motor real con
            el perfil tal como está en el formulario, antes de guardarlo
            o de exportar ningún expediente.
          </p>
        </div>
      </div>

      {props.error ? (
        <p className="mt-4 text-sm font-semibold" style={{ color: "var(--principal)" }} role="alert">
          {props.error}
        </p>
      ) : null}
      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          disabled={props.saving}
          onClick={() => props.onSave(name.trim(), cfg)}
          className={btnPrimary}
          style={{ backgroundColor: "var(--accent)", color: "var(--on-fill)", minHeight: 40 }}
        >
          {props.saving ? "Guardando…" : "Guardar perfil"}
        </button>
        <button
          type="button"
          onClick={props.onCancel}
          className={btnGhost}
          style={{ borderColor: "var(--border)", backgroundColor: "var(--surface)", color: "var(--text)", minHeight: 40 }}
        >
          Cancelar
        </button>
      </div>
    </div>
  );
}

/* ————————————————— Panel completo ————————————————— */

export function ProfilesPanel(props: {
  profiles: StyleProfileInfo[];
  projects: ProjectInfo[];
  isPending: boolean;
  isError: boolean;
  onRetry: () => void;
  onBack: () => void;
}) {
  const queryClient = useQueryClient();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [panelError, setPanelError] = useState<string | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [assignSel, setAssignSel] = useState<Record<string, string>>({});
  const [assignedNote, setAssignedNote] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: ["ec1836-profiles"] });
    void queryClient.invalidateQueries({ queryKey: ["ec1836-projects"] });
  };

  const createMutation = useMutation({
    mutationFn: async (args: { name: string; config: StyleProfileConfig }) =>
      await api.createStyleProfile(args),
    onSuccess: (created) => {
      setCreating(false);
      setEditingId(created.id);
      setPanelError(null);
      invalidate();
    },
    onError: () => setPanelError("No se pudo guardar el perfil. Revisa los valores (colores en #RRGGBB y rangos de tamaños, márgenes y espaciados)."),
  });

  const updateMutation = useMutation({
    mutationFn: async (args: { id: string; name: string; config: StyleProfileConfig }) =>
      await api.updateStyleProfile(args),
    onSuccess: () => {
      setEditingId(null);
      setPanelError(null);
      invalidate();
    },
    onError: () => setPanelError("No se pudo guardar el perfil. Revisa los valores (colores en #RRGGBB y rangos de tamaños, márgenes y espaciados)."),
  });

  const duplicateMutation = useMutation({
    mutationFn: async (id: string) => await api.duplicateStyleProfile({ id }),
    onSuccess: () => {
      setPanelError(null);
      invalidate();
    },
    onError: () => setPanelError("No se pudo duplicar el perfil."),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => await api.deleteStyleProfile({ id }),
    onSuccess: () => {
      setConfirmId(null);
      setPanelError(null);
      invalidate();
    },
    onError: (e) =>
      setPanelError(e instanceof Error ? e.message : "No se pudo borrar el perfil."),
  });

  const restoreMutation = useMutation({
    mutationFn: async (id: string) => await api.restoreStyleProfile({ id }),
    onSuccess: () => {
      setConfirmId(null);
      setPanelError(null);
      invalidate();
    },
    onError: (e) =>
      setPanelError(e instanceof Error ? e.message : "No se pudo restaurar el perfil."),
  });

  const assignMutation = useMutation({
    mutationFn: async (args: { projectId: string; profileId: string }) =>
      await api.setProjectProfile(args),
    onSuccess: (_d, vars) => {
      const proj = props.projects.find((p) => p.id === vars.projectId);
      const prof = props.profiles.find((p) => p.id === vars.profileId);
      setAssignedNote(
        `«${prof?.name ?? "Perfil"}» asignado a «${proj?.name ?? "el proyecto"}». Su contenido no cambió: solo su presentación al exportar.`,
      );
      setPanelError(null);
      invalidate();
    },
    onError: () => setPanelError("No se pudo asignar el perfil al proyecto."),
  });

  const handleImportFile = async (file: File) => {
    try {
      const text = await file.text();
      const parsed: unknown = JSON.parse(text);
      const obj = (parsed ?? {}) as { name?: unknown; config?: unknown };
      const name =
        typeof obj.name === "string" && obj.name.trim() !== ""
          ? obj.name.trim()
          : "Perfil importado";
      const config = (obj.config ?? obj) as StyleProfileConfig;
      createMutation.mutate({ name, config });
    } catch {
      setPanelError("Ese archivo no es un perfil válido (se espera el JSON exportado desde aquí).");
    }
  };

  const exportProfile = (p: StyleProfileInfo) => {
    downloadJson(
      { tipo: "perfil-de-estilo-constructor", version: 1, name: p.name, config: p.config },
      `perfil-${slug(p.name)}.json`,
    );
  };

  return (
    <div className="pt-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p
            className="text-xs font-bold uppercase"
            style={{ fontFamily: "var(--font-mono)", color: "var(--accent)", letterSpacing: "0.08em" }}
          >
            Presentación de los documentos
          </p>
          <h2
            className="mt-1 text-2xl font-bold leading-tight"
            style={{ fontFamily: "var(--font-display)", color: "var(--principal)" }}
          >
            Perfiles de estilo editorial
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed" style={{ color: "var(--dim)" }}>
            Un perfil reúne la identidad de presentación de los documentos
            (firma, portada, pie, colores, tipografía, tamaños, márgenes y
            espaciados) como configuración. Cada proyecto usa el suyo y
            cambiarlo nunca toca su contenido. El motor y sus reglas de
            calidad editorial son los mismos con cualquier perfil.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setCreating((v) => !v);
              setEditingId(null);
            }}
            aria-expanded={creating}
            className={btnPrimary}
            style={{ backgroundColor: "var(--accent)", color: "var(--on-fill)", minHeight: 40 }}
          >
            {creating ? "Cerrar" : "＋ Nuevo perfil"}
          </button>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className={btnGhost}
            style={{ borderColor: "var(--border)", backgroundColor: "var(--surface)", color: "var(--text)", minHeight: 40 }}
          >
            Importar perfil…
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            aria-label="Importar un perfil de estilo desde un archivo JSON"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void handleImportFile(f);
              e.target.value = "";
            }}
          />
          <button
            type="button"
            onClick={props.onBack}
            className={btnGhost}
            style={{ borderColor: "var(--border)", backgroundColor: "var(--surface)", color: "var(--text)", minHeight: 40 }}
          >
            Volver a proyectos
          </button>
        </div>
      </div>

      {panelError ? (
        <p className="mt-4 text-sm font-semibold" style={{ color: "var(--principal)" }} role="alert">
          {panelError}
        </p>
      ) : null}
      {assignedNote ? (
        <p className="mt-4 text-sm" style={{ color: "var(--dim)" }} role="status">
          {assignedNote}
        </p>
      ) : null}

      {creating ? (
        <section
          aria-label="Crear un perfil de estilo nuevo"
          className="mt-5 rounded-[3px] p-4"
          style={{ backgroundColor: "var(--surface-alt)" }}
        >
          <p className="text-sm font-semibold" style={{ color: "var(--principal)" }}>
            Perfil nuevo — nace de los valores del perfil neutro; ajústalo a tu identidad.
          </p>
          <ProfileEditor
            initialName="Mi perfil"
            initialConfig={structuredClone(NEUTRO_CONFIG)}
            saving={createMutation.isPending}
            error={null}
            onSave={(name, config) => {
              if (!name) {
                setPanelError("Ponle un nombre al perfil para guardarlo.");
                return;
              }
              createMutation.mutate({ name, config });
            }}
            onCancel={() => setCreating(false)}
          />
        </section>
      ) : null}

      {props.isPending ? (
        <p className="py-10 text-center text-sm" style={{ color: "var(--dim)" }}>
          Cargando los perfiles…
        </p>
      ) : props.isError ? (
        <div className="py-10 text-center">
          <p className="text-sm font-semibold" style={{ color: "var(--principal)" }}>
            No se pudieron cargar los perfiles de estilo.
          </p>
          <button
            onClick={props.onRetry}
            className={`${btnGhost} mt-3`}
            style={{ borderColor: "var(--border)", backgroundColor: "var(--surface)", minHeight: 40 }}
          >
            Reintentar
          </button>
        </div>
      ) : (
        <div className="mt-5 grid gap-4">
          {props.profiles.map((p) => {
            const usedBy = props.projects.filter((pr) => pr.profileId === p.id);
            const editing = editingId === p.id;
            return (
              <article
                key={p.id}
                className="rounded-[3px] border p-4"
                style={{ borderColor: "var(--border)", backgroundColor: "var(--surface)" }}
                aria-label={`Perfil de estilo ${p.name}`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="flex flex-wrap items-center gap-2">
                      <span
                        className="text-base font-bold"
                        style={{ fontFamily: "var(--font-display)", color: "var(--principal)" }}
                      >
                        {p.name}
                      </span>
                      <span
                        className="rounded-[3px] px-2 py-0.5 text-[11px] font-bold"
                        style={{
                          fontFamily: "var(--font-mono)",
                          backgroundColor: p.builtin ? "var(--accent)" : "var(--surface-alt)",
                          color: p.builtin ? "var(--on-fill)" : "var(--principal)",
                          border: p.builtin ? undefined : "1px solid var(--border)",
                        }}
                      >
                        {p.builtin ? "INTEGRADO" : "PERSONALIZADO"}
                      </span>
                      {p.id === "neutro" ? (
                        <span className="text-xs" style={{ color: "var(--dim)" }}>
                          Predeterminado de los proyectos nuevos
                        </span>
                      ) : null}
                    </p>
                    <p className="mt-1 flex flex-wrap items-center gap-1.5" aria-hidden="true">
                      {(["accent", "principal", "ink", "surface"] as const).map((k) => (
                        <span
                          key={k}
                          className="inline-block h-4 w-4 rounded-[3px] border"
                          style={{ backgroundColor: p.config.colors[k], borderColor: "var(--border)" }}
                        />
                      ))}
                      <span className="ml-1 text-xs" style={{ color: "var(--dim)", fontFamily: "var(--font-mono)" }}>
                        {p.config.colors.accent}
                      </span>
                    </p>
                    <p className="mt-1 text-sm" style={{ color: "var(--dim)" }}>
                      {p.config.headerName
                        ? <>Firma: {p.config.headerName}{p.config.headerRole ? ` / ${p.config.headerRole}` : ""} · </>
                        : null}
                      En uso en {usedBy.length}{" "}
                      {usedBy.length === 1 ? "proyecto" : "proyectos"}
                      {usedBy.length > 0 ? `: ${usedBy.map((u) => u.name).join(", ")}` : ""}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => previewPdf(p.config, p.name)}
                      className={btnGhost}
                      style={{ borderColor: "var(--border)", backgroundColor: "var(--surface)", color: "var(--accent)", minHeight: 40 }}
                    >
                      Vista previa (PDF)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(editing ? null : p.id);
                        setCreating(false);
                      }}
                      aria-expanded={editing}
                      className={btnGhost}
                      style={{ borderColor: "var(--border)", backgroundColor: "var(--surface)", color: "var(--text)", minHeight: 40 }}
                    >
                      {editing ? "Cerrar editor" : "Editar"}
                    </button>
                    <button
                      type="button"
                      onClick={() => duplicateMutation.mutate(p.id)}
                      disabled={duplicateMutation.isPending}
                      className={btnGhost}
                      style={{ borderColor: "var(--border)", backgroundColor: "var(--surface)", color: "var(--text)", minHeight: 40 }}
                    >
                      Duplicar
                    </button>
                    <button
                      type="button"
                      onClick={() => exportProfile(p)}
                      className={btnGhost}
                      style={{ borderColor: "var(--border)", backgroundColor: "var(--surface)", color: "var(--text)", minHeight: 40 }}
                    >
                      Exportar
                    </button>
                    {p.builtin ? (
                      <button
                        type="button"
                        onClick={() => setConfirmId(confirmId === `restore:${p.id}` ? null : `restore:${p.id}`)}
                        className={btnGhost}
                        style={{ borderColor: "var(--border)", backgroundColor: "var(--surface)", color: "var(--text)", minHeight: 40 }}
                      >
                        Restaurar valores
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmId(confirmId === `delete:${p.id}` ? null : `delete:${p.id}`)}
                        className={btnGhost}
                        style={{ borderColor: "var(--border)", backgroundColor: "var(--surface)", color: "var(--text)", minHeight: 40 }}
                      >
                        Borrar
                      </button>
                    )}
                  </div>
                </div>

                {confirmId === `restore:${p.id}` ? (
                  <div className="mt-3 rounded-[3px] border border-dashed p-3" style={{ borderColor: "var(--border)", backgroundColor: "var(--surface-alt)" }} role="alert">
                    <p className="text-sm leading-relaxed">
                      Restaurar «{p.name}» a sus valores predeterminados deshace
                      cualquier edición hecha en este perfil integrado. Los
                      proyectos que lo usan exportarán con los valores
                      originales; su contenido no cambia.
                    </p>
                    <div className="mt-2 flex gap-2">
                      <button
                        type="button"
                        onClick={() => restoreMutation.mutate(p.id)}
                        disabled={restoreMutation.isPending}
                        className={btnPrimary}
                        style={{ backgroundColor: "var(--accent)", color: "var(--on-fill)", minHeight: 40 }}
                      >
                        Sí, restaurar
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmId(null)}
                        className={btnGhost}
                        style={{ borderColor: "var(--border)", backgroundColor: "var(--surface)", minHeight: 40 }}
                      >
                        Cancelar
                      </button>
                    </div>
                  </div>
                ) : null}
                {confirmId === `delete:${p.id}` ? (
                  <div className="mt-3 rounded-[3px] border border-dashed p-3" style={{ borderColor: "var(--border)", backgroundColor: "var(--surface-alt)" }} role="alert">
                    <p className="text-sm leading-relaxed">
                      Borrar «{p.name}»{usedBy.length > 0 ? ` moverá al perfil neutro los ${usedBy.length} proyectos que lo usan` : ""}. El contenido de los proyectos no se toca.
                    </p>
                    <div className="mt-2 flex gap-2">
                      <button
                        type="button"
                        onClick={() => deleteMutation.mutate(p.id)}
                        disabled={deleteMutation.isPending}
                        className={btnPrimary}
                        style={{ backgroundColor: "var(--accent)", color: "var(--on-fill)", minHeight: 40 }}
                      >
                        Sí, borrar
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmId(null)}
                        className={btnGhost}
                        style={{ borderColor: "var(--border)", backgroundColor: "var(--surface)", minHeight: 40 }}
                      >
                        Cancelar
                      </button>
                    </div>
                  </div>
                ) : null}

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <label className="text-sm font-semibold" htmlFor={`assign-${p.id}`}>
                    Asignar a un proyecto:
                  </label>
                  <select
                    id={`assign-${p.id}`}
                    value={assignSel[p.id] ?? ""}
                    onChange={(e) =>
                      setAssignSel((prev) => ({ ...prev, [p.id]: e.target.value }))
                    }
                    className="rounded-[3px] border px-3 py-2 text-sm"
                    style={{ ...inputStyle, minHeight: 40 }}
                    aria-label={`Proyecto al que asignar el perfil ${p.name}`}
                  >
                    <option value="">Elige un proyecto…</option>
                    {props.projects.map((pr) => (
                      <option key={pr.id} value={pr.id}>
                        {pr.name}
                        {pr.profileId === p.id ? " (ya lo usa)" : ""}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    disabled={!assignSel[p.id] || assignMutation.isPending}
                    onClick={() =>
                      assignMutation.mutate({
                        projectId: assignSel[p.id] ?? "",
                        profileId: p.id,
                      })
                    }
                    className={btnGhost}
                    style={{ borderColor: "var(--border)", backgroundColor: "var(--surface)", color: "var(--accent)", minHeight: 40 }}
                  >
                    Asignar
                  </button>
                </div>

                {editing ? (
                  <ProfileEditor
                    key={`${p.id}:${p.updatedAt}`}
                    initialName={p.name}
                    initialConfig={structuredClone(p.config) as StyleProfileConfig}
                    saving={updateMutation.isPending}
                    error={null}
                    onSave={(name, config) => {
                      if (!name) {
                        setPanelError("El perfil necesita un nombre.");
                        return;
                      }
                      updateMutation.mutate({ id: p.id, name, config });
                    }}
                    onCancel={() => setEditingId(null)}
                  />
                ) : null}
              </article>
            );
          })}
        </div>
      )}

      <p className="mt-6 text-xs leading-relaxed" style={{ color: "var(--dim)" }}>
        El perfil integrado se puede editar y duplicar; restaurar lo
        devuelve a sus valores predeterminados. El «Neutro
        profesional» no contiene ningún nombre de persona ni
        consultoría y es con el que nace cada proyecto nuevo.
      </p>
    </div>
  );
}
