import { Fragment, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { SafeAreaTopScrim, fileToBase64, setFailureNoticeText } from "./platform";
import { FIELDS } from "./fields-static";
import { api, type ApiResponse } from "./api";
import { logout } from "./auth";
import { LOGIN_REQUERIDO } from "./config";
import {
STANDARDS,
getStandard,
isTemplateLoaded,
charKey,
elementOfProduct,
getElementDef,
type ProductDef,
type GuideItemDef,
type GlossaryTermDef,
type PerformanceInfoDef,
type StandardDef,
} from "./catalog";
import { EXAMPLE_REF, type RefBlock } from "./example-ref";
import { IS_CLEAN_INSTALL, SHOW_REFERENCE_EXAMPLE } from "./install-config";
import {
RichEditor,
RichView,
RefBlocksView,
refBlocksToMarkdown,
type AttachmentInfo,
} from "./rich";
import {
REQ_ORIGIN_LABEL,
reqOriginNote,
requirementsToMarkdown,
type CharRequirement,
} from "./requirements";
import {
SlantBadge,
ElementIcon,
IconoEvolucion,
} from "./branding";
import {
buildPdf,
loadPdfImage,
type PdfCharData,
type PdfImage,
type PdfProductData,
} from "./pdf";
import {
NEUTRO_CONFIG,
type StyleProfileConfig,
} from "./profiles";
import { ProfilesPanel } from "./ProfilesPanel";

setFailureNoticeText(
  () => "Algo falló al guardar. Revisa tu conexión e inténtalo de nuevo.",
);



type ProjectInfo = ApiResponse<typeof api, "listProjects">["projects"][number];
type StyleProfileInfo =
  ApiResponse<typeof api, "listStyleProfiles">["profiles"][number];
type Status = "pendiente" | "en_proceso" | "cumple" | "no_aplica";
type ThemeId = "azul" | "morado";

const THEMES: { id: ThemeId; short: string; label: string }[] = [
  { id: "azul", short: "Azul", label: "Tema azul con blanco" },
  { id: "morado", short: "Morado", label: "Tema morado con negro" },
];

function initialTheme(): ThemeId {
  try {
    const v = window.localStorage.getItem("ec1836-theme");
    if (v === "azul" || v === "morado") return v;
  } catch {
    // Sin almacenamiento local disponible: se usa el tema predeterminado.
  }
  return "azul";
}

interface CharDraft {
  status: Status;
  myText: string;
  note: string;
}

/** Advertencia de integridad pendiente de decisión (etapa 4):
    el guardado de un inciso quedó en pausa hasta que el usuario acepta
    (se guarda) o cancela (el borrador vuelve a lo último guardado). */
interface PendingGuard {
  kind: "duplicado" | "destructivo";
  key: string;
  prodId: string;
  draft: CharDraft;
  matches?: { charKey: string; productId: string; kind: string; similarity: number }[];
  ackKey?: string;
}

/** Huella corta y barata de un texto, para recordar qué duplicados
    ya aceptó el usuario en esta sesión (no se le vuelve a preguntar por
    el mismo texto en el mismo inciso). */
function hashText(text: string): string {
  let h = 5381;
  const norm = text.replace(/\s+/g, " ").trim().toLowerCase();
  for (let i = 0; i < norm.length; i += 1) {
    h = ((h * 33) ^ norm.charCodeAt(i)) >>> 0;
  }
  return `${norm.length}-${h.toString(36)}`;
}

/** Palomitas de la lista de verificación de requerimientos de una
    característica, por proyecto: `touched` = el usuario ya palomeó o
    desmarcó al menos un renglón de ESA característica en el sistema
    de checklists (hay fila guardada, aunque hoy esté desmarcada);
    `checked` = índices de renglón actualmente palomeados. */
interface CharChecks {
  touched: boolean;
  checked: number[];
}

/** EL ESTADO DERIVADO de una característica de producto. Sustituye
    al selector manual: el estado deja de declararse y pasa a ser
    consecuencia del trabajo —
    · sin texto y sin palomitas → «Pendiente»;
    · con texto o con palomitas parciales → «En proceso»;
    · con texto y TODAS las palomitas → «Cumple» (cuenta en el
      avance, como hoy).
    REGLA DE HERENCIA: mientras la característica no tenga ninguna
    palomita tocada (`touched` falso), manda el estado guardado tal
    cual — los estados que el usuario marcó a mano antes de que
    existieran las listas activables se respetan y el avance no
    baja al estrenar el sistema —; en cuanto palomea o desmarca un
    renglón de esa característica, la derivación toma el mando en
    ella. «No aplica» no se deriva de ninguna lista: es el único
    control manual que sobrevive y, mientras está puesto, la
    característica queda fuera de la derivación. La característica
    de FORMA no tiene editor: para ella «Cumple» = todas las
    palomitas, sin exigir texto. Sin lista de requerimientos
    (requiredCount 0) no hay derivación posible: manda lo guardado. */
function deriveCharStatus(args: {
  stored: Status;
  myText: string;
  requiredCount: number;
  checks: CharChecks | undefined;
  isForm: boolean;
}): Status {
  if (args.stored === "no_aplica") return "no_aplica";
  const checks = args.checks;
  if (!checks || !checks.touched || args.requiredCount === 0) {
    return args.stored;
  }
  const checkedCount = checks.checked.filter(
    (i) => i >= 0 && i < args.requiredCount,
  ).length;
  const all = checkedCount >= args.requiredCount;
  if (args.isForm) {
    if (all) return "cumple";
    return checkedCount > 0 ? "en_proceso" : "pendiente";
  }
  const hasText = args.myText.trim() !== "";
  if (hasText && all) return "cumple";
  if (hasText || checkedCount > 0) return "en_proceso";
  return "pendiente";
}

interface GuideDraft {
  status: Status;
  /** Notas personales de estudio. */
  note: string;
  /** Cómo lo cumple / cómo lo demuestra en su proyecto. */
  how: string;
  /** Material de apoyo propio: enlaces o referencias. */
  support: string;
}


/** Vista de la columna izquierda de cada característica: lo que el
    estándar requiere («req») o el contenido del ejemplo («ejemplo»).
    La última vista elegida se recuerda durante la sesión
    (sessionStorage) y es la vista inicial de las demás
    características: cambiar una cambia el punto de partida de todas. */
type LeftView = "req" | "ejemplo";

function storedLeftView(): LeftView {
  try {
    return window.sessionStorage.getItem("ec1836-left-view") === "ejemplo"
      ? "ejemplo"
      : "req";
  } catch {
    return "req";
  }
}

function rememberLeftView(view: LeftView) {
  try {
    window.sessionStorage.setItem("ec1836-left-view", view);
  } catch {
    // Sin almacenamiento de sesión: la vista vive en el estado local.
  }
}

const STATUS_OPTIONS: { value: Status; label: string }[] = [
  { value: "pendiente", label: "Pendiente" },
  { value: "en_proceso", label: "En proceso" },
  { value: "cumple", label: "Cumple" },
  { value: "no_aplica", label: "No aplica" },
];

const STATUS_LABEL: Record<Status, string> = {
  pendiente: "Pendiente",
  en_proceso: "En proceso",
  cumple: "Cumple",
  no_aplica: "No aplica",
};

/** Vocabulario de estados SOLO para desempeños: en un desempeño no
    se crea ningún documento, así que sus etiquetas hablan de
    práctica y revisión, no de cumplimiento documental. Son SOLO
    etiquetas de presentación: los valores guardados no cambian
    («en_proceso» se muestra «En práctica» y «cumple» se muestra
    «Revisado», que es el valor que sigue contando como punto
    verificado en el total del estándar). Las características de
    producto conservan Pendiente / En proceso / Cumple / No aplica. */
const PERFORMANCE_STATUS_OPTIONS: { value: Status; label: string }[] = [
  { value: "pendiente", label: "Pendiente" },
  { value: "en_proceso", label: "En práctica" },
  { value: "cumple", label: "Revisado" },
  { value: "no_aplica", label: "No aplica" },
];

function isVerified(status: Status): boolean {
  return status === "cumple" || status === "no_aplica";
}

/** Intensidad dentro de la gama del tema; el estado siempre lleva etiqueta. */
function statusColor(status: Status): string {
  switch (status) {
    case "cumple":
      return "var(--principal)";
    case "en_proceso":
      return "var(--accent)";
    case "no_aplica":
      return "var(--na)";
    default:
      return "var(--dim)";
  }
}

/** Etiqueta Cousine (identificadores y rótulos). */
function Eyebrow(props: { children: ReactNode; color?: string }) {
  return (
    <p
      style={{
        fontFamily: "var(--font-mono)",
        fontWeight: 700,
        fontSize: 11,
        letterSpacing: "0.05em",
        textTransform: "uppercase",
        color: props.color ?? "var(--accent)",
      }}
    >
      {props.children}
    </p>
  );
}

/** Textarea que crece con el contenido. */
function AutoTextarea(props: {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  ariaLabel: string;
  placeholder?: string;
  maxLength?: number;
  minRows?: number;
  tone?: "mine" | "plain";
}) {
  const ref = useRef<HTMLTextAreaElement | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  }, [props.value]);
  return (
    <textarea
      ref={ref}
      id={props.id}
      value={props.value}
      onChange={(e) => props.onChange(e.target.value)}
      aria-label={props.ariaLabel}
      placeholder={props.placeholder}
      maxLength={props.maxLength}
      rows={props.minRows ?? 2}
      className="w-full resize-none overflow-hidden rounded-[3px] border px-3 py-2 text-sm leading-relaxed outline-none transition-colors focus:border-[var(--accent)]"
      style={{
        borderColor: "var(--border)",
        backgroundColor:
          props.tone === "mine" ? "var(--mine-soft)" : "var(--surface)",
        color: "var(--text)",
      }}
    />
  );
}

function ProgressBar(props: {
  done: number;
  total: number;
  height?: number;
  /** Meta en porcentaje (p. ej. 94): dibuja una marca visible en ese
      punto de la barra. */
  goalPct?: number;
}) {
  const pct = props.total > 0 ? Math.round((props.done / props.total) * 100) : 0;
  const height = props.height ?? 8;
  return (
    <div className="relative w-full" style={{ height }}>
      <div
        className="h-full w-full overflow-hidden rounded-full"
        style={{ backgroundColor: "var(--surface-alt)" }}
        role="progressbar"
        aria-valuenow={props.done}
        aria-valuemin={0}
        aria-valuemax={props.total}
        aria-label={`Avance: ${props.done} de ${props.total} criterios verificados`}
      >
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${pct}%`, backgroundColor: "var(--ok)" }}
        />
      </div>
      {props.goalPct ? (
        <span
          aria-hidden="true"
          title={`Meta: ${props.goalPct}%`}
          className="absolute top-1/2 w-[3px] -translate-y-1/2 rounded-full"
          style={{
            left: `calc(${props.goalPct}% - 1px)`,
            height: height + 8,
            backgroundColor: "var(--principal)",
          }}
        />
      ) : null}
    </div>
  );
}

/** Puntos que pide la meta de un estándar con meta definida
    (el EC1836: 94% de los puntos, meta del programa). */
function goalPoints(total: number, goalPct: number): number {
  return Math.ceil((goalPct / 100) * total);
}

/** Icono de archivo con flecha de descarga: «PDF del proyecto». */
function PdfFileIcon(props: { size?: number }) {
  const size = props.size ?? 18;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
      <path d="M14 2v4a2 2 0 0 0 2 2h4" />
      <path d="M12 18v-7" />
      <path d="m9 14 3 3 3-3" />
    </svg>
  );
}

/** Icono de carpeta: «Proyectos». */
function FolderIcon(props: { size?: number }) {
  const size = props.size ?? 18;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" />
    </svg>
  );
}

/** Icono de paleta: selector de tema visual. */
function PaletteIcon(props: { size?: number }) {
  const size = props.size ?? 18;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d="M12 22a10 10 0 1 1 10-10c0 2.21-1.79 3-4 3h-2a2 2 0 0 0-1.5 3.31c.39.46.5.94.5 1.19 0 1.38-1.12 2.5-3 2.5Z" />
      <circle cx="7.5" cy="11.5" r="0.6" fill="currentColor" />
      <circle cx="10.5" cy="7.5" r="0.6" fill="currentColor" />
      <circle cx="15" cy="7.5" r="0.6" fill="currentColor" />
    </svg>
  );
}

/** Icono de salida: cerrar la sesión (Cognito). */
function ExitIcon(props: { size?: number }) {
  const size = props.size ?? 18;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </svg>
  );
}

/** Botón de acción del encabezado: solo icono; el texto vive en el
    tooltip (title) y en la etiqueta accesible (aria-label). */
function PanelIcon(props: { size?: number }) {
  const size = props.size ?? 18;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <path d="M9 3v18" />
    </svg>
  );
}

/** Icono de carpeta: «Proyectos». */
function OpenIcon(props: { size?: number }) {
  const s = props.size ?? 18;
  return (
    <svg width={s} height={s} viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M11 3.5h3.5a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H11" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M2.5 10h11M10 5.8 14.2 10 10 14.2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Icono de paleta: selector de tema visual. */
/** Icono de salida: cerrar la sesión (Cognito). */
/** Botón de acción del encabezado: solo icono; el texto vive en el
    tooltip (title) y en la etiqueta accesible (aria-label). */
function HeaderIconButton(props: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  pressed?: boolean;
  children: ReactNode;
}) {
  return (
    <button
      onClick={props.onClick}
      disabled={props.disabled}
      aria-label={props.label}
      aria-pressed={props.pressed}
      title={props.label}
      className="flex items-center justify-center rounded-[3px] border transition-opacity disabled:opacity-60"
      style={{
        borderColor: "var(--border)",
        backgroundColor: props.pressed ? "var(--accent-soft)" : "var(--surface)",
        color: "var(--accent)",
        width: 36,
        height: 36,
        minHeight: 36,
        flex: "none",
      }}
    >
      {props.children}
    </button>
  );
}

/** Selector de tema como icono de paleta en la esquina superior:
    despliega las dos opciones (Azul / Morado); la activa
    lleva palomita y su nombre completo como etiqueta accesible. */
function ThemeIconMenu(props: {
  theme: ThemeId;
  onChange: (theme: ThemeId) => void;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (!open) return;
    const onDocClick = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open ]);
  const activeLabel = THEMES.find((t) => t.id === props.theme)?.label ?? "Tema visual";
  return (
    <div ref={rootRef} className="relative flex-none">
      <HeaderIconButton
        label={`Tema visual: ${activeLabel}. Cambiar tema`}
        onClick={() => setOpen((v) => !v)}
        pressed={open}
      >
        <PaletteIcon size={18} />
      </HeaderIconButton>
      {open ? (
        <div
          role="menu"
          aria-label="Tema visual del artefacto"
          className="absolute right-0 top-full z-30 mt-1.5 min-w-[180px] rounded-[4px] border p-1 shadow-lg"
          style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}
        >
          {THEMES.map((t) => {
            const active = props.theme === t.id;
            return (
              <button
                key={t.id}
                role="menuitemradio"
                aria-checked={active}
                aria-label={t.label}
                onClick={() => {
                  props.onChange(t.id);
                  setOpen(false);
                }}
                className="flex w-full items-center gap-2 rounded-[3px] px-2.5 py-2 text-left text-sm font-semibold transition-colors"
                style={{
                  backgroundColor: active ? "var(--accent)" : "transparent",
                  color: active ? "var(--on-fill)" : "var(--text)",
                  minHeight: 36,
                }}
              >
                <span className="w-4 flex-none text-center" aria-hidden="true">
                  {active ? "✓" : ""}
                </span>
                {t.short}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

/** Nota de procedencia al pie: atribución de la estructura y el ejemplo
    de referencia. Es el único elemento que queda al pie de la web; la
    firma personal y la marca de contexto se retiraron porque la
    herramienta es reutilizable y la ubicación ya se ve arriba. */
function AttributionNote() {
  // Etapa 5: en la salida limpia la atribución es solo normativa
  // (los estándares oficiales del CONOCER); la procedencia del
  // ejemplo de referencia es material particular de nuestra
  // instalación y no viaja.
  if (IS_CLEAN_INSTALL) {
    return (
      <footer className="mx-auto max-w-6xl px-4 pb-8 pt-2">
        <div className="border-t pt-3" style={{ borderColor: "var(--border)" }}>
          <p className="text-xs leading-relaxed" style={{ color: "var(--dim)" }}>
            Fuente: las plantillas de los estándares EC1830, EC1835, EC1836 y EC1848
            reproducen el texto oficial público de sus estándares de competencia
            (CONOCER). Los proyectos, textos y evidencias que crees son solo tuyos.
          </p>
        </div>
      </footer>
    );
  }
  return (
    <footer className="mx-auto max-w-6xl px-4 pb-8 pt-2">
      <div className="border-t pt-3" style={{ borderColor: "var(--border)" }}>
        <p className="text-xs leading-relaxed" style={{ color: "var(--dim)" }}>
          Fuente: la estructura de este visor y el ejemplo de referencia provienen
          del «Visor de productos EC1836» (FUNDES México,
          programa Mi CompañIA, con apoyo de Google.org); se adopta como plantilla
          para los proyectos propios.
        </p>
      </div>
    </footer>
  );
}

export function App() {
  const queryClient = useQueryClient();
  const [theme, setTheme] = useState<ThemeId>(initialTheme);
  const themeTouched = useRef(false);
  // Aterrizaje: SIEMPRE la pantalla principal «Tus proyectos». Antes la
  // app abría directo en el visor del primer proyecto (el proyecto A) y había
  // que salirse para cambiar de proyecto; ahoral usuario elige a cuál
  // entrar. Dentro de la sesión la navegación no cambia.
  const [view, setView] = useState<"visor" | "projects" | "profiles">("projects");
  const [panelOpen, setPanelOpen] = useState(true);
  const [panelQuery, setPanelQuery] = useState("");
  const [projectId, setProjectId] = useState<string | null>(null);
  const [element, setElement] = useState<1 | 2 | 3 | 4>(1);
  const [productId, setProductId] = useState<string>("1.1");
  // Página agrupada «Conocimientos y AHV» del elemento activo: una sola
  // entrada en el tablero abre la página con todas las tarjetas de
  // conocimientos del elemento y su AHV apiladas, como una lección.
  const [guidePage, setGuidePage] = useState(false);
  // Página agrupada «Glosario» del elemento activo: una sola entrada en
  // el tablero (libro abierto + conteo) abre la página con todos los
  // términos oficiales del elemento y su único editor de página.
  const [glossaryPage, setGlossaryPage] = useState(false);
  const [charDrafts, setCharDrafts] = useState<Record<string, CharDraft>>({});
  const [charChecks, setCharChecks] = useState<Record<string, CharChecks>>({});
  const [guideDrafts, setGuideDrafts] = useState<Record<string, GuideDraft>>({});
  const [saveError, setSaveError] = useState<string | null>(null);
  const [pdfBusyId, setPdfBusyId] = useState<string | null>(null);
  const [lastSavedAt, setLastSavedAt] = useState<Date | null>(null);
  const debounceTimers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});
  // ——— Guardas de integridad al guardar (etapa 4, §5.1) ———
  // Antes de persistir un texto NUEVO de un inciso, saveCharNow lo
  // contrasta con lo último guardado de ESE inciso (reflejo del
  // servidor en savedDraftsRef): si el cambio es destructivo
  // (vaciar o recortar drásticamente un texto largo) o si el texto
  // coincide con el de OTRO inciso (duplicado), el guardado se
  // PAUSA y la advertencia pide una decisión. Aceptar guarda;
  // cancelar revierte el borrador a lo último guardado. La edición
  // ordinaria (todo lo demás) no pide ninguna confirmación.
  const [pendingGuard, setPendingGuard] = useState<PendingGuard | null>(null);
  const pendingGuardRef = useRef<PendingGuard | null>(null);
  const savedDraftsRef = useRef<Map<string, CharDraft>>(new Map());
  const ackDuplicatesRef = useRef<Set<string>>(new Set());

  // ——— Tema: se lee del servidor y se guarda al cambiar ———
  const prefs = useQuery({
    queryKey: ["ec1836-preferences"],
    queryFn: () => api.getPreferences({}),
  });
  useEffect(() => {
    if (prefs.data && !themeTouched.current) setTheme(prefs.data.theme);
  }, [prefs.data]);

  const themeMutation = useMutation({
    mutationFn: async (t: ThemeId) => await api.setTheme({ theme: t }),
  });

  const changeTheme = (t: ThemeId) => {
    themeTouched.current = true;
    setTheme(t);
    try {
      window.localStorage.setItem("ec1836-theme", t);
    } catch {
      // El guardado durable va al servidor; el espejo local es opcional.
    }
    themeMutation.mutate(t);
  };

  // ——— Proyectos ———
  const projectsQuery = useQuery({
    queryKey: ["ec1836-projects"],
    queryFn: () => api.listProjects({}),
  });
  const projects = projectsQuery.data?.projects ?? [];
  const currentProject = projects.find((p) => p.id === projectId) ?? null;
  const standard = getStandard(currentProject?.standardId ?? "ec1836");
  const templateLoaded = isTemplateLoaded(standard);

  // ——— Perfiles de estilo editorial (etapa 3) ———
  // Cada proyecto guarda el suyo; el motor de PDF recibe la
  // configuración del perfil asignado. Si la lista del servidor
  // aún no llega (o falla), el respaldo son las configuraciones
  // canónicas del cliente: el «Neutro profesional» — la
  // exportación nunca se bloquea por el perfil.
  const profilesQuery = useQuery({
    queryKey: ["ec1836-profiles"],
    queryFn: () => api.listStyleProfiles({}),
  });
  const styleProfiles: StyleProfileInfo[] = profilesQuery.data?.profiles ?? [];
  const profileFor = (p: ProjectInfo): StyleProfileConfig => {
    const found = styleProfiles.find((x) => x.id === p.profileId);
    if (found) return found.config;
    // El respaldo es siempre el «Neutro profesional».
    return NEUTRO_CONFIG;
  };
  const profileNameFor = (p: ProjectInfo): string => {
    const found = styleProfiles.find((x) => x.id === p.profileId);
    if (found) return found.name;
    return "Neutro profesional";
  };

  const selectProject = (id: string) => {
    setProjectId(id);
    const proj = projects.find((p) => p.id === id);
    const std = getStandard(proj?.standardId ?? "ec1836");
    const first = std.products[0];
    setElement(1);
    setGuidePage(false);
    setGlossaryPage(false);
    if (first) setProductId(first.id);
    setView("visor");
  };

  // El primer proyecto queda «cebado» como actual (para la insignia
  // ABIERTO y el botón «Volver al visor»), pero SIN cambiar la vista:
  // el aterrizaje es la pantalla de proyectos y solo un toque en
  // «Abrir» entra al visor.
  useEffect(() => {
    if (projects.length === 0) {
      if (projectId !== null) setProjectId(null);
      return;
    }
    if (projectId === null || !projects.some((p) => p.id === projectId)) {
      const first = projects[0];
      if (first) {
        setProjectId(first.id);
        const std = getStandard(first.standardId);
        const firstProduct = std.products[0];
        setElement(1);
        setGuidePage(false);
        setGlossaryPage(false);
        if (firstProduct) setProductId(firstProduct.id);
      }
    }
  }, [projects, projectId]);

  // ——— Progreso del proyecto seleccionado ———
  const progress = useQuery({
    queryKey: ["ec1836-progress", projectId],
    queryFn: () => api.getProgress({ projectId: projectId ?? "" }),
    enabled: projectId !== null,
  });

  const draftKey = (key: string) => `${projectId ?? ""}|${key}`;

  // Sembrar los borradores desde el servidor sin pisar lo que el usuario
  // ya está escribiendo: solo se agregan claves que aún no existen.
  useEffect(() => {
    if (!progress.data || !projectId) return;
    setCharDrafts((prev) => {
      const next = { ...prev };
      for (const row of progress.data.chars) {
        const k = `${projectId}|${row.charKey}`;
        if (!(k in next)) {
          next[k] = { status: row.status, myText: row.myText, note: row.note };
        }
      }
      return next;
    });
    setGuideDrafts((prev) => {
      const next = { ...prev };
      for (const row of progress.data.guide) {
        const k = `${projectId}|${row.itemKey}`;
        if (!(k in next)) {
          next[k] = {
            status: row.status,
            note: row.note,
            how: row.how,
            support: row.support,
          };
        }
      }
      return next;
    });
    setCharChecks((prev) => {
      const next = { ...prev };
      for (const row of progress.data.checks) {
        const k = `${projectId}|${row.charKey}`;
        const entry = next[k] ?? { touched: false, checked: [] };
        const checked = row.checked
          ? [...new Set([...entry.checked, row.itemIndex])].sort(
              (a, b) => a - b,
            )
          : entry.checked.filter((i) => i !== row.itemIndex);
        // Toda fila guardada marca la característica como tocada,
        // aunque su palomita esté hoy desmarcada.
        next[k] = { touched: true, checked };
      }
      return next;
    });
  }, [progress.data, projectId]);

  // Reflejo de lo ÚLTIMO GUARDADO por inciso (verdad del servidor):
  // es la referencia contra la que las guardas de integridad miden
  // cada guardado nuevo y a la que revierten al cancelar.
  useEffect(() => {
    if (!progress.data || !projectId) return;
    for (const row of progress.data.chars) {
      savedDraftsRef.current.set(`${projectId}|${row.charKey}`, {
        status: row.status,
        myText: row.myText,
        note: row.note,
      });
    }
  }, [progress.data, projectId]);

  const charMutation = useMutation({
    mutationFn: async (args: {
      projectId: string;
      charKey: string;
      productId: string;
      status: Status;
      myText: string;
      note: string;
    }) => await api.saveCharProgress(args),
    onSuccess: () => {
      setSaveError(null);
      setLastSavedAt(new Date());
    },
    onError: () => {
      setSaveError("No se pudo guardar. Lo que escribiste sigue aquí; inténtalo de nuevo.");
    },
    onSettled: (_data, _error, variables) => {
      void queryClient.invalidateQueries({
        queryKey: ["ec1836-progress", variables.projectId],
      });
      void queryClient.invalidateQueries({ queryKey: ["ec1836-projects"] });
    },
  });

  const checkMutation = useMutation({
    mutationFn: async (args: {
      projectId: string;
      charKey: string;
      itemIndex: number;
      checked: boolean;
    }) => await api.saveCheckItem(args),
    onSuccess: () => {
      setSaveError(null);
      setLastSavedAt(new Date());
    },
    onError: () => {
      setSaveError("No se pudo guardar la palomita. Inténtalo de nuevo.");
    },
    onSettled: (_data, _error, variables) => {
      void queryClient.invalidateQueries({
        queryKey: ["ec1836-progress", variables.projectId],
      });
    },
  });

  const guideMutation = useMutation({
    mutationFn: async (args: {
      projectId: string;
      itemKey: string;
      status: Status;
      note: string;
      how: string;
      support: string;
    }) => await api.saveGuideProgress(args),
    onSuccess: () => {
      setSaveError(null);
      setLastSavedAt(new Date());
    },
    onError: () => {
      setSaveError("No se pudo guardar. Lo que escribiste sigue aquí; inténtalo de nuevo.");
    },
    onSettled: (_data, _error, variables) => {
      void queryClient.invalidateQueries({
        queryKey: ["ec1836-progress", variables.projectId],
      });
    },
  });

  // ——— Imágenes del editor completo (subir / pegar / quitar) ———
  const uploadMutation = useMutation({
    mutationFn: async (args: {
      projectId: string;
      scope: "char" | "product";
      refKey: string;
      name: string;
      dataBase64: string;
      mimeType: string;
    }) => await api.uploadAttachment(args),
    onSuccess: () => {
      setSaveError(null);
      setLastSavedAt(new Date());
    },
    onError: (error) => {
      setSaveError(
        error instanceof Error && error.message.includes("Solo se pueden")
          ? error.message
          : "No se pudo subir la imagen. Inténtalo de nuevo.",
      );
    },
    onSettled: (_data, _error, variables) => {
      void queryClient.invalidateQueries({
        queryKey: ["ec1836-progress", variables.projectId],
      });
    },
  });

  const deleteAttachmentMutation = useMutation({
    mutationFn: async (args: { projectId: string; id: string }) =>
      await api.deleteAttachment(args),
    onError: () => {
      setSaveError("No se pudo quitar la imagen. Inténtalo de nuevo.");
    },
    onSettled: (_data, _error, variables) => {
      void queryClient.invalidateQueries({
        queryKey: ["ec1836-progress", variables.projectId],
      });
    },
  });

  const allAttachments: AttachmentInfo[] = progress.data?.attachments ?? [];

  const attachmentsFor = (scope: "char" | "product", refKey: string) =>
    allAttachments.filter((a) => a.scope === scope && a.refKey === refKey);

  const handleFiles = async (
    files: File[],
    scope: "char" | "product",
    refKey: string,
  ) => {
    if (!projectId) return;
    const pid = projectId;
    for (const file of files) {
      if (file.size > 9_000_000) {
        setSaveError(`«${file.name}» pesa demasiado para adjuntarla (máximo ~9 MB).`);
        continue;
      }
      try {
        const { dataBase64, mimeType } = await fileToBase64(file);
        uploadMutation.mutate({
          projectId: pid,
          scope,
          refKey,
          name: file.name,
          dataBase64,
          mimeType,
        });
      } catch {
        setSaveError("No se pudo leer esa imagen. Inténtalo de nuevo.");
      }
    }
  };

  const handleDeleteAttachment = (item: AttachmentInfo) => {
    if (!projectId) return;
    deleteAttachmentMutation.mutate({ projectId, id: item.id });
  };

  // ——— PDF del expediente (solo el contenido, con portada) ———
  // El PDF se genera en el cliente con el contenido guardado: solo
  // su texto y sus imágenes, presentados con el PERFIL DE ESTILO
  // del proyecto. El estado, las notas, el cliente/organización y
  // la fecha son metadatos de trabajo y NO entran al
  // documento-producto. El Ejemplo nunca entra.
  const pdfSlug = (s: string) =>
    s
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "proyecto";

  const downloadPdf = (bytes: ArrayBuffer, filename: string) => {
    const blob = new Blob([bytes], { type: "application/pdf" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  };

  // El PDF se genera desde las CARACTERÍSTICAS del producto (el texto
  // de producto guardado permanece en la base, pero ya no se edita ni
  // se imprime desde la vista).
  const assembleProductPdf = async (
    p: ProductDef,
    draftOf: (key: string) => CharDraft,
    attachments: AttachmentInfo[],
    std: StandardDef,
  ): Promise<PdfProductData> => {
    const imagesOf = async (scope: "char" | "product", refKey: string) => {
      const loaded: PdfImage[] = [];
      for (const item of attachments.filter(
        (a) => a.scope === scope && a.refKey === refKey,
      )) {
        const img = await loadPdfImage(item.url, item.name);
        if (img) loaded.push(img);
      }
      return loaded;
    };
    // Solo PRODUCTOS: un desempeño no es un documento y nunca se
    // arma para el PDF — ni como producto ni en sección propia:
    // los desempeños los observa y registra el evaluador en su
    // expediente; el candidato no los entrega.
    const chars: PdfCharData[] = [];
    for (const c of p.chars) {
      const code = charKey(p.id, c.letter);
      const d = draftOf(code);
      chars.push({
        code: `${p.id}-${c.letter}`,
        title: c.text,
        isKey: c.isKey === true,
        // La marca de forma viaja al motor PDF, que es quien la
        // excluye de la impresión (pdf.ts, renderProduct): la forma
        // es propiedad del documento, no contenido dentro de él.
        isForm: c.isForm === true,
        text: d.myText,
        images: await imagesOf("char", code),
      });
    }
    return {
      id: p.id,
      title: p.title,
      elementLabel: p.element,
      elementName: getElementDef(p.elementNumber, std.elements).name,
      productText: "",
      productImages: [],
      chars,
    };
  };

  const exportProductPdf = async (p: ProductDef) => {
    // Un desempeño no tiene PDF: no es un producto ni un documento.
    if (p.isPerformance) return;
    if (!currentProject || pdfBusyId) return;
    const busyKey = `product:${p.id}`;
    setPdfBusyId(busyKey);
    setSaveError(null);
    try {
      const data = await assembleProductPdf(
        p,
        (key) => getDraft(key),
        allAttachments,
        standard,
      );
      const bytes = buildPdf({
        kind: "producto",
        projectName: currentProject.name,
        standardCode: standard.code,
        products: [data],
        profile: profileFor(currentProject),
      });
      downloadPdf(
        bytes,
        `${standard.code}-${pdfSlug(currentProject.name)}-${p.id}.pdf`,
      );
    } catch {
      setSaveError("No se pudo generar el PDF de este producto. Inténtalo de nuevo.");
    } finally {
      setPdfBusyId(null);
    }
  };

  const exportProjectPdf = async (project: ProjectInfo) => {
    if (pdfBusyId) return;
    const projStd = getStandard(project.standardId);
    if (!isTemplateLoaded(projStd)) {
      setSaveError(
        `El proyecto «${project.name}» está bajo el ${projStd.code}, cuya plantilla aún no se carga: todavía no hay expediente que exportar a PDF.`,
      );
      return;
    }
    setPdfBusyId(`project:${project.id}`);
    setSaveError(null);
    try {
      const data = await api.getProgress({ projectId: project.id });
      const std = getStandard(project.standardId);
      const charMap = new Map(data.chars.map((r) => [r.charKey, r]));
      const draftOf = (key: string): CharDraft => {
        const row = charMap.get(key);
        return row
          ? { status: row.status, myText: row.myText, note: row.note }
          : { status: "pendiente", myText: "", note: "" };
      };
      const products: PdfProductData[] = [];
      for (const p of std.products) {
        // Los desempeños NO entran al PDF de proyecto en ninguna
        // forma: ni como productos ni en una sección propia. El
        // expediente de evaluación lo arma el evaluador; el
        // candidato solo entrega los productos.
        if (p.isPerformance) continue;
        products.push(
          await assembleProductPdf(p, draftOf, data.attachments, std),
        );
      }
      const bytes = buildPdf({
        kind: "proyecto",
        projectName: project.name,
        standardCode: std.code,
        products,
        profile: profileFor(project),
      });
      downloadPdf(bytes, `${std.code}-${pdfSlug(project.name)}-expediente.pdf`);
    } catch {
      setSaveError("No se pudo generar el PDF del proyecto. Inténtalo de nuevo.");
    } finally {
      setPdfBusyId(null);
    }
  };

  // Metadatos de derivación por característica del estándar activo:
  // cuántos renglones trae su lista de verificación y si es la de
  // forma. Los desempeños NO entran: su estado sigue siendo el suyo
  // (selector propio en su guía de observación).
  const charMetaMap = useMemo(() => {
    const map = new Map<
      string,
      { requiredCount: number; isForm: boolean; productId: string }
    >();
    for (const p of standard.products) {
      if (p.isPerformance) continue;
      for (const c of p.chars) {
        const key = charKey(p.id, c.letter);
        map.set(key, {
          requiredCount: standard.requirements[key]?.required.length ?? 0,
          isForm: c.isForm === true,
          productId: p.id,
        });
      }
    }
    return map;
  }, [standard]);

  const getDraft = (key: string): CharDraft =>
    charDrafts[draftKey(key)] ?? { status: "pendiente", myText: "", note: "" };

  const getChecks = (key: string): CharChecks =>
    charChecks[draftKey(key)] ?? { touched: false, checked: [] };

  /** El estado que se MUESTRA y que CUENTA de una característica:
      el derivado de su texto y sus palomitas (o el guardado, bajo la
      regla de herencia). Para claves fuera del mapa (desempeños) es
      simplemente el estado guardado. */
  const effectiveStatus = (key: string, draft?: CharDraft): Status => {
    const d = draft ?? getDraft(key);
    const meta = charMetaMap.get(key);
    if (!meta) return d.status;
    return deriveCharStatus({
      stored: d.status,
      myText: d.myText,
      requiredCount: meta.requiredCount,
      checks: getChecks(key),
      isForm: meta.isForm,
    });
  };

  const performCharSave = (key: string, prodId: string, draft: CharDraft) => {
    if (!projectId) return;
    savedDraftsRef.current.set(draftKey(key), { ...draft });
    charMutation.mutate({
      projectId,
      charKey: key,
      productId: prodId,
      status: draft.status,
      myText: draft.myText,
      note: draft.note,
    });
  };

  /** Guardado de un inciso CON guardas de integridad (etapa 4):
      solo cuando el TEXTO cambia respecto a lo último guardado se
      revisa — (1) destrucción: un texto guardado largo (≥200
      caracteres) que pasa a vacío o a menos de la cuarta parte pide
      confirmación; (2) duplicado: si el texto coincide con el de
      otro inciso del proyecto (la acción checkDuplicates lo
      determina en el servidor, sin IA), se advierte nombrando al
      otro inciso. En cualquier otro caso guarda directo, sin
      preguntas. Si el detector falla, se guarda igual: la edición
      nunca se bloquea por la guarda. */
  const guardAndSave = async (
    key: string,
    prodId: string,
    draft: CharDraft,
    skipDestructive: boolean,
    skipDuplicate: boolean,
  ): Promise<void> => {
    if (!projectId) return;
    if (pendingGuardRef.current) {
      // Ya hay una advertencia esperando decisión: este guardado no
      // se apila sobre ella (si es de otro inciso, guarda directo).
      if (pendingGuardRef.current.key === key) return;
      performCharSave(key, prodId, draft);
      return;
    }
    const saved = savedDraftsRef.current.get(draftKey(key)) ?? {
      status: "pendiente" as Status,
      myText: "",
      note: "",
    };
    if (draft.myText !== saved.myText) {
      const savedLen = saved.myText.trim().length;
      const newLen = draft.myText.trim().length;
      if (
        !skipDestructive &&
        savedLen >= 200 &&
        (newLen === 0 || newLen < savedLen * 0.25)
      ) {
        const guard: PendingGuard = {
          kind: "destructivo",
          key,
          prodId,
          draft: { ...draft },
        };
        pendingGuardRef.current = guard;
        setPendingGuard(guard);
        return;
      }
      if (!skipDuplicate && newLen >= 30) {
        try {
          const res = await api.checkDuplicates({
            projectId,
            charKey: key,
            myText: draft.myText,
          });
          const ackKey = `${key}|${hashText(draft.myText)}`;
          if (
            res.matches.length > 0 &&
            !ackDuplicatesRef.current.has(ackKey)
          ) {
            const guard: PendingGuard = {
              kind: "duplicado",
              key,
              prodId,
              draft: { ...draft },
              matches: res.matches,
              ackKey,
            };
            pendingGuardRef.current = guard;
            setPendingGuard(guard);
            return;
          }
        } catch {
          // El detector no respondió: se guarda sin advertir.
        }
      }
    }
    performCharSave(key, prodId, draft);
  };

  const saveCharNow = (key: string, prodId: string, draft: CharDraft) => {
    void guardAndSave(key, prodId, draft, false, false);
  };

  /** Aceptar la advertencia pendiente: el guardado pausado sigue.
      En un duplicado, la aceptación queda recordada para ese texto
      en este inciso (duplicación justificada: no se vuelve a
      preguntar por lo mismo en la sesión). */
  const acceptGuard = () => {
    const guard = pendingGuardRef.current;
    if (!guard) return;
    pendingGuardRef.current = null;
    setPendingGuard(null);
    if (guard.kind === "duplicado" && guard.ackKey) {
      ackDuplicatesRef.current.add(guard.ackKey);
      performCharSave(guard.key, guard.prodId, guard.draft);
    } else {
      // Destructivo confirmado: sigue la revisión de duplicado.
      void guardAndSave(guard.key, guard.prodId, guard.draft, true, false);
    }
  };

  /** Cancelar la advertencia pendiente: nada se guarda y el
      borrador del inciso vuelve a lo último guardado — el texto
      anterior queda intacto en pantalla y en el servidor. */
  const cancelGuard = () => {
    const guard = pendingGuardRef.current;
    if (!guard) return;
    pendingGuardRef.current = null;
    setPendingGuard(null);
    const timerKey = `char:${draftKey(guard.key)}`;
    const existing = debounceTimers.current[timerKey];
    if (existing) clearTimeout(existing);
    const saved = savedDraftsRef.current.get(draftKey(guard.key)) ?? {
      status: "pendiente" as Status,
      myText: "",
      note: "",
    };
    setCharDrafts((prev) => ({ ...prev, [draftKey(guard.key)]: { ...saved } }));
  };

  /** Tras restaurar una versión desde el historial, el servidor ya
      guardó: aquí solo se sincroniza el borrador local y la
      referencia de «lo último guardado», SIN disparar un guardado
      nuevo (restaurar no debe archivar dos veces). */
  const applyRestoredDraft = (key: string, draft: CharDraft) => {
    const timerKey = `char:${draftKey(key)}`;
    const existing = debounceTimers.current[timerKey];
    if (existing) clearTimeout(existing);
    savedDraftsRef.current.set(draftKey(key), { ...draft });
    setCharDrafts((prev) => ({ ...prev, [draftKey(key)]: { ...draft } }));
    setLastSavedAt(new Date());
  };

  /** Título oficial de un inciso del estándar activo, por su clave
      (para nombrar incisos en las advertencias e historial). */
  const charTitleOf = (key: string): string => {
    for (const p of standard.products) {
      for (const c of p.chars) {
        if (charKey(p.id, c.letter) === key) return c.text;
      }
      if (p.id === key) return p.title;
    }
    return "";
  };

  const updateChar = (
    key: string,
    prodId: string,
    patch: Partial<CharDraft>,
    immediate: boolean,
  ) => {
    if (!projectId) return;
    let next: CharDraft = { ...getDraft(key), ...patch };
    // Si el cambio es de TEXTO y la característica ya vive bajo la
    // derivación, su estado se recalcula con el texto nuevo y se
    // guarda junto: escribir la primera línea la pasa a «En
    // proceso» y borrarlo todo la regresa, sin tocar ningún botón.
    // Un parche con estado explícito (palomita, «No aplica») manda
    // tal cual: quien lo emite ya calculó el derivado.
    if (patch.status === undefined && patch.myText !== undefined) {
      const meta = charMetaMap.get(key);
      if (meta && next.status !== "no_aplica") {
        const derived = deriveCharStatus({
          stored: next.status,
          myText: next.myText,
          requiredCount: meta.requiredCount,
          checks: getChecks(key),
          isForm: meta.isForm,
        });
        if (derived !== next.status) next = { ...next, status: derived };
      }
    }
    setCharDrafts((prev) => ({ ...prev, [draftKey(key)]: next }));
    const timerKey = `char:${draftKey(key)}`;
    const existing = debounceTimers.current[timerKey];
    if (existing) clearTimeout(existing);
    if (immediate) {
      saveCharNow(key, prodId, next);
    } else {
      debounceTimers.current[timerKey] = setTimeout(() => {
        saveCharNow(key, prodId, next);
      }, 700);
    }
  };

  /** Palomear o desmarcar un renglón de la lista de verificación de
      una característica: se guarda la palomita y, con ella, el
      estado derivado nuevo (la derivación toma el mando en esa
      característica desde su primer toque). */
  const toggleCheck = (
    key: string,
    prodId: string,
    itemIndex: number,
    checked: boolean,
  ) => {
    if (!projectId) return;
    const prev = getChecks(key);
    const nextChecks: CharChecks = {
      touched: true,
      checked: checked
        ? [...new Set([...prev.checked, itemIndex])].sort((a, b) => a - b)
        : prev.checked.filter((i) => i !== itemIndex),
    };
    setCharChecks((prevState) => ({
      ...prevState,
      [draftKey(key)]: nextChecks,
    }));
    checkMutation.mutate({ projectId, charKey: key, itemIndex, checked });
    const meta = charMetaMap.get(key);
    if (!meta) return;
    const draft = getDraft(key);
    const derived = deriveCharStatus({
      stored: draft.status,
      myText: draft.myText,
      requiredCount: meta.requiredCount,
      checks: nextChecks,
      isForm: meta.isForm,
    });
    if (derived !== draft.status) {
      updateChar(key, prodId, { status: derived }, true);
    }
  };

  /** El único control manual que sobrevive: «No aplica». Ninguna
      lista puede derivarlo. Al quitarlo, la característica vuelve a
      la derivación (o a «Pendiente» si nunca se tocó su lista). */
  const toggleNoAplica = (key: string, prodId: string, mark: boolean) => {
    if (!projectId) return;
    const draft = getDraft(key);
    if (mark) {
      updateChar(key, prodId, { status: "no_aplica" }, true);
      return;
    }
    const meta = charMetaMap.get(key);
    const derived = meta
      ? deriveCharStatus({
          stored: "pendiente",
          myText: draft.myText,
          requiredCount: meta.requiredCount,
          checks: getChecks(key),
          isForm: meta.isForm,
        })
      : "pendiente";
    updateChar(key, prodId, { status: derived }, true);
  };

  const getGuideDraft = (itemKey: string): GuideDraft =>
    guideDrafts[draftKey(itemKey)] ?? {
      status: "pendiente",
      note: "",
      how: "",
      support: "",
    };

  const updateGuide = (
    itemKey: string,
    patch: Partial<GuideDraft>,
    immediate: boolean,
  ) => {
    if (!projectId) return;
    const pid = projectId;
    const next: GuideDraft = { ...getGuideDraft(itemKey), ...patch };
    setGuideDrafts((prev) => ({ ...prev, [`${pid}|${itemKey}`]: next }));
    const timerKey = `guide:${pid}|${itemKey}`;
    const existing = debounceTimers.current[timerKey];
    if (existing) clearTimeout(existing);
    const save = () =>
      guideMutation.mutate({
        projectId: pid,
        itemKey,
        status: next.status,
        note: next.note,
        how: next.how,
        support: next.support,
      });
    if (immediate) {
      save();
    } else {
      debounceTimers.current[timerKey] = setTimeout(save, 700);
    }
  };

  // ——— Avances (del estándar del proyecto seleccionado) ———
  const productPoints = (p: ProductDef): { done: number; total: number } => {
    if (p.isPerformance) {
      const d = getDraft(p.id);
      return { done: isVerified(d.status) ? 1 : 0, total: 1 };
    }
    let done = 0;
    for (const c of p.chars) {
      if (isVerified(effectiveStatus(charKey(p.id, c.letter)))) done += 1;
    }
    return { done, total: p.chars.length };
  };

  const totals = useMemo(() => {
    const byElement: Record<number, { done: number; total: number }> = {
      1: { done: 0, total: 0 },
      2: { done: 0, total: 0 },
      3: { done: 0, total: 0 },
      4: { done: 0, total: 0 },
    };
    let done = 0;
    let total = 0;
    for (const p of standard.products) {
      const pts = productPoints(p);
      const en = elementOfProduct(p);
      const bucket = byElement[en];
      if (bucket) {
        bucket.done += pts.done;
        bucket.total += pts.total;
      }
      done += pts.done;
      total += pts.total;
    }
    return { byElement, done, total };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [charDrafts, charChecks, projectId, standard]);

  // Orden fijo de la fila de navegación del elemento: primero los
  // productos y después los desempeños (si el elemento tiene), sin
  // importar el orden en que vengan en el catálogo del estándar.
  const elementProducts = standard.products
    .filter((p) => elementOfProduct(p) === element)
    .sort(
      (a, b) =>
        Number(a.isPerformance ?? false) - Number(b.isPerformance ?? false),
    );
  const current =
    elementProducts.find((p) => p.id === productId) ?? elementProducts[0];

  const selectElement = (e: 1 | 2 | 3 | 4) => {
    setElement(e);
    setGuidePage(false);
    setGlossaryPage(false);
    const first = standard.products.find((p) => elementOfProduct(p) === e);
    if (first) setProductId(first.id);
  };

  // Criterios de la guía del elemento activo (conocimientos + AHV):
  // viven en el mismo tablero que los productos, después de ellos.
  const elementGuideItems = standard.guideItems[element] ?? [];
  const elementGuideDone = elementGuideItems.filter(
    (i) => getGuideDraft(i.key).status === "cumple",
  ).length;

  // Glosario del elemento activo: sus términos oficiales se muestran
  // en su página agrupada, abierta desde la entrada única del tablero.
  const elementGlossary = standard.glossaries[element] ?? [];

  /** Salta del criterio al producto donde se observa (o a cualquier
      producto): limpia la selección de guía/glosario. */
  const openProduct = (id: string) => {
    setGuidePage(false);
    setGlossaryPage(false);
    setProductId(id);
  };

  const saving =
    charMutation.isPending || guideMutation.isPending || checkMutation.isPending;

  // Avance de la guía de trabajo (conocimientos y AHV): se muestra
  // aparte y NO se suma a los puntos oficiales del estándar.
  const guideTotals = useMemo(() => {
    let done = 0;
    let total = 0;
    for (const items of Object.values(standard.guideItems)) {
      total += items.length;
      for (const item of items) {
        if (getGuideDraft(item.key).status === "cumple") done += 1;
      }
    }
    return { done, total };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [guideDrafts, projectId, standard]);
  // Desglose de los puntos del estándar activo, calculado de su
  // propia plantilla: características (incisos de productos) y
  // desempeños, para el resumen de avance.
  const pointsChars = standard.products.reduce(
    (acc, p) => acc + (p.isPerformance ? 0 : p.chars.length),
    0,
  );
  const pointsPerfs = standard.products.filter((p) => p.isPerformance).length;

  return (
    <div
      data-theme={theme}
      className="min-h-screen"
      style={{
        backgroundColor: "var(--bg)",
        color: "var(--text)",
        fontFamily: "var(--font-sans)",
      }}
    >
      <SafeAreaTopScrim backgroundColor="var(--bg)" />

      {/* ——— Advertencia de integridad (etapa 4): un guardado quedó
          en pausa. Muestra SIEMPRE el inciso afectado con su código
          y su descripción oficial, y qué pasaría en cada salida. */}
      {pendingGuard ? (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center"
          style={{ backgroundColor: "rgba(10, 12, 20, 0.55)" }}
          role="alertdialog"
          aria-modal="true"
          aria-label={
            pendingGuard.kind === "duplicado"
              ? `Advertencia: el contenido que ibas a guardar en el inciso ${pendingGuard.key.toUpperCase()} coincide con el de otro inciso`
              : `Advertencia: vas a reemplazar un texto largo ya guardado en el inciso ${pendingGuard.key.toUpperCase()}`
          }
        >
          <div
            className="w-full max-w-lg rounded-[4px] border p-4 sm:p-5"
            style={{
              borderColor: "var(--principal)",
              backgroundColor: "var(--surface)",
              color: "var(--text)",
            }}
          >
            <p className="flex flex-wrap items-baseline gap-x-2">
              <span
                className="rounded-[3px] px-2 py-0.5 text-sm font-bold"
                style={{
                  fontFamily: "var(--font-mono)",
                  backgroundColor: "var(--accent-soft)",
                  color: "var(--accent)",
                }}
              >
                {pendingGuard.key.toUpperCase()}
              </span>
              <span className="text-sm font-semibold">
                {charTitleOf(pendingGuard.key)}
              </span>
            </p>
            {pendingGuard.kind === "duplicado" ? (
              <>
                <h2
                  className="mt-3 text-lg font-bold leading-snug"
                  style={{ fontFamily: "var(--font-display)", color: "var(--principal)" }}
                >
                  Este contenido coincide con el de otro inciso
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed">
                  El texto que ibas a guardar en{" "}
                  <strong>{pendingGuard.key.toUpperCase()}</strong>{" "}
                  {pendingGuard.matches?.[0]?.kind === "identico"
                    ? "es idéntico al"
                    : "es sustancialmente igual al"}{" "}
                  que ya está guardado en:
                </p>
                <ul className="mt-2 flex flex-col gap-1.5">
                  {(pendingGuard.matches ?? []).map((m) => (
                    <li
                      key={m.charKey}
                      className="rounded-[3px] border px-3 py-2 text-sm"
                      style={{ borderColor: "var(--border)", backgroundColor: "var(--surface-alt)" }}
                    >
                      <span className="font-bold" style={{ fontFamily: "var(--font-mono)" }}>
                        {m.charKey.toUpperCase()}
                      </span>{" "}
                      · {charTitleOf(m.charKey)}
                      <span style={{ color: "var(--dim)" }}>
                        {" "}
                        ({m.kind === "identico"
                          ? "contenido idéntico"
                          : `similitud del ${Math.round(m.similarity * 100)} %`}
                        )
                      </span>
                    </li>
                  ))}
                </ul>
                <p className="mt-2 text-sm leading-relaxed" style={{ color: "var(--dim)" }}>
                  Esto suele pasar al pegar el contenido de un inciso en
                  otro. Si la duplicación es intencional, guárdalo de
                  todos modos; si no, cancela y el texto de{" "}
                  {pendingGuard.key.toUpperCase()} queda como estaba.
                </p>
              </>
            ) : (
              <>
                <h2
                  className="mt-3 text-lg font-bold leading-snug"
                  style={{ fontFamily: "var(--font-display)", color: "var(--principal)" }}
                >
                  Vas a reemplazar un texto largo ya guardado
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed">
                  El inciso <strong>{pendingGuard.key.toUpperCase()}</strong>{" "}
                  tenía un texto guardado de{" "}
                  {(savedDraftsRef.current.get(draftKey(pendingGuard.key))?.myText.trim().length ?? 0).toLocaleString("es-MX")}{" "}
                  caracteres y el nuevo tiene{" "}
                  {pendingGuard.draft.myText.trim().length.toLocaleString("es-MX")}.
                  Si confirmas, el texto anterior queda en el historial
                  del inciso y podrás recuperarlo; si cancelas, no cambia
                  nada.
                </p>
              </>
            )}
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={acceptGuard}
                aria-label={
                  pendingGuard.kind === "duplicado"
                    ? `Guardar de todos modos el contenido en el inciso ${pendingGuard.key.toUpperCase()}, aunque coincida con otro inciso`
                    : `Confirmar el reemplazo del texto del inciso ${pendingGuard.key.toUpperCase()}`
                }
                className="rounded-[3px] px-3.5 py-2 text-sm font-semibold"
                style={{ backgroundColor: "var(--accent)", color: "var(--on-fill)", minHeight: 40 }}
              >
                {pendingGuard.kind === "duplicado"
                  ? "Guardar de todos modos"
                  : "Sí, reemplazar el texto"}
              </button>
              <button
                type="button"
                onClick={cancelGuard}
                aria-label={`Cancelar el guardado y conservar el texto anterior del inciso ${pendingGuard.key.toUpperCase()}`}
                className="rounded-[3px] border px-3.5 py-2 text-sm font-semibold"
                style={{
                  borderColor: "var(--border)",
                  backgroundColor: "var(--surface)",
                  color: "var(--text)",
                  minHeight: 40,
                }}
              >
                Cancelar y conservar el texto anterior
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* ——— Encabezado (fijo) ——— */}
      <header
        className="sticky top-0 z-20 pt-safe"
        style={{ backgroundColor: "var(--bg)" }}
      >
        <div className="mx-auto max-w-6xl px-4">
          {/* Cabecera neutra: ningún nombre de persona ni marca
              particular aparece en la cabecera; la identidad de
              cada quien vive en SU perfil de estilo, que se aplica
              a sus documentos, no a la cabecera. */}
          <div className="flex items-center gap-3 pb-2 pt-3">
            <p className="flex min-w-0 flex-wrap items-baseline gap-x-2">
              <span
                className="text-base font-bold leading-tight"
                style={{ fontFamily: "var(--font-display)", color: "var(--principal)" }}
              >
                {"Constructor de expedientes"}
              </span>
              <span aria-hidden="true" style={{ color: "var(--dim)" }}>
                /
              </span>
              <span className="text-[13px]" style={{ color: "var(--dim)" }}>
                {"Expedientes EC"}
              </span>
            </p>
                        <span className="ml-auto flex flex-none items-center gap-2">
              <span
                className="text-[13px] font-bold"
                style={{ fontFamily: "var(--font-mono)", color: "var(--accent)" }}
              >
                {standard.code}
              </span>
              {/* Acciones del encabezado como iconos (esquina superior
                  derecha, junto al código del estándar): PDF del
                  proyecto, Proyectos y tema. El texto vive en el
                  tooltip y en la etiqueta accesible de cada botón. */}
              {currentProject && templateLoaded ? (
                <HeaderIconButton
                  label={
                    pdfBusyId === `project:${currentProject.id}`
                      ? "Generando el PDF del proyecto…"
                      : `PDF del proyecto: descargar el PDF de ${currentProject.name} completo, solo con mi contenido`
                  }
                  onClick={() => void exportProjectPdf(currentProject)}
                  disabled={pdfBusyId !== null}
                >
                  <PdfFileIcon size={18} />
                </HeaderIconButton>
              ) : null}
              <HeaderIconButton
                label={
                  view === "visor"
                    ? "Proyectos: ver todos los proyectos y estándares"
                    : "Proyectos: volver al visor del proyecto"
                }
                onClick={() => {
                  if (view !== "visor") {
                    if (currentProject) setView("visor");
                  } else {
                    setView("projects");
                  }
                }}
                pressed={view !== "visor"}
              >
                <FolderIcon size={18} />
              </HeaderIconButton>
              <ThemeIconMenu theme={theme} onChange={changeTheme} />
              {LOGIN_REQUERIDO && (
                <HeaderIconButton
                  label="Salir: cerrar la sesión"
                  onClick={() => logout()}
                >
                  <ExitIcon size={18} />
                </HeaderIconButton>
              )}
            </span>
          </div>
        </div>
        {/* Regla índigo del encabezado */}
        <div style={{ borderBottom: "2px solid var(--accent)" }} />

        <div
          className="border-b"
          style={{ backgroundColor: "var(--bg)", borderColor: "var(--border)", display: view === "visor" ? "none" : undefined }}
        >
          <div className="mx-auto max-w-6xl px-4 pb-3">
            {view !== "visor" ? (
              <div className="flex flex-wrap items-center justify-between gap-2 pt-3">
                <Eyebrow>Herramienta de certificaciones</Eyebrow>
                <div className="flex flex-wrap items-center gap-2">
                  {view === "profiles" ? (
                    <button
                      onClick={() => setView("projects")}
                      className="rounded-[3px] border px-3 py-1.5 text-sm font-semibold"
                      style={{
                        borderColor: "var(--border)",
                        backgroundColor: "var(--surface)",
                        color: "var(--text)",
                        minHeight: 36,
                      }}
                    >
                      Volver a proyectos
                    </button>
                  ) : null}
                </div>
              </div>
            ) : (
              <>
                {/* Proyecto actual (las acciones PDF / Proyectos / tema
                    viven como iconos en la barra superior, junto al
                    código del estándar) */}
                {/* Fila de título del proyecto abierto: acento sutil con
                    su tinte de identidad (borde izquierdo y fondo suave)
                    para saber en qué proyecto se está sin leer el
                    nombre. Solo interfaz; el PDF no lo lleva. */}
                <div
                  className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 pb-2 pl-3 pt-2"
                  data-proj={currentProject?.color ?? "indigo"}
                  style={{
                    borderLeft: "4px solid var(--proj)",
                    backgroundColor: "var(--proj-soft)",
                    borderRadius: "0 3px 3px 0",
                  }}
                >
                  <div className="min-w-0">
                    <Eyebrow>Proyecto</Eyebrow>
                    <p className="mt-0.5 flex flex-wrap items-baseline gap-x-2">
                      <span
                        className="text-base font-semibold leading-tight"
                        style={{ fontFamily: "var(--font-display)", color: "var(--principal)" }}
                      >
                        {currentProject?.name ?? "Cargando…"}
                      </span>
                      {currentProject?.org ? (
                        <span className="text-[13px]" style={{ color: "var(--dim)" }}>
                          {currentProject.org}
                        </span>
                      ) : null}
                    </p>
                    {currentProject ? (
                      <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs" style={{ color: "var(--dim)" }}>
                        <span className="font-bold" style={{ fontFamily: "var(--font-mono)", color: "var(--accent)" }}>{standard.code} · Nivel {standard.level}</span>
                        <span>{standard.title}</span>
                        <span aria-hidden="true">·</span>
                        <button
                          type="button"
                          onClick={() => setView("profiles")}
                          className="font-semibold underline decoration-dotted underline-offset-2"
                          style={{ color: "var(--accent)", minHeight: 24 }}
                          aria-label={`Perfil de estilo de este proyecto: ${profileNameFor(currentProject)}. Ir a los perfiles de estilo para cambiarlo o editarlo`}
                          title="El perfil solo cambia la presentación del PDF; el contenido no se toca"
                        >
                          Perfil: {profileNameFor(currentProject)}
                        </button>
                      </p>
                    ) : null}
                  </div>
                </div>

                {!templateLoaded ? (
                  <div className="mt-3 rounded-[3px] border border-dashed p-3" style={{ borderColor: "var(--border)", backgroundColor: "var(--surface-alt)" }} role="status">
                    <p className="text-sm font-semibold" style={{ color: "var(--principal)" }}>Este proyecto está en espera de plantilla</p>
                    <p className="mt-1 text-sm leading-relaxed" style={{ color: "var(--dim)" }}>
                      El {standard.code} está registrado, pero su plantilla oficial aún no se carga en esta herramienta. No hay productos, características ni avance que mostrar — y nada de este proyecto se mezcla con los de otros estándares. Cuando su plantilla se cargue desde su PDF oficial, este mismo proyecto la adoptará sin perder su nombre, su organización ni su descripción.
                    </p>
                    {saveError ? (<p className="mt-2 text-xs font-semibold" style={{ color: "var(--principal)" }} aria-live="polite">{saveError}</p>) : null}
                  </div>
                ) : null}
                {templateLoaded ? (<>
                {/* Resumen de avance */}
                <div className="mt-3 flex flex-wrap items-end justify-between gap-x-4 gap-y-1">
                  <p className="text-base leading-tight">
                    <span
                      className="text-lg font-bold"
                      style={{ fontFamily: "var(--font-mono)", color: "var(--principal)" }}
                    >
                      {totals.done} de {standard.totalPoints}
                    </span>{" "}
                    <span style={{ color: "var(--dim)" }}>
                      criterios verificados ({pointsChars} características +{" "}
                      {pointsPerfs === 1
                        ? "el desempeño"
                        : `${pointsPerfs} desempeños`})
                    </span>
                  </p>
                  <p className="text-xs" style={{ color: "var(--dim)" }} aria-live="polite">
                    {saveError ? (
                      <span className="font-semibold" style={{ color: "var(--principal)" }}>
                        {saveError}
                      </span>
                    ) : saving ? (
                      "Guardando…"
                    ) : lastSavedAt ? (
                      `Guardado ${lastSavedAt.toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit" })}`
                    ) : (
                      "Tu avance se guarda solo al escribir"
                    )}
                  </p>
                </div>
                <div className="mt-2">
                  <ProgressBar
                    done={totals.done}
                    total={standard.totalPoints}
                    goalPct={standard.goalPct}
                  />
                </div>
                {standard.goalPct ? (
                <p className="mt-1.5 text-xs" style={{ color: "var(--dim)" }}>
                  {(() => {
                    const goal = goalPoints(standard.totalPoints, standard.goalPct);
                    const missing = goal - totals.done;
                    return missing > 0 ? (
                      <>
                        La marca es la meta del programa:{" "}
                        <strong style={{ color: "var(--principal)" }}>
                          {standard.goalPct}% ({goal} de {standard.totalPoints} puntos)
                        </strong>{" "}
                        — te faltan {missing}{" "}
                        {missing === 1 ? "punto" : "puntos"} para alcanzarla.
                      </>
                    ) : (
                      <>
                        <strong style={{ color: "var(--principal)" }}>
                          Meta del programa alcanzada:
                        </strong>{" "}
                        ya tienes el {standard.goalPct}% ({goal} de {standard.totalPoints}{" "}
                        puntos) que pide la acreditación.
                      </>
                    );
                  })()}
                </p>
                ) : null}

                {/* Selector de elemento: agrupación oficial del
                    estándar (Elemento 1 a 4). Cada botón dice
                    «Elemento N» en texto, con su avance por elemento;
                    sin insignia numérica duplicada ni descripción:
                    el nombre completo se lee al abrirlo. */}
                <div
                  className="mt-3 grid grid-cols-2 gap-1 rounded-[4px] p-1 lg:grid-cols-4"
                  style={{ backgroundColor: "var(--surface-alt)" }}
                  role="tablist"
                  aria-label="Elemento del estándar"
                >
                  {standard.elements.map((el) => {
                    const active = element === el.number;
                    const bucket = totals.byElement[el.number];
                    const done = bucket?.done ?? 0;
                    const total = bucket?.total ?? 0;
                    return (
                      <button
                        key={el.number}
                        role="tab"
                        aria-selected={active}
                        aria-label={`Elemento ${el.number}: ${el.name}. ${done} de ${total} verificadas`}
                        title={`Elemento ${el.number}: ${el.name}`}
                        onClick={() => selectElement(el.number)}
                        className="flex items-center justify-center gap-2 rounded-[3px] px-3 py-2 text-sm font-semibold transition-colors"
                        style={{
                          backgroundColor: active ? "var(--surface)" : "transparent",
                          color: active ? "var(--principal)" : "var(--dim)",
                          boxShadow: active ? "0 1px 3px rgba(0,0,0,0.12)" : "none",
                          minHeight: 44,
                        }}
                      >
                        {/* La palabra «Elemento N» y el conteo, sin
                            insignia numérica que duplique el número.
                            Sin descripción: el nombre completo del
                            elemento se lee en el encabezado de su
                            contenido al abrirlo y se conserva en el
                            tooltip y la etiqueta accesible del botón. */}
                        <span>Elemento {el.number}</span>
                        <span
                          className="text-xs font-normal"
                          style={{ fontFamily: "var(--font-mono)" }}
                          aria-label={`${done} de ${total} verificadas en el elemento ${el.number}`}
                        >
                          {done}/{total}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Tablero del elemento, en orden fijo de grupos:
                    primero los PRODUCTOS, después los DESEMPEÑOS (solo
                    si el elemento tiene), después «Conocimientos y AHV»
                    y al final el GLOSARIO. Entre cada grupo va el
                    separador vertical «|», para que los grupos no se
                    peguen entre sí. */}
                <nav className="mt-3 flex flex-wrap items-center gap-1.5" aria-label="Productos y demás criterios del elemento seleccionado">
                  {elementProducts.map((p, idx) => {
                    const pts = productPoints(p);
                    const active =
                      !guidePage && !glossaryPage && current?.id === p.id;
                    // Separador «|» entre el grupo de productos y el
                    // de desempeños: aparece justo antes del primer
                    // desempeño, solo cuando hay productos antes.
                    const groupSeparator =
                      p.isPerformance &&
                      idx > 0 &&
                      !elementProducts[idx - 1]?.isPerformance ? (
                        <span
                          aria-hidden="true"
                          className="mx-1 hidden h-7 w-px sm:block"
                          style={{ backgroundColor: "var(--border)" }}
                        />
                      ) : null;
                    if (p.isPerformance) {
                      // Los desempeños se distinguen en el tablero con
                      // su gama propia (--perf, verde azulado), su
                      // icono de ojo (se observan, no se documentan) y
                      // su etiqueta «Desempeño» en el nombre accesible:
                      // nunca solo por el color.
                      return (
                        <Fragment key={p.id}>
                          {groupSeparator}
                        <button
                          onClick={() => {
                            setGuidePage(false);
                            setGlossaryPage(false);
                            setProductId(p.id);
                          }}
                          aria-current={active ? "page" : undefined}
                          aria-label={`Desempeño ${p.id}: ${standard.performances[p.id]?.shortTitle ?? p.title}. Lo observa el evaluador; no es un documento. Avance: ${pts.done} de ${pts.total} verificados`}
                          title="Desempeño: lo observa el evaluador, no produce un documento"
                          className="flex items-center gap-1.5 rounded-[3px] border px-3 py-1.5 text-sm font-medium transition-colors"
                          style={{
                            borderColor: "var(--perf)",
                            backgroundColor: active ? "var(--perf)" : "var(--perf-soft)",
                            color: active ? "var(--on-fill)" : "var(--perf)",
                            minHeight: 36,
                          }}
                        >
                          <EyeIcon size={14} />
                          <span style={{ fontFamily: "var(--font-mono)", fontWeight: 700 }}>
                            {p.id}
                          </span>
                          <span
                            className="text-xs"
                            style={{
                              fontFamily: "var(--font-mono)",
                              color: active ? "var(--on-fill)" : "var(--dim)",
                            }}
                          >
                            {pts.done}/{pts.total}
                          </span>
                        </button>
                        </Fragment>
                      );
                    }
                    return (
                      <button
                        key={p.id}
                        onClick={() => {
                          setGuidePage(false);
                          setGlossaryPage(false);
                          setProductId(p.id);
                        }}
                        aria-current={active ? "page" : undefined}
                        className="rounded-[3px] border px-3 py-1.5 text-sm font-medium transition-colors"
                        style={{
                          borderColor: active ? "var(--accent)" : "var(--border)",
                          backgroundColor: active ? "var(--accent)" : "var(--surface)",
                          color: active ? "var(--on-fill)" : "var(--text)",
                          minHeight: 36,
                        }}
                      >
                        <span style={{ fontFamily: "var(--font-mono)", fontWeight: 700 }}>
                          {p.id}
                        </span>
                        <span
                          className="ml-2 text-xs"
                          style={{
                            fontFamily: "var(--font-mono)",
                            color: active
                              ? "var(--on-fill)"
                              : pts.done === pts.total && pts.total > 0
                                ? "var(--ok)"
                                : "var(--dim)",
                          }}
                        >
                          {pts.done}/{pts.total}
                        </span>
                      </button>
                    );
                  })}

                  {/* Separador + entrada ÚNICA de la guía dentro del
                      tablero: «Conocimientos y AHV» abre la página
                      agrupada del elemento con todas sus tarjetas.
                      Se distingue de los productos por color (relleno
                      Principal, la gama oscura del tema, frente al
                      índigo de acento de los productos), por su
                      etiqueta de texto y por sus iconos libro/estrella:
                      no depende solo del color. Su avance va aparte y
                      no se suma a los puntos del estándar. */}
                  <span
                    aria-hidden="true"
                    className="mx-1 hidden h-7 w-px sm:block"
                    style={{ backgroundColor: "var(--border)" }}
                  />
                  <button
                    onClick={() => {
                      setGlossaryPage(false);
                      setGuidePage(true);
                    }}
                    aria-current={guidePage ? "page" : undefined}
                    aria-label={`Conocimientos y AHV del elemento ${element}: página agrupada con los ${elementGuideItems.filter((i) => i.kind === "conocimiento").length} conocimientos y la actitud, hábito y valor del elemento. Avance de la guía en este elemento: ${elementGuideDone} de ${elementGuideItems.length} en cumple, contado aparte de los puntos del estándar`}
                    title="Guía de estudio y de trabajo del elemento: su avance se cuenta aparte y no se suma a los puntos del estándar"
                    className="flex items-center gap-2 rounded-[3px] border px-3 py-1.5 text-sm font-semibold transition-colors"
                    style={{
                      borderColor: "var(--principal)",
                      backgroundColor: guidePage
                        ? "var(--principal)"
                        : "var(--ref-soft)",
                      color: guidePage ? "var(--on-fill)" : "var(--principal)",
                      minHeight: 36,
                    }}
                  >
                    <GuideKindIcons
                      size={15}
                      color={guidePage ? "var(--on-fill)" : "var(--principal)"}
                    />
                    Conocimientos y AHV
                    <span
                      className="text-xs font-normal"
                      style={{
                        fontFamily: "var(--font-mono)",
                        color: guidePage ? "var(--on-fill)" : "var(--dim)",
                      }}
                    >
                      {elementGuideDone}/{elementGuideItems.length}
                    </span>
                  </button>

                  {/* Separador + entrada ÚNICA del glosario: una sola
                      característica en el tablero, al nivel de los
                      productos y de «Conocimientos y AHV», con icono
                      de libro abierto y su conteo de términos. Abre la
                      página agrupada del glosario del elemento (ya no
                      una fila de chips por término). Se distingue por
                      su borde punteado, su icono y su etiqueta. */}
                  <span
                    aria-hidden="true"
                    className="mx-1 hidden h-7 w-px sm:block"
                    style={{ backgroundColor: "var(--border)" }}
                  />
                  <button
                    onClick={() => {
                      setGuidePage(false);
                      setGlossaryPage(true);
                    }}
                    aria-current={glossaryPage ? "page" : undefined}
                    aria-label={`Glosario del elemento ${element}: página agrupada con los ${elementGlossary.length} términos oficiales del elemento y mi editor para agregar términos propios`}
                    title="Glosario oficial del elemento: referencia de consulta, no se evalúa; tu capa personal te deja agregar términos tuyos"
                    className="flex items-center gap-2 rounded-[3px] border border-dashed px-3 py-1.5 text-sm font-semibold transition-colors"
                    style={{
                      borderColor: glossaryPage ? "var(--accent)" : "var(--border)",
                      backgroundColor: glossaryPage ? "var(--accent)" : "transparent",
                      color: glossaryPage ? "var(--on-fill)" : "var(--dim)",
                      minHeight: 36,
                    }}
                  >
                    <BookOpenIcon size={15} />
                    Glosario
                    <span
                      className="text-xs font-normal"
                      style={{
                        fontFamily: "var(--font-mono)",
                        color: glossaryPage ? "var(--on-fill)" : "var(--dim)",
                      }}
                    >
                      {elementGlossary.length}
                    </span>
                  </button>
                </nav>
                </>) : null}
              </>
            )}
          </div>
        </div>
      </header>

      <div className="mx-auto w-full max-w-[1440px] px-4" style={{ paddingLeft: view === "visor" && currentProject && templateLoaded && panelOpen ? 336 : undefined, transition: "padding-left 340ms cubic-bezier(0.32, 0.72, 0, 1)" }}>
        {view === "visor" && currentProject && templateLoaded ? (
          <button
            type="button"
            onClick={() => setPanelOpen((v) => !v)}
            aria-label={panelOpen ? "Ocultar el panel de trabajo" : "Mostrar el panel de trabajo"}
            aria-expanded={panelOpen}
            title={panelOpen ? "Ocultar el panel" : "Mostrar el panel"}
            className="hidden md:flex items-center justify-center gap-1.5"
            style={{ position: "fixed", top: 84, left: panelOpen ? 301 : 16, zIndex: 41, height: 38, minWidth: 38, padding: panelOpen ? 0 : "0 14px 0 11px", borderRadius: 999, border: "1px solid var(--border)", backgroundColor: "var(--surface)", color: "var(--principal)", boxShadow: "0 10px 24px rgba(34,43,68,0.16), 0 2px 6px rgba(34,43,68,0.10)", transition: "left 340ms cubic-bezier(0.32, 0.72, 0, 1)", cursor: "pointer" }}
          >
            {panelOpen ? (
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M10 2.5 5 8l5 5.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
            ) : (
              <>
                <PanelIcon size={16} />
                <span className="text-xs font-bold">Panel</span>
              </>
            )}
          </button>
        ) : null}
        {view === "visor" && currentProject && templateLoaded ? (
          <div
            className="hidden md:block"
            style={{ position: "fixed", top: 72, bottom: 16, left: 16, width: 304, zIndex: 40, transform: panelOpen ? "translateX(0)" : "translateX(calc(-100% - 24px))", transition: "transform 340ms cubic-bezier(0.32, 0.72, 0, 1)", pointerEvents: panelOpen ? "auto" : "none" }}
            aria-hidden={!panelOpen}
          >
          <aside
            aria-label="Panel de trabajo"
            className="panel-scroll"
            style={{ borderRadius: 20, border: "1px solid var(--border)", backgroundColor: "var(--surface)", backgroundImage: "linear-gradient(160deg, var(--accent-soft), rgba(255,255,255,0) 55%)", boxShadow: "0 24px 48px rgba(34,43,68,0.14), 0 4px 14px rgba(34,43,68,0.08)", padding: 16, height: "100%", overflowY: "auto" }}
          >
            <div className="flex items-center justify-between gap-2">
              <p className="flex items-center gap-2">
                <span aria-hidden="true" className="flex items-center justify-center" style={{ width: 26, height: 26, borderRadius: 8, backgroundColor: "var(--accent)", color: "var(--on-fill)", boxShadow: "0 6px 14px rgba(34,43,68,0.18)" }}>
                  <PanelIcon size={15} />
                </span>
                <span className="text-[15px] font-bold" style={{ fontFamily: "var(--font-display)", color: "var(--principal)", letterSpacing: "0.01em" }}>
                  Panel de trabajo
                </span>
              </p>
            </div>

            {/* Cambiar de proyecto sin salir a la pantalla de proyectos */}
            <p className="mt-4 text-[11px] font-bold uppercase tracking-wider" style={{ color: "var(--dim)", fontFamily: "var(--font-mono)" }}>Proyectos</p>
            <div className="mt-1.5 flex flex-col gap-1">
              {projects.map((p) => {
                const active = p.id === currentProject.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => selectProject(p.id)}
                    aria-current={active ? "page" : undefined}
                    className="px-3 py-2 text-left transition-colors"
                    style={{
                      border: "1px solid transparent",
                      borderRadius: 12,
                      backgroundColor: active ? "var(--accent-soft)" : "transparent",
                      boxShadow: active ? "inset 3px 0 0 var(--accent)" : "none",
                      minHeight: 40,
                    }}
                  >
                    <span className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold leading-tight" style={{ color: "var(--principal)" }}>{p.name}</span>
                      <span className="flex-none rounded-full px-2 py-0.5 text-[10px] font-bold uppercase" style={{ fontFamily: "var(--font-mono)", letterSpacing: "0.06em", backgroundColor: "var(--accent-soft)", color: "var(--accent)" }}>{p.standardId}</span>
                    </span>
                    <span className="mt-0.5 block text-xs" style={{ color: "var(--dim)" }}>{p.org}</span>
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => setView("projects")}
                className="rounded-[3px] px-2.5 py-1.5 text-left text-[13px] font-semibold underline decoration-dotted underline-offset-2"
                style={{ color: "var(--accent)", minHeight: 32 }}
              >
                Ver todos los proyectos y estándares
              </button>
            </div>

            {/* Avance siempre a la vista */}
            <p className="mt-4 text-[11px] font-bold uppercase tracking-wider" style={{ color: "var(--dim)", fontFamily: "var(--font-mono)" }}>Avance</p>
            <p className="mt-1.5 text-sm">
              <span className="font-bold" style={{ fontFamily: "var(--font-mono)", color: "var(--principal)" }}>{totals.done} de {standard.totalPoints}</span>{" "}
              <span style={{ color: "var(--dim)" }}>criterios verificados</span>
            </p>
            <div className="mt-1.5">
              <ProgressBar done={totals.done} total={standard.totalPoints} goalPct={standard.goalPct} />
            </div>
            <p className="mt-2 text-xs leading-relaxed" style={{ color: "var(--dim)" }}>
              <span className="font-bold" style={{ fontFamily: "var(--font-mono)", color: "var(--accent)" }}>{standard.code} · Nivel {standard.level}</span>{" "}
              {standard.title}
            </p>

            {/* Buscador de productos e incisos por clave o texto */}
            <p className="mt-4 text-[11px] font-bold uppercase tracking-wider" style={{ color: "var(--dim)", fontFamily: "var(--font-mono)" }}>Buscar</p>
            <input
              type="search"
              value={panelQuery}
              onChange={(e) => setPanelQuery(e.target.value)}
              placeholder="Clave o texto: 2.1-e, menús…"
              aria-label="Buscar un producto por clave o por texto"
              className="mt-1.5 w-full px-3 py-2 text-sm outline-none"
              style={{ borderRadius: 12, border: "1px solid var(--border)", backgroundColor: "var(--surface-alt)", color: "var(--text)", minHeight: 40 }}
            />
            {panelQuery.trim() ? (
              <div className="mt-1.5 flex flex-col gap-1">
                {standard.products
                  .filter((p) => {
                    const q = panelQuery.trim().toLowerCase();
                    return p.id.toLowerCase().includes(q) || p.title.toLowerCase().includes(q);
                  })
                  .slice(0, 8)
                  .map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        const e = elementOfProduct(p);
                        if (e !== element) selectElement(e);
                        openProduct(p.id);
                      }}
                      className="px-3 py-1.5 text-left text-[13px]"
                      style={{ border: "1px solid transparent", borderRadius: 10, backgroundColor: "var(--surface-alt)", minHeight: 36 }}
                    >
                      <span className="font-bold" style={{ fontFamily: "var(--font-mono)", color: "var(--accent)" }}>{p.id}</span>{" "}
                      <span style={{ color: "var(--text)" }}>{p.isPerformance ? (standard.performances[p.id]?.shortTitle ?? p.title) : p.title}</span>
                    </button>
                  ))}
              </div>
            ) : null}

            {/* Elementos del estándar */}
            <p className="mt-4 text-[11px] font-bold uppercase tracking-wider" style={{ color: "var(--dim)", fontFamily: "var(--font-mono)" }}>Elementos</p>
            <div className="mt-1.5 flex flex-col gap-1">
              {standard.elements.map((el) => {
                const active = element === el.number;
                const bucket = totals.byElement[el.number];
                return (
                  <button
                    key={el.number}
                    type="button"
                    onClick={() => selectElement(el.number)}
                    aria-current={active ? "page" : undefined}
                    className="flex items-center justify-between gap-2 px-3 py-2 text-left transition-all"
                    style={{
                      border: "1px solid transparent",
                      borderRadius: 12,
                      backgroundColor: active ? "var(--accent)" : "var(--surface-alt)",
                      boxShadow: active ? "0 10px 22px rgba(34,43,68,0.18)" : "none",
                      color: active ? "var(--on-fill)" : "var(--text)",
                      minHeight: 44,
                    }}
                  >
                    <span className="min-w-0">
                      <span className="block text-[13px] font-semibold leading-tight">Elemento {el.number}</span>
                      <span className="block truncate text-xs" style={{ color: active ? "var(--on-fill)" : "var(--dim)" }}>{el.name}</span>
                    </span>
                    <span className="text-xs" style={{ fontFamily: "var(--font-mono)", color: active ? "var(--on-fill)" : "var(--dim)" }}>
                      {bucket?.done ?? 0}/{bucket?.total ?? 0}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Productos y desempeños del elemento activo */}
            <p className="mt-4 text-[11px] font-bold uppercase tracking-wider" style={{ color: "var(--dim)", fontFamily: "var(--font-mono)" }}>Elemento {element}: criterios</p>
            <div className="mt-1.5 flex flex-col gap-1">
              {elementProducts.map((p) => {
                const pts = productPoints(p);
                const active = !guidePage && !glossaryPage && current?.id === p.id;
                const complete = pts.total > 0 && pts.done === pts.total;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => openProduct(p.id)}
                    aria-current={active ? "page" : undefined}
                    className="px-3 py-2 text-left transition-colors"
                    style={{
                      border: "1px solid transparent",
                      borderRadius: 12,
                      backgroundColor: p.isPerformance ? (active ? "var(--perf)" : "var(--perf-soft)") : active ? "var(--accent-soft)" : "transparent",
                      boxShadow: active && !p.isPerformance ? "inset 3px 0 0 var(--accent)" : "none",
                      minHeight: 40,
                    }}
                  >
                    <span className="flex items-baseline justify-between gap-2">
                      <span className="font-bold" style={{ fontFamily: "var(--font-mono)", color: p.isPerformance ? (active ? "var(--on-fill)" : "var(--perf)") : "var(--accent)" }}>{p.id}</span>
                      <span className="text-xs" style={{ fontFamily: "var(--font-mono)", color: complete ? "var(--ok)" : "var(--dim)" }}>{pts.done}/{pts.total}{complete ? " ✓" : ""}</span>
                    </span>
                    <span className="mt-0.5 block text-[13px] leading-snug" style={{ color: p.isPerformance && active ? "var(--on-fill)" : "var(--text)" }}>
                      {p.isPerformance ? (standard.performances[p.id]?.shortTitle ?? p.title) : p.title}
                    </span>
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => { setGlossaryPage(false); setGuidePage(true); }}
                aria-current={guidePage ? "page" : undefined}
                className="px-3 py-2 text-left transition-colors"
                style={{ border: "1px solid transparent", borderRadius: 12, backgroundColor: guidePage ? "var(--principal)" : "var(--surface-alt)", color: guidePage ? "var(--on-fill)" : "var(--principal)", minHeight: 40 }}
              >
                <span className="text-[13px] font-semibold">Conocimientos y AHV</span>
                <span className="ml-2 text-xs" style={{ fontFamily: "var(--font-mono)", color: guidePage ? "var(--on-fill)" : "var(--dim)" }}>{elementGuideDone}/{elementGuideItems.length}</span>
              </button>
              <button
                type="button"
                onClick={() => { setGuidePage(false); setGlossaryPage(true); }}
                aria-current={glossaryPage ? "page" : undefined}
                className="px-3 py-2 text-left transition-colors"
                style={{ border: "1px solid transparent", borderRadius: 12, backgroundColor: glossaryPage ? "var(--accent)" : "var(--surface-alt)", color: glossaryPage ? "var(--on-fill)" : "var(--dim)", minHeight: 40 }}
              >
                <span className="text-[13px] font-semibold">Glosario</span>
                <span className="ml-2 text-xs" style={{ fontFamily: "var(--font-mono)" }}>{elementGlossary.length}</span>
              </button>
            </div>

            {/* Accesos de operación */}
            <p className="mt-4 text-[11px] font-bold uppercase tracking-wider" style={{ color: "var(--dim)", fontFamily: "var(--font-mono)" }}>Operación</p>
            <div className="mt-1.5 flex flex-col gap-1">
              <button
                type="button"
                onClick={() => setView("profiles")}
                className="px-3 py-2 text-left text-[13px] font-semibold transition-colors"
                style={{ border: "1px solid transparent", borderRadius: 12, backgroundColor: "var(--surface-alt)", color: "var(--text)", minHeight: 40 }}
              >
                Perfiles de estilo · {profileNameFor(currentProject)}
              </button>
            </div>
            <p className="mt-4 text-[11px] leading-relaxed" style={{ color: "var(--dim)" }}>
              El panel se puede ocultar con el botón flotante de su borde; el espacio de trabajo queda completo para lo que importa.
            </p>
          </aside>
          </div>
        ) : null}
        <main className="mx-auto w-full max-w-6xl min-w-0 pb-10">
        {view === "profiles" ? (
          <ProfilesPanel
            profiles={styleProfiles}
            projects={projects}
            isPending={profilesQuery.isPending}
            isError={profilesQuery.isError}
            onRetry={() => void profilesQuery.refetch()}
            onBack={() => setView("projects")}
          />
        ) : view === "projects" ? (
          <ProjectsView
            projects={projects}
            profiles={styleProfiles}
            isPending={projectsQuery.isPending}
            isError={projectsQuery.isError}
            onRetry={() => void projectsQuery.refetch()}
            selectedId={projectId}
            onOpen={selectProject}
            onExportProject={(p) => void exportProjectPdf(p)}
            onOpenProfiles={() => setView("profiles")}
            pdfBusyId={pdfBusyId}
          />
        ) : projectsQuery.isPending || projectId === null ? (
          <p className="py-12 text-center text-sm" style={{ color: "var(--dim)" }}>
            Cargando tus proyectos…
          </p>
        ) : progress.isPending ? (
          <p className="py-12 text-center text-sm" style={{ color: "var(--dim)" }}>
            Cargando tu avance…
          </p>
        ) : progress.isError ? (
          <div className="py-12 text-center">
            <p className="text-sm font-semibold" style={{ color: "var(--principal)" }}>
              No se pudo cargar tu avance guardado.
            </p>
            <button
              onClick={() => void progress.refetch()}
              className="mt-3 rounded-[3px] border px-4 py-2 text-sm font-medium"
              style={{ borderColor: "var(--border)", backgroundColor: "var(--surface)", minHeight: 40 }}
            >
              Reintentar
            </button>
          </div>
        ) : currentProject && !templateLoaded ? (
          <PendingTemplateView
            project={currentProject}
            standard={standard}
            onOpenProjects={() => setView("projects")}
          />
        ) : current && currentProject ? (
          guidePage ? (
            <GuidePageView
              key={`guidepage:${currentProject.id}:${element}`}
              items={elementGuideItems}
              element={element}
              elementName={getElementDef(element, standard.elements).name}
              products={standard.products}
              getDraft={getGuideDraft}
              onItemChange={(itemKey, patch, immediate) =>
                updateGuide(itemKey, patch, immediate)
              }
              onOpenProduct={openProduct}
              guideDone={guideTotals.done}
              guideTotal={guideTotals.total}
              pointsTotal={standard.totalPoints}
              goalPct={standard.goalPct}
            />
          ) : glossaryPage ? (
            <GlossaryPageView
              key={`glossarypage:${currentProject.id}:${element}`}
              terms={elementGlossary}
              element={element}
              elementName={getElementDef(element, standard.elements).name}
              pageDraft={getGuideDraft(`GLO${element}`)}
              onPageChange={(patch, immediate) =>
                updateGuide(`GLO${element}`, patch, immediate)
              }
            />
          ) : (
            <ProductView
              key={`${currentProject.id}:${current.id}`}
              projectId={currentProject.id}
              product={current}
              standard={standard}
              points={productPoints(current)}
              getDraft={getDraft}
              onCharChange={updateChar}
              getChecks={getChecks}
              getStatus={(key) => effectiveStatus(key)}
              onToggleCheck={toggleCheck}
              onToggleNoAplica={toggleNoAplica}
              getGuideDraft={getGuideDraft}
              onGuideChange={updateGuide}
              attachmentsFor={attachmentsFor}
              onFiles={handleFiles}
              onDeleteAttachment={handleDeleteAttachment}
              onExportPdf={() => void exportProductPdf(current)}
              onRestoredDraft={applyRestoredDraft}
              onOpenProduct={openProduct}
              pdfBusy={pdfBusyId === `product:${current.id}`}
              pdfDisabled={pdfBusyId !== null}
              profileName={profileNameFor(currentProject)}
            />
          )
        ) : null}
      </main>
      </div>

      <AttributionNote />
    </div>
  );
}


/* ————————————————— Proyecto en espera de plantilla —————————————————
   Vista honesta de un proyecto cuyo estándar está registrado pero cuya
   plantilla oficial aún no se carga (EC1830, EC1848). No muestra
   ningún producto, característica, requerimiento, guía ni glosario
   inventado, y no toma prestado nada del EC1836: el proyecto vive
   separado, con su identidad (nombre, organización, descripción y
   estándar), esperando a que su plantilla se cargue desde su PDF
   oficial para adoptarla sin perder nada. */

function PendingTemplateView(props: {
  project: ProjectInfo;
  standard: StandardDef;
  onOpenProjects: () => void;
}) {
  const { project, standard } = props;
  return (
    <div className="pt-6">
      <Eyebrow>{standard.code} · Nivel {standard.level} · Pendiente de plantilla</Eyebrow>
      <h2
        className="mt-2 text-2xl font-bold leading-tight"
        style={{ fontFamily: "var(--font-display)", color: "var(--principal)" }}
      >
        {project.name}
      </h2>
      {project.org ? (
        <p className="mt-1 text-sm" style={{ color: "var(--dim)" }}>{project.org}</p>
      ) : null}
      <p className="mt-3 max-w-3xl text-base font-semibold leading-relaxed" style={{ color: "var(--principal)" }}>
        {standard.title}
      </p>
      {project.description ? (
        <p className="mt-2 max-w-3xl text-sm leading-relaxed">{project.description}</p>
      ) : null}

      <section
        aria-label={`Estado del proyecto ${project.name}: en espera de plantilla del ${standard.code}`}
        className="mt-6 rounded-[3px] border border-dashed p-4 sm:p-5"
        style={{ borderColor: "var(--border)", backgroundColor: "var(--surface-alt)" }}
      >
        <p className="flex flex-wrap items-center gap-2">
          <span
            className="rounded-[3px] px-2 py-1 text-[11px] font-bold"
            style={{ fontFamily: "var(--font-mono)", backgroundColor: "var(--surface)", color: "var(--principal)", border: "1px solid var(--border)" }}
          >
            EN ESPERA DE PLANTILLA
          </span>
          <span className="text-sm font-semibold" style={{ color: "var(--principal)" }}>
            Este proyecto ya existe y es solo tuyo bajo el {standard.code}
          </span>
        </p>
        <div className="mt-3 flex flex-col gap-2 text-sm leading-relaxed" style={{ color: "var(--dim)" }}>
          <p>
            Todavía no cargamos la plantilla oficial de este estándar, así que aquí no hay
            productos, características ni criterios que llenar — y no vas a ver los del
            EC1836 mezclados en este proyecto.
          </p>
          <p>
            Cuando tengamos el PDF oficial del {standard.code}, su plantilla se cargará
            igual que se hizo con el EC1836 (elementos, productos y características) y
            este mismo proyecto la adoptará: conservará su nombre, su organización, su
            descripción y todo lo que entonces ya tenga guardado.
          </p>
          <p>
            El ejemplo es opcional por estándar: hoy solo el EC1836 tiene uno cargado.
            Este proyecto no lo necesita para existir.
          </p>
        </div>
        <button
          type="button"
          onClick={props.onOpenProjects}
          className="mt-4 rounded-[3px] border px-4 py-2 text-sm font-semibold"
          style={{ borderColor: "var(--border)", backgroundColor: "var(--surface)", color: "var(--text)", minHeight: 40 }}
        >
          Ir a Proyectos y estándares
        </button>
      </section>

      <section aria-label="Los 4 estándares de FUNDES registrados" className="mt-8">
        <Eyebrow>Estándares registrados</Eyebrow>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {STANDARDS.map((s) => {
            const loaded = isTemplateLoaded(s);
            const isMine = s.id === standard.id;
            return (
              <article
                key={s.id}
                className="rounded-[3px] border p-3"
                style={{ borderColor: isMine ? "var(--accent)" : "var(--border)", backgroundColor: "var(--surface)" }}
                aria-label={`Estándar ${s.code}: ${s.title}. ${loaded ? "Plantilla cargada" : "Pendiente de plantilla"}`}
              >
                <p className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-bold" style={{ fontFamily: "var(--font-mono)", color: "var(--accent)" }}>{s.code}</span>
                  <span className="text-xs" style={{ color: "var(--dim)" }}>Nivel {s.level}</span>
                  <span
                    className="ml-auto rounded-[3px] px-2 py-0.5 text-[11px] font-bold"
                    style={{ fontFamily: "var(--font-mono)", backgroundColor: loaded ? "var(--accent)" : "var(--surface-alt)", color: loaded ? "var(--on-fill)" : "var(--principal)", border: loaded ? undefined : "1px solid var(--border)" }}
                  >
                    {loaded ? "PLANTILLA CARGADA" : "PENDIENTE DE PLANTILLA"}
                  </span>
                </p>
                <p className="mt-1.5 text-sm leading-relaxed">{s.title}</p>
                {isMine ? (
                  <p className="mt-1 text-xs font-semibold" style={{ color: "var(--accent)" }}>El estándar de este proyecto</p>
                ) : null}
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}

/* ————————————————— Vista general de proyectos ————————————————— */

function ProjectsView(props: {
  projects: ProjectInfo[];
  profiles: StyleProfileInfo[];
  isPending: boolean;
  isError: boolean;
  onRetry: () => void;
  selectedId: string | null;
  onOpen: (id: string) => void;
  onExportProject: (p: ProjectInfo) => void;
  onOpenProfiles: () => void;
  pdfBusyId: string | null;
}) {
  const queryClient = useQueryClient();
  const [name, setName] = useState("");
  const [org, setOrg] = useState("");
  const [description, setDescription] = useState("");
  const [standardId, setStandardId] = useState<"ec1830" | "ec1835" | "ec1836" | "ec1848">("ec1836");
  const [filterStandard, setFilterStandard] = useState<string>("all");
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [eName, setEName] = useState("");
  const [eOrg, setEOrg] = useState("");
  const [eDescription, setEDescription] = useState("");
  const [eProfileId, setEProfileId] = useState("");
  const [editError, setEditError] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const profileNameOf = (p: ProjectInfo): string =>
    props.profiles.find((x) => x.id === p.profileId)?.name ??
    "Neutro profesional";

  const setProfileMutation = useMutation({
    mutationFn: async (args: { projectId: string; profileId: string }) =>
      await api.setProjectProfile(args),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["ec1836-projects"] });
    },
    onError: () => {
      setEditError("No se pudo asignar el perfil de estilo. Inténtalo de nuevo.");
    },
  });

  const createMutation = useMutation({
    mutationFn: async () =>
      await api.createProject({
        name: name.trim(),
        org: org.trim(),
        description: description.trim(),
        standardId,
      }),
    onSuccess: (created) => {
      setName("");
      setOrg("");
      setDescription("");
      setFormError(null);
      setShowCreateForm(false);
      void queryClient.invalidateQueries({ queryKey: ["ec1836-projects"] });
      props.onOpen(created.id);
    },
    onError: () => {
      setFormError("No se pudo crear el proyecto. Inténtalo de nuevo.");
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (args: { id: string; name: string; org: string; description: string }) =>
      await api.updateProject(args),
    onSuccess: () => {
      setEditingId(null);
      setEditError(null);
      void queryClient.invalidateQueries({ queryKey: ["ec1836-projects"] });
    },
    onError: () => {
      setEditError("No se pudo guardar. Inténtalo de nuevo.");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (projectId: string) =>
      await api.deleteProject({ projectId }),
    onSuccess: () => {
      setEditingId(null);
      setConfirmDeleteId(null);
      setEditError(null);
      void queryClient.invalidateQueries({ queryKey: ["ec1836-projects"] });
    },
    onError: () => {
      setEditError("No se pudo eliminar el proyecto. Inténtalo de nuevo.");
    },
  });

  const submitCreate = () => {
    if (!name.trim()) {
      setFormError("Ponle un nombre al proyecto para crearlo.");
      return;
    }
    setFormError(null);
    createMutation.mutate();
  };

  const startEdit = (p: ProjectInfo) => {
    setEditingId(p.id);
    setEName(p.name);
    setEOrg(p.org);
    setEDescription(p.description);
    setEProfileId(p.profileId);
    setEditError(null);
    setConfirmDeleteId(null);
  };

  const submitEdit = (p: ProjectInfo) => {
    if (!eName.trim()) {
      setEditError("El proyecto necesita un nombre.");
      return;
    }
    updateMutation.mutate({
      id: p.id,
      name: eName.trim(),
      org: eOrg.trim(),
      description: eDescription.trim(),
    });
    // La asignación de perfil va por su propia acción: es solo
    // presentación y no se mezcla con los datos del proyecto.
    if (eProfileId && eProfileId !== p.profileId) {
      setProfileMutation.mutate({ projectId: p.id, profileId: eProfileId });
    }
  };

  const inputStyle: CSSProperties = {
    borderColor: "var(--border)",
    backgroundColor: "var(--surface)",
    color: "var(--text)",
  };
  const inputClass =
    "w-full rounded-[3px] border px-3 py-2 text-sm outline-none transition-colors focus:border-[var(--accent)]";

  // Proyectos visibles: filtrados por estándar y ordenados por el orden
  // del registro (EC1830, EC1835, EC1836, EC1848) para que la lista se
  // lea agrupada por estándar. Ningún conteo se suma entre estándares.
  const standardOrder = new Map(STANDARDS.map((s, i) => [s.id, i]));
  const visibleProjects = props.projects
    .filter((pr) => filterStandard === "all" || pr.standardId === filterStandard)
    .slice()
    .sort((a, b) => (standardOrder.get(a.standardId) ?? 99) - (standardOrder.get(b.standardId) ?? 99));

  return (
    <div className="pt-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <Eyebrow>Estándares y proyectos</Eyebrow>
          <h2
            className="mt-1 text-2xl font-bold leading-tight"
            style={{ fontFamily: "var(--font-display)", color: "var(--principal)" }}
          >
            Tus proyectos
          </h2>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={props.onOpenProfiles}
            aria-label="Perfiles de estilo"
            title="Perfiles de estilo"
            className="flex items-center justify-center rounded-full border"
            style={{ borderColor: "var(--border)", backgroundColor: "var(--surface)", color: "var(--accent)", width: 40, height: 40 }}
          >
            <PaletteIcon size={19} />
          </button>
          <button
            type="button"
            onClick={() => setShowCreateForm((v) => !v)}
            aria-expanded={showCreateForm}
            aria-controls="new-project-form"
            className="rounded-[3px] px-4 py-2 text-sm font-semibold"
            style={{ backgroundColor: "var(--accent)", color: "var(--on-fill)", minHeight: 40 }}
          >
            {showCreateForm ? "Cerrar" : "＋ Nuevo proyecto"}
          </button>
        </div>
      </div>

      {/* ——— Nuevo proyecto (desplegable, nace cerrado) ——— */}
      {showCreateForm ? (
      <section
        id="new-project-form"
        aria-label="Crear un proyecto nuevo"
        className="mt-5 rounded-[3px] p-4"
        style={{ backgroundColor: "var(--surface-alt)" }}
      >
        <Eyebrow>Nuevo proyecto · primero elige el estándar</Eyebrow>
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          <div className="md:col-span-2">
            <label htmlFor="new-project-standard" className="text-sm font-semibold">
              1. Estándar *
            </label>
            <select
              {...FIELDS.createProject.standardId}
              id="new-project-standard"
              value={standardId}
              onChange={(e) => setStandardId(e.target.value as "ec1830" | "ec1835" | "ec1836" | "ec1848")}
              className={`${inputClass} mt-1`}
              style={inputStyle}
              aria-label="Estándar del proyecto nuevo: elige primero el estándar"
            >
              {STANDARDS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
            {(() => {
              const sel = getStandard(standardId);
              const loaded = isTemplateLoaded(sel);
              return (
                <p className="mt-1 text-xs leading-relaxed" style={{ color: "var(--dim)" }} aria-live="polite">
                  {loaded ? (
                    <>Bajo el {sel.code} el proyecto nace con su plantilla completa ({sel.totalPoints} puntos), vacía y en pendiente, lista para llenarse característica por característica.</>
                  ) : (
                    <>Bajo el {sel.code} el proyecto se crea igual y queda como proyecto distinto <strong style={{ color: "var(--principal)" }}>en espera de plantilla</strong>: sin criterios falsos. Cuando la plantilla de este estándar se cargue desde su PDF oficial, este proyecto la adoptará sin perder su identidad.</>
                  )}
                </p>
              );
            })()}
          </div>
          <div>
            <label htmlFor="new-project-name" className="text-sm font-semibold">
              2. Nombre del proyecto *
            </label>
            <input
              {...FIELDS.createProject.name}
              id="new-project-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ej. Mi próximo caso de certificación"
              className={`${inputClass} mt-1`}
              style={inputStyle}
            />
          </div>
          <div>
            <label htmlFor="new-project-org" className="text-sm font-semibold">
              Organización / cliente
            </label>
            <input
              {...FIELDS.createProject.org}
              id="new-project-org"
              value={org}
              onChange={(e) => setOrg(e.target.value)}
              placeholder="Ej. Nombre de la organización"
              className={`${inputClass} mt-1`}
              style={inputStyle}
            />
          </div>
          <div>
            <label htmlFor="new-project-desc" className="text-sm font-semibold">
              Descripción breve
            </label>
            <input
              {...FIELDS.createProject.description}
              id="new-project-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="De qué trata el proyecto, en una línea"
              className={`${inputClass} mt-1`}
              style={inputStyle}
            />
          </div>
          <p className="text-xs leading-relaxed md:col-span-2" style={{ color: "var(--dim)" }}>
            El proyecto nace con el perfil de estilo «Neutro profesional»
            (sin ninguna identidad particular). Puedes asignarle otro
            perfil al editar sus datos o desde «Perfiles de estilo», sin
            tocar su contenido.
          </p>
        </div>
        {formError ? (
          <p className="mt-3 text-sm font-semibold" style={{ color: "var(--principal)" }} role="alert">
            {formError}
          </p>
        ) : null}
        <button
          onClick={submitCreate}
          disabled={createMutation.isPending}
          className="mt-4 rounded-[3px] px-4 py-2 text-sm font-semibold transition-opacity disabled:opacity-60"
          style={{ backgroundColor: "var(--accent)", color: "var(--on-fill)", minHeight: 40 }}
        >
          {createMutation.isPending ? "Creando…" : "Crear proyecto"}
        </button>
      </section>
      ) : null}

      {/* ——— Lista de proyectos ——— */}
      {props.isPending ? (
        <p className="py-10 text-center text-sm" style={{ color: "var(--dim)" }}>
          Cargando tus proyectos…
        </p>
      ) : props.isError ? (
        <div className="py-10 text-center">
          <p className="text-sm font-semibold" style={{ color: "var(--principal)" }}>
            No se pudo cargar la lista de proyectos.
          </p>
          <button
            onClick={props.onRetry}
            className="mt-3 rounded-[3px] border px-4 py-2 text-sm font-medium"
            style={{ borderColor: "var(--border)", backgroundColor: "var(--surface)", minHeight: 40 }}
          >
            Reintentar
          </button>
        </div>
      ) : (
        <div className="mt-4">
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filtrar proyectos por estándar">
            <span className="text-sm font-semibold">Ver por estándar:</span>
            <button
              type="button"
              onClick={() => setFilterStandard("all")}
              aria-pressed={filterStandard === "all"}
              className="rounded-[3px] border px-3 py-1.5 text-sm font-semibold"
              style={{ borderColor: filterStandard === "all" ? "var(--accent)" : "var(--border)", backgroundColor: filterStandard === "all" ? "var(--accent)" : "var(--surface)", color: filterStandard === "all" ? "var(--on-fill)" : "var(--text)", minHeight: 36 }}
            >
              Todos
            </button>
            {STANDARDS.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setFilterStandard(s.id)}
                aria-pressed={filterStandard === s.id}
                aria-label={`Ver solo los proyectos del ${s.code}`}
                className="rounded-[3px] border px-3 py-1.5 text-sm font-semibold"
                style={{ borderColor: filterStandard === s.id ? "var(--accent)" : "var(--border)", backgroundColor: filterStandard === s.id ? "var(--accent)" : "var(--surface)", color: filterStandard === s.id ? "var(--on-fill)" : "var(--text)", minHeight: 36, fontFamily: "var(--font-mono)" }}
              >
                {s.code}
              </button>
            ))}
          </div>
          {visibleProjects.length === 0 ? (
            <p className="mt-4 rounded-[3px] border border-dashed p-4 text-sm leading-relaxed" style={{ borderColor: "var(--border)", color: "var(--dim)" }}>
              {props.projects.length === 0
                ? "Todavía no tienes proyectos. Crea el primero con el botón «＋ Nuevo proyecto»."
                : "No tienes proyectos bajo este estándar todavía. Puedes crear uno con el botón «＋ Nuevo proyecto» eligiendo ese estándar."}
            </p>
          ) : null}
          {visibleProjects.map((p, idx, arr) => {
            const std = getStandard(p.standardId);
            const loaded = isTemplateLoaded(std);
            const isOpen = props.selectedId === p.id;
            const editing = editingId === p.id;
            const showGroupHeading = idx === 0 || arr[idx - 1]?.standardId !== p.standardId;
            const groupCount = arr.filter((x) => x.standardId === p.standardId).length;
            return (
              <Fragment key={p.id}>
              {showGroupHeading ? (
                <h3
                  className="mt-6 flex flex-wrap items-baseline gap-x-3 gap-y-1 border-b pb-2"
                  style={{ borderColor: "var(--border)", fontFamily: "var(--font-display)", color: "var(--principal)" }}
                >
                  <span className="text-base font-bold" style={{ fontFamily: "var(--font-mono)", color: "var(--accent)" }}>{std.code}</span>
                  <span className="text-base font-semibold">{std.title}</span>
                  <span className="text-xs font-normal" style={{ color: "var(--dim)", fontFamily: "var(--font-mono)" }}>
                    Nivel {std.level} · {loaded ? "Plantilla cargada" : "Pendiente de plantilla"} · {groupCount} {groupCount === 1 ? "proyecto" : "proyectos"}
                  </span>
                </h3>
              ) : null}
              <article
                key={p.id}
                data-proj={p.color}
                className="mt-4 overflow-hidden rounded-[3px] border"
                style={{ borderColor: "var(--proj)", backgroundColor: "var(--surface)" }}
                aria-label={`Proyecto ${p.name}`}
              >
                {/* Identidad del proyecto: banda superior en su tinte y
                    encabezado con el fondo suave del mismo tinte, para
                    distinguirlo de un vistazo sin leer. Nombre,
                    estándar y avance siguen como texto. */}
                <div aria-hidden="true" style={{ height: 8, backgroundColor: "var(--proj)" }} />
                <div className="p-4" style={{ backgroundColor: "var(--proj-soft)" }}>
                <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_auto]">
                  <div className="min-w-0">
                    <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span
                        className="text-xs font-bold"
                        style={{ fontFamily: "var(--font-mono)", color: "var(--accent)" }}
                      >
                        {std.code}
                      </span>
                      {loaded ? (
                        <span
                          className="flex items-center gap-1.5 text-xs"
                          style={{ fontFamily: "var(--font-mono)", color: "var(--dim)" }}
                        >
                          <IconoEvolucion size={14} />
                          {p.verified} de {std.totalPoints} criterios verificados
                        </span>
                      ) : (
                        <span
                          className="rounded-[3px] px-2 py-0.5 text-[11px] font-bold"
                          style={{ fontFamily: "var(--font-mono)", backgroundColor: "var(--surface-alt)", color: "var(--principal)", border: "1px solid var(--border)" }}
                        >
                          EN ESPERA DE PLANTILLA
                        </span>
                      )}
                      {isOpen ? (
                        <span
                          className="rounded-[3px] px-2 py-0.5 text-xs font-bold"
                          style={{
                            fontFamily: "var(--font-mono)",
                            backgroundColor: "var(--accent)",
                            color: "var(--on-fill)",
                          }}
                        >
                          ABIERTO
                        </span>
                      ) : null}
                    </p>
                    <h3
                      className="mt-1 text-lg font-semibold leading-snug"
                      style={{ fontFamily: "var(--font-display)", color: "var(--principal)" }}
                    >
                      {p.name}
                    </h3>
                    {p.org ? (
                      <p className="text-sm" style={{ color: "var(--dim)" }}>
                        {p.org}
                      </p>
                    ) : null}
                    {p.description ? (
                      <p className="mt-1 text-sm leading-relaxed">{p.description}</p>
                    ) : null}
                    <p className="mt-1 text-xs" style={{ color: "var(--dim)" }}>
                      Perfil de estilo:{" "}
                      <span className="font-semibold" style={{ color: "var(--text)" }}>
                        {profileNameOf(p)}
                      </span>{" "}
                      — solo cambia la presentación de su PDF.
                    </p>
                    {loaded ? (
                      <div className="mt-2 max-w-md">
                        <ProgressBar done={p.verified} total={std.totalPoints} height={6} />
                      </div>
                    ) : (
                      <p className="mt-2 max-w-xl text-xs leading-relaxed" style={{ color: "var(--dim)" }}>
                        Proyecto distinto bajo el {std.code}: sin avance todavía porque su plantilla oficial aún no se carga. No comparte textos ni conteos con ningún otro estándar.
                      </p>
                    )}
                  </div>
                  <div className="flex items-start gap-2">
                    <button
                      onClick={() => props.onOpen(p.id)}
                      aria-label={`Abrir el proyecto ${p.name}`}
                      title="Abrir el proyecto"
                      className="flex items-center justify-center"
                      style={{ backgroundColor: "var(--accent)", color: "var(--on-fill)", width: 40, height: 40, borderRadius: 12, boxShadow: "0 8px 18px rgba(34,43,68,0.20)" }}
                    >
                      <OpenIcon size={19} />
                    </button>
                    {loaded ? (
                    <button
                      onClick={() => props.onExportProject(p)}
                      disabled={props.pdfBusyId !== null}
                      aria-label={`Descargar el PDF del proyecto ${p.name} completo, solo con mi contenido`}
                      title={props.pdfBusyId === `project:${p.id}` ? "Generando el PDF…" : "Descargar el PDF del proyecto"}
                      className="flex items-center justify-center border transition-opacity disabled:opacity-60"
                      style={{
                        borderColor: "var(--border)",
                        backgroundColor: "var(--surface)",
                        color: "var(--accent)",
                        width: 40,
                        height: 40,
                        borderRadius: 12,
                      }}
                    >
                      <PdfFileIcon size={18} />
                    </button>
                    ) : null}
                    <button
                      onClick={() => (editing ? setEditingId(null) : startEdit(p))}
                      aria-expanded={editing}
                      aria-label={`Editar los datos del proyecto ${p.name}`}
                      title="Editar datos"
                      className="flex items-center justify-center border"
                      style={{
                        borderColor: "var(--border)",
                        backgroundColor: "var(--surface)",
                        color: "var(--text)",
                        width: 40,
                        height: 40,
                        borderRadius: 12,
                      }}
                    >
                      <PencilIcon size={17} />
                    </button>
                  </div>
                </div>
                </div>

                {editing ? (
                  <div className="grid gap-3 px-4 pb-4 pt-4 md:grid-cols-3">
                    <div>
                      <label htmlFor={`edit-name-${p.id}`} className="text-sm font-semibold">
                        Nombre *
                      </label>
                      <input
                        {...FIELDS.updateProject.name}
                        id={`edit-name-${p.id}`}
                        value={eName}
                        onChange={(e) => setEName(e.target.value)}
                        className={`${inputClass} mt-1`}
                        style={inputStyle}
                      />
                    </div>
                    <div>
                      <label htmlFor={`edit-org-${p.id}`} className="text-sm font-semibold">
                        Organización / cliente
                      </label>
                      <input
                        {...FIELDS.updateProject.org}
                        id={`edit-org-${p.id}`}
                        value={eOrg}
                        onChange={(e) => setEOrg(e.target.value)}
                        className={`${inputClass} mt-1`}
                        style={inputStyle}
                      />
                    </div>
                    <div>
                      <label htmlFor={`edit-desc-${p.id}`} className="text-sm font-semibold">
                        Descripción breve
                      </label>
                      <input
                        {...FIELDS.updateProject.description}
                        id={`edit-desc-${p.id}`}
                        value={eDescription}
                        onChange={(e) => setEDescription(e.target.value)}
                        className={`${inputClass} mt-1`}
                        style={inputStyle}
                      />
                    </div>
                    <div>
                      <label htmlFor={`edit-profile-${p.id}`} className="text-sm font-semibold">
                        Perfil de estilo (solo presentación)
                      </label>
                      <select
                        {...FIELDS.setProjectProfile.profileId}
                        id={`edit-profile-${p.id}`}
                        value={eProfileId}
                        onChange={(e) => setEProfileId(e.target.value)}
                        className={`${inputClass} mt-1`}
                        style={inputStyle}
                        aria-label={`Perfil de estilo del proyecto ${p.name}: cambiarlo no modifica su contenido`}
                      >
                        {props.profiles.map((pr) => (
                          <option key={pr.id} value={pr.id}>
                            {pr.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    {editError ? (
                      <p className="text-sm font-semibold md:col-span-3" style={{ color: "var(--principal)" }} role="alert">
                        {editError}
                      </p>
                    ) : null}
                    <div className="flex gap-2 md:col-span-3">
                      <button
                        onClick={() => submitEdit(p)}
                        disabled={updateMutation.isPending}
                        className="rounded-[3px] px-4 py-2 text-sm font-semibold transition-opacity disabled:opacity-60"
                        style={{ backgroundColor: "var(--accent)", color: "var(--on-fill)", minHeight: 40 }}
                      >
                        {updateMutation.isPending ? "Guardando…" : "Guardar cambios"}
                      </button>
                      <button
                        onClick={() => setEditingId(null)}
                        className="rounded-[3px] border px-4 py-2 text-sm font-semibold"
                        style={{
                          borderColor: "var(--border)",
                          backgroundColor: "var(--surface)",
                          color: "var(--text)",
                          minHeight: 40,
                        }}
                      >
                        Cancelar
                      </button>
                    </div>
                    <div className="md:col-span-3 border-t pt-3" style={{ borderColor: "var(--border)" }}>
                      {confirmDeleteId === p.id ? (
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-sm font-semibold" style={{ color: "var(--principal)" }} role="alert">
                            Se eliminará el proyecto y todo su contenido: textos, verificaciones, historial y adjuntos. Esta acción no se puede deshacer.
                          </p>
                          <button
                            onClick={() => deleteMutation.mutate(p.id)}
                            disabled={deleteMutation.isPending}
                            className="rounded-[3px] px-4 py-2 text-sm font-semibold transition-opacity disabled:opacity-60"
                            style={{ backgroundColor: "var(--principal)", color: "var(--on-fill)", minHeight: 40 }}
                          >
                            {deleteMutation.isPending ? "Eliminando…" : "Sí, eliminar proyecto"}
                          </button>
                          <button
                            onClick={() => setConfirmDeleteId(null)}
                            className="rounded-[3px] border px-4 py-2 text-sm font-semibold"
                            style={{
                              borderColor: "var(--border)",
                              backgroundColor: "var(--surface)",
                              color: "var(--text)",
                              minHeight: 40,
                            }}
                          >
                            Cancelar
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => setConfirmDeleteId(p.id)}
                          className="text-sm font-semibold underline"
                          style={{ color: "var(--principal)" }}
                        >
                          Eliminar este proyecto
                        </button>
                      )}
                    </div>
                  </div>
                ) : null}
              </article>
              </Fragment>
            );
          })}
        </div>
      )}

      {/* ——— Registro de estándares de FUNDES (referencia, debajo de los proyectos) ——— */}
      <section aria-label="Registro de los 4 estándares de FUNDES" className="mt-10 border-t pt-6" style={{ borderColor: "var(--border)" }}>
        <Eyebrow>Referencia · Los 4 estándares de FUNDES</Eyebrow>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {STANDARDS.map((s) => {
            const loaded = isTemplateLoaded(s);
            const count = props.projects.filter((pr) => pr.standardId === s.id).length;
            return (
              <article
                key={s.id}
                className="rounded-[3px] border p-3"
                style={{ borderColor: "var(--border)", backgroundColor: "var(--surface)" }}
                aria-label={`Estándar ${s.code}, nivel ${s.level}: ${s.title}. ${loaded ? "Plantilla cargada" : "Pendiente de plantilla"}. ${count} ${count === 1 ? "proyecto" : "proyectos"} bajo este estándar`}
              >
                <p className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-bold" style={{ fontFamily: "var(--font-mono)", color: "var(--accent)" }}>{s.code}</span>
                  <span className="text-xs" style={{ color: "var(--dim)" }}>Nivel {s.level}</span>
                  <span
                    className="ml-auto rounded-[3px] px-2 py-0.5 text-[11px] font-bold"
                    style={{ fontFamily: "var(--font-mono)", backgroundColor: loaded ? "var(--accent)" : "var(--surface-alt)", color: loaded ? "var(--on-fill)" : "var(--principal)", border: loaded ? undefined : "1px solid var(--border)" }}
                  >
                    {loaded ? "PLANTILLA CARGADA" : "PENDIENTE DE PLANTILLA"}
                  </span>
                </p>
                <p className="mt-1.5 text-sm leading-relaxed">{s.title}</p>
                <p className="mt-1 text-xs" style={{ color: "var(--dim)", fontFamily: "var(--font-mono)" }}>
                  {count} {count === 1 ? "proyecto" : "proyectos"} · {loaded ? `${s.totalPoints} puntos en su plantilla` : "sin plantilla cargada todavía"}
                </p>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}

/* ————————————————— Vista de un producto ————————————————— */

type SpellGroupData =
  ApiResponse<typeof api, "checkSpelling">["groups"][number];
type SpellFindingData = SpellGroupData["findings"][number];

function ProductView(props: {
  projectId: string;
  product: ProductDef;
  standard: StandardDef;
  points: { done: number; total: number };
  getDraft: (key: string) => CharDraft;
  onCharChange: (
    key: string,
    prodId: string,
    patch: Partial<CharDraft>,
    immediate: boolean,
  ) => void;
  /** Listas de verificación activables: palomitas por característica,
      su estado derivado y el control discreto de «No aplica». */
  getChecks: (key: string) => CharChecks;
  getStatus: (key: string) => Status;
  onToggleCheck: (
    key: string,
    prodId: string,
    itemIndex: number,
    checked: boolean,
  ) => void;
  onToggleNoAplica: (key: string, prodId: string, mark: boolean) => void;
  /** Capa de guía: guarda las marcas por criterio de la guía de
      observación de los desempeños (clave «<desempeño>-<n>»). */
  getGuideDraft: (itemKey: string) => GuideDraft;
  onGuideChange: (
    itemKey: string,
    patch: Partial<GuideDraft>,
    immediate: boolean,
  ) => void;
  attachmentsFor: (scope: "char" | "product", refKey: string) => AttachmentInfo[];
  onFiles: (files: File[], scope: "char" | "product", refKey: string) => void;
  onDeleteAttachment: (item: AttachmentInfo) => void;
  onExportPdf: () => void;
  /** Sincroniza el borrador local tras restaurar una versión del
      historial de un inciso (el servidor ya guardó la restauración). */
  onRestoredDraft: (key: string, draft: CharDraft) => void;
  onOpenProduct: (id: string) => void;
  pdfBusy: boolean;
  pdfDisabled: boolean;
  /** Nombre del perfil de estilo del proyecto (para las etiquetas
      de los botones de PDF: el documento sale con ese perfil). */
  profileName: string;
}) {
  const p = props.product;

  // ——— Revisión ortográfica del producto ———
  // Vive en la característica de forma (su inciso exige el documento
  // «sin errores ortográficos»), pero corre sobre el texto del usuario
  // de TODAS las características del producto. El motor es
  // determinista y vive en el servidor; la revisión no modifica
  // ningún texto: solo «Aplicar sugerencia» escribe, una ocurrencia
  // a la vez, y tras aplicar se vuelve a correr para refrescar los
  // hallazgos con sus posiciones nuevas.
  const [spellGroups, setSpellGroups] = useState<SpellGroupData[] | null>(
    null,
  );
  const [spellDismissed, setSpellDismissed] = useState<ReadonlySet<string>>(
    new Set(),
  );
  const [spellFailed, setSpellFailed] = useState(false);

  const spellMutation = useMutation({
    mutationFn: async (items: { charKey: string; text: string }[]) =>
      await api.checkSpelling({ projectId: props.projectId, items }),
    onSuccess: (data) => {
      setSpellGroups(data.groups);
      setSpellFailed(false);
    },
    onError: () => {
      setSpellFailed(true);
    },
  });

  const whitelistMutation = useMutation({
    mutationFn: async (word: string) =>
      await api.addSpellWhitelistWord({
        projectId: props.projectId,
        word,
      }),
    onError: () => {
      setSpellFailed(true);
    },
  });

  const buildSpellItems = (override?: { key: string; text: string }) =>
    p.chars.map((c) => {
      const k = charKey(p.id, c.letter);
      return {
        charKey: k,
        text:
          override && override.key === k
            ? override.text
            : props.getDraft(k).myText,
      };
    });

  const runSpellCheck = (override?: { key: string; text: string }) => {
    setSpellDismissed(new Set());
    spellMutation.mutate(buildSpellItems(override));
  };

  const findingId = (key: string, f: SpellFindingData) =>
    `${key}|${f.kind}|${f.start}|${f.word}`;

  const applySuggestion = (
    key: string,
    f: SpellFindingData,
    suggestion: string,
  ) => {
    const text = props.getDraft(key).myText;
    if (f.start < 0 || f.start > f.end || f.end > text.length) return;
    const newText = text.slice(0, f.start) + suggestion + text.slice(f.end);
    props.onCharChange(key, p.id, { myText: newText }, true);
    runSpellCheck({ key, text: newText });
  };

  const markWordCorrect = (word: string) => {
    whitelistMutation.mutate(word, {
      onSuccess: () => runSpellCheck(),
    });
  };

  const spellVisibleGroups: SpellGroupData[] = (spellGroups ?? [])
    .map((g) => ({
      charKey: g.charKey,
      findings: g.findings.filter(
        (f) => !spellDismissed.has(findingId(g.charKey, f)),
      ),
    }))
    .filter((g) => g.findings.length > 0);
  const spellTotal = spellVisibleGroups.reduce(
    (n, g) => n + g.findings.length,
    0,
  );
  const hasAnyText = p.chars.some(
    (c) => props.getDraft(charKey(p.id, c.letter)).myText.trim() !== "",
  );

  return (
    <div className="pt-5">
      {/* Encabezado del producto */}
      <p className="flex items-center gap-2">
        <ElementIcon element={p.element} size={18} />
        <Eyebrow>{p.element}</Eyebrow>
      </p>
      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-2">
        <SlantBadge text={p.id} width={52} />
        <h2
          className="min-w-0 flex-1 text-2xl font-bold leading-tight"
          style={{ fontFamily: "var(--font-display)", color: "var(--principal)" }}
        >
          {p.title}
        </h2>
        <span
          className="text-sm"
          style={{ color: "var(--dim)", fontFamily: "var(--font-mono)" }}
        >
          {props.points.done} de {props.points.total} verificadas
        </span>
        {/* Un desempeño NO tiene PDF: no es un producto ni un
            documento; lo observa el evaluador. */}
        {p.isPerformance ? null : (
          <button
            onClick={props.onExportPdf}
            disabled={props.pdfDisabled}
            aria-label={`Descargar el PDF del producto ${p.id} con mi contenido, con el perfil de estilo ${props.profileName}`}
            className="rounded-[3px] border px-3 py-1.5 text-sm font-semibold transition-opacity disabled:opacity-60"
            style={{
              borderColor: "var(--border)",
              backgroundColor: "var(--surface)",
              color: "var(--accent)",
              minHeight: 36,
            }}
          >
            {props.pdfBusy ? "Generando PDF…" : "PDF del producto"}
          </button>
        )}
      </div>
      <div className="mt-3 max-w-xl">
        <ProgressBar done={props.points.done} total={props.points.total} height={6} />
      </div>

      {/* La vista del producto va directo a sus características. */}
      {p.isPerformance ? (
        <PerformanceRow
          product={p}
          info={props.standard.performances[p.id]}
          req={props.standard.requirements[p.id]}
          products={props.standard.products}
          draft={props.getDraft(p.id)}
          onChange={(patch, immediate) =>
            props.onCharChange(p.id, p.id, patch, immediate)
          }
          getGuideDraft={props.getGuideDraft}
          onGuideChange={props.onGuideChange}
          onOpenProduct={props.onOpenProduct}
        />
      ) : (
        <div className="mt-8 flex flex-col gap-8">
          {p.chars.map((c) => {
            const key = charKey(p.id, c.letter);
            const isFormChar = c.isForm === true;
            return (
              <Fragment key={key}>
                <CharRow
                  projectId={props.projectId}
                  onRestored={(draft) => props.onRestoredDraft(key, draft)}
                  product={p}
                  letter={c.letter}
                  text={c.text}
                  isKey={c.isKey === true}
                  isForm={isFormChar}
                  req={props.standard.requirements[key]}
                  standardCode={props.standard.code}
                  exampleBlocks={SHOW_REFERENCE_EXAMPLE && props.standard.hasExample ? (EXAMPLE_REF[key] ?? []) : null}
                  draft={props.getDraft(key)}
                  onChange={(patch, immediate) =>
                    props.onCharChange(key, p.id, patch, immediate)
                  }
                  status={props.getStatus(key)}
                  checks={props.getChecks(key)}
                  onToggleCheck={(itemIndex, checked) =>
                    props.onToggleCheck(key, p.id, itemIndex, checked)
                  }
                  onToggleNoAplica={(mark) =>
                    props.onToggleNoAplica(key, p.id, mark)
                  }
                  attachments={props.attachmentsFor("char", key)}
                  onFiles={(files) => props.onFiles(files, "char", key)}
                  onDeleteAttachment={props.onDeleteAttachment}
                  spellCheck={
                    isFormChar
                      ? {
                          busy: spellMutation.isPending,
                          onRun: () => runSpellCheck(),
                        }
                      : undefined
                  }
                />
                {isFormChar && spellGroups !== null ? (
                  <SpellCheckPanel
                    productId={p.id}
                    groups={spellVisibleGroups}
                    total={spellTotal}
                    hasAnyText={hasAnyText}
                    charTitleOf={(k) => {
                      const ch = p.chars.find(
                        (x) => charKey(p.id, x.letter) === k,
                      );
                      return ch ? ch.text : "";
                    }}
                    busy={spellMutation.isPending || whitelistMutation.isPending}
                    onDismiss={(id) =>
                      setSpellDismissed((prev) => new Set(prev).add(id))
                    }
                    findingId={findingId}
                    onApply={applySuggestion}
                    onWhitelist={markWordCorrect}
                    onClose={() => setSpellGroups(null)}
                  />
                ) : null}
                {isFormChar && spellFailed ? (
                  <p className="text-sm" style={{ color: "var(--dim)" }} role="alert">
                    La revisión ortográfica no pudo completarse. Inténtalo de
                    nuevo.
                  </p>
                ) : null}
              </Fragment>
            );
          })}
        </div>
      )}

      {/* Cierre del producto: al llegar al final del recorrido, el
          paso natural de término es imprimirlo. Es el MISMO PDF de
          la cabecera (mismo exportador, mismo contenido), ofrecido
          aquí abajo para no tener que volver arriba. Aparece
          siempre, completo o no; si todas sus características están
          en «Cumple», se acompaña de la marca «Producto completo».
          Un desempeño no entra: no es un documento y no tiene PDF. */}
      {p.isPerformance ? null : (
        <div
          className="mt-10 flex flex-wrap items-center gap-x-4 gap-y-3 border-t pt-6"
          style={{ borderColor: "var(--border)" }}
        >
          <button
            type="button"
            onClick={props.onExportPdf}
            disabled={props.pdfDisabled}
            aria-label={`Imprimir el producto ${p.id}: descargar su PDF con mi contenido, con el perfil de estilo ${props.profileName}`}
            className="flex items-center gap-2 rounded-[3px] px-4 py-2 text-sm font-semibold transition-opacity disabled:opacity-60"
            style={{
              backgroundColor: "var(--accent)",
              color: "var(--on-fill)",
              minHeight: 40,
            }}
          >
            <PdfFileIcon size={16} />
            {props.pdfBusy ? "Generando PDF…" : "Imprimir producto"}
          </button>
          {props.points.total > 0 &&
          props.points.done === props.points.total ? (
            <p
              className="flex items-center gap-1.5 text-sm font-semibold"
              style={{ color: "var(--principal)" }}
            >
              <CheckIcon size={15} />
              Producto completo: ninguna de sus {props.points.total}{" "}
              {props.points.total === 1
                ? "característica queda"
                : "características queda"}{" "}
              pendiente.
            </p>
          ) : (
            <p className="text-sm" style={{ color: "var(--dim)" }}>
              {props.points.done} de {props.points.total} características
              verificadas en este producto.
            </p>
          )}
        </div>
      )}
    </div>
  );
}

/* ————————————————— Criterios no-producto: guía y glosario —————————————————
   Conocimientos, AHV, el desempeño en su ficha de guía y los términos
   del glosario comparten el mismo modelo de tarjeta:
   - El contenido OFICIAL del estándar es FIJO: se muestra en vista
     previa, renderizado, y no se edita desde la interfaz.
   - La página agrupada «Conocimientos y AHV» ya NO tiene capa
     personal: es de consulta, con el contenido oficial fijo y solo
     el ESTADO de cada tarjeta marcable en su encabezado (las filas
     «PAG<n>» guardadas antes quedan intactas en guide_progress;
     solo se retiró su interfaz). La página agrupada del glosario
     SÍ conserva su capa personal por página (clave «GLO<n>»: sus
     agregados propios al glosario del elemento), guardada por
     proyecto en guide_progress y separada de lo oficial.
   Doble propósito: GUÍA DE ESTUDIO para la certificación (qué pide el
   estándar y a qué nivel) y GUÍA DE TRABAJO para sus proyectos
   (registrar cómo lo cumple). Su avance va aparte de los 84 puntos. */

/** Rótulo pequeño de sección dentro de los paneles de la guía. */
function PanelLabel(props: { children: ReactNode }) {
  return (
    <p
      className="text-xs font-bold uppercase"
      style={{
        fontFamily: "var(--font-mono)",
        letterSpacing: "0.05em",
        color: "var(--dim)",
      }}
    >
      {props.children}
    </p>
  );
}

/** Chips «Se observa en»: saltan al producto donde el criterio se evidencia. */
function ObservedInChips(props: {
  productIds: string[];
  products: ProductDef[];
  onOpenProduct: (id: string) => void;
}) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {props.productIds.map((id) => {
        const p = props.products.find((x) => x.id === id);
        if (!p) return null;
        return (
          <button
            key={id}
            type="button"
            onClick={() => props.onOpenProduct(id)}
            aria-label={`Abrir el producto ${id}: ${p.title}`}
            className="flex items-center gap-2 rounded-[3px] border px-2.5 py-1.5 text-sm font-medium transition-colors"
            style={{
              borderColor: "var(--border)",
              backgroundColor: "var(--surface)",
              color: "var(--text)",
              minHeight: 36,
            }}
          >
            <span
              style={{ fontFamily: "var(--font-mono)", fontWeight: 700, color: "var(--accent)" }}
            >
              {id}
            </span>
            <span className="max-w-[240px] truncate text-xs" style={{ color: "var(--dim)" }}>
              {p.title}
            </span>
          </button>
        );
      })}
    </div>
  );
}

/* ————————————————— Página agrupada «Conocimientos y AHV» —————————————————
   Una sola página por elemento: son pocos criterios (máximo 6
   conocimientos) y la AHV es una sola, así que en vez de una vista por
   criterio, la página apila TODAS las tarjetas del elemento en orden —
   primero los conocimientos, al final la AHV — para repasar el
   elemento completo como una lección. Cada tarjeta conserva su estado
   y su capa personal (mismas claves y mismo guardado en
   guide_progress); el avance de la guía sigue aparte de los 84 puntos.
   La página y su entrada en el tablero se distinguen de los productos
   por color — la gama Principal frente al índigo de acento
   de los productos — y además por etiqueta de texto e iconos
   (libro = conocimiento, estrella = AHV), nunca solo por el color. */

/** Icono libro: distintivo de los conocimientos. */
function BookIcon(props: { size?: number }) {
  const size = props.size ?? 15;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
    </svg>
  );
}

/** Icono libro abierto: distintivo del glosario. */
function BookOpenIcon(props: { size?: number }) {
  const size = props.size ?? 15;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
      <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
    </svg>
  );
}

/** Icono estrella: distintivo de las actitudes, hábitos y valores. */
function StarIcon(props: { size?: number }) {
  const size = props.size ?? 15;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  );
}

/** Icono lápiz: editar (el mismo trazo del interruptor de los productos). */
function PencilIcon(props: { size?: number }) {
  const size = props.size ?? 15;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
      <path d="m15 5 4 4" />
    </svg>
  );
}

/** Icono ojo: vista previa (el mismo trazo del interruptor de los productos). */
function EyeIcon(props: { size?: number }) {
  const size = props.size ?? 15;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d="M2.06 12.35a1 1 0 0 1 0-.7 10.75 10.75 0 0 1 19.88 0 1 1 0 0 1 0 .7 10.75 10.75 0 0 1-19.88 0" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

/** Libro + estrella juntos: la marca de «Conocimientos y AHV». */
function GuideKindIcons(props: { size?: number; color?: string }) {
  return (
    <span
      aria-hidden="true"
      className="flex flex-none items-center gap-1"
      style={props.color ? { color: props.color } : undefined}
    >
      <BookIcon size={props.size} />
      <StarIcon size={props.size} />
    </span>
  );
}

/** Pastilla de tipo/nivel en la gama Principal (la de la guía, distinta
    del índigo de acento de los productos): el tipo y el nivel
    Comprensión van rellenos de Principal; el nivel Conocimiento va en
    superficie Principal suave con borde Principal y texto Principal;
    el glosario lleva su pastilla de contorno neutro. */
function KindPill(props: { text: string; filled?: boolean; outline?: boolean; ahv?: boolean; perf?: boolean }) {
  const soft = !props.outline && props.filled === false;
  if (props.perf) {
    return (
      <span
        className="rounded-[3px] px-2 py-1 text-[11px] font-bold"
        style={{
          fontFamily: "var(--font-mono)",
          backgroundColor: "var(--perf)",
          color: "var(--on-fill)",
        }}
      >
        {props.text}
      </span>
    );
  }
  if (props.ahv) {
    return (
      <span
        className="rounded-[3px] px-2 py-1 text-[11px] font-bold"
        style={{
          fontFamily: "var(--font-mono)",
          backgroundColor: "var(--ahv)",
          color: "var(--on-fill)",
        }}
      >
        {props.text}
      </span>
    );
  }
  return (
    <span
      className="rounded-[3px] px-2 py-1 text-[11px] font-bold"
      style={{
        fontFamily: "var(--font-mono)",
        backgroundColor: props.outline
          ? "var(--surface-alt)"
          : soft
            ? "var(--ref-soft)"
            : "var(--principal)",
        color: props.outline || soft ? "var(--principal)" : "var(--on-fill)",
        border: props.outline
          ? "1px solid var(--border)"
          : soft
            ? "1px solid var(--principal)"
            : undefined,
      }}
    >
      {props.text}
    </span>
  );
}

/** Una tarjeta de criterio dentro de la página agrupada: vista
    previa limpia del contenido oficial fijo (sin editor de texto:
    la página ya no tiene capa personal), pero con el ESTADO de esa
    tarjeta marcable en el encabezado: el mismo selector Pendiente /
    En proceso / Cumple / No aplica de las características, guardado
    por proyecto y renglón con la acción de guía, para que el usuario
    pueda decir «ya me sé este conocimiento» y quitar el pendiente
    sin abrir ningún editor.
    Los conocimientos van en la gama índigo (icono libro); la
    AHV se distingue visualmente con su propia gama cálida (--ahv):
    marco y fondo ámbar, icono estrella y su rótulo «Actitudes,
    hábitos y valores», para que al hojear la página se note dónde
    terminan los conocimientos y dónde está la AHV. */
function CriterionCard(props: {
  item: GuideItemDef;
  element: 1 | 2 | 3 | 4;
  products: ProductDef[];
  draft: GuideDraft;
  onStatusChange: (status: Status) => void;
  onOpenProduct: (id: string) => void;
}) {
  const { item } = props;
  const isAhv = item.kind === "ahv";
  const topics = item.detail && !isAhv
    ? item.detail.split(" · ").map((t) => t.trim()).filter((t) => t.length > 0)
    : [];
  return (
    <section
      id={`guia-${item.key}`}
      aria-label={`${isAhv ? "Actitud, hábito y valor" : "Conocimiento"} ${item.key}: ${item.title}`}
      className={isAhv ? "rounded-[3px] border p-4 sm:p-5" : "border-t pt-5"}
      style={
        isAhv
          ? {
              borderColor: "var(--ahv)",
              backgroundColor: "var(--ahv-soft)",
              scrollMarginTop: "22rem",
            }
          : { borderColor: "var(--border)", scrollMarginTop: "22rem" }
      }
    >
      {isAhv ? (
        <p className="mb-3 flex items-center gap-2">
          <span style={{ color: "var(--ahv)" }}>
            <StarIcon size={15} />
          </span>
          <Eyebrow color="var(--ahv)">Actitudes, hábitos y valores</Eyebrow>
        </p>
      ) : null}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <span
          aria-hidden="true"
          className="flex h-8 w-8 flex-none items-center justify-center rounded-[3px]"
          style={{
            backgroundColor: isAhv ? "var(--ahv)" : "var(--principal)",
            color: "var(--on-fill)",
          }}
        >
          {isAhv ? <StarIcon size={16} /> : <BookIcon size={16} />}
        </span>
        <SlantBadge text={item.key} width={item.key.length > 4 ? 62 : 52} />
        <h3
          className="min-w-0 flex-1 text-lg font-bold leading-snug"
          style={{
            fontFamily: "var(--font-display)",
            color: isAhv ? "var(--ahv)" : "var(--principal)",
          }}
        >
          {isAhv ? `Actitud, hábito y valor: ${item.title}` : item.title}
        </h3>
        <span className="flex flex-wrap gap-1.5">
          <KindPill text={isAhv ? "AHV" : "CONOCIMIENTO"} ahv={isAhv} />
          {item.level ? (
            <KindPill
              text={`NIVEL · ${item.level.toUpperCase()}`}
              filled={item.level === "Comprensión"}
            />
          ) : null}
        </span>
      </div>

      {/* Estado de ESTA tarjeta, marcable: el mismo selector de las
          características. Al tocar «Cumple» el conocimiento deja de
          estar pendiente y el avance de la guía de la página se
          mueve; se guarda solo, por proyecto y renglón. */}
      <div className="mt-3">
        <StatusButtons
          charLabel={`${isAhv ? "la actitud, hábito y valor" : "el conocimiento"} ${item.key}: ${item.title}`}
          value={props.draft.status}
          onChange={props.onStatusChange}
        />
      </div>

      <div className="mt-4">
        {/* Guía de estudio: lo que pide el estándar (fijo) */}
        <div
          className="rounded-[3px] p-4"
          style={{
            backgroundColor: isAhv ? "var(--surface)" : "var(--ref-soft)",
          }}
        >
          <Eyebrow color={isAhv ? "var(--ahv)" : "var(--ref)"}>Guía de estudio · Lo que pide el estándar</Eyebrow>
          {isAhv ? (
            <>
              <div className="mt-4">
                <PanelLabel>Definición oficial del estándar</PanelLabel>
                <p
                  className="mt-1.5 text-base italic leading-relaxed"
                  style={{ color: "var(--text)" }}
                >
                  «{item.detail}»
                </p>
              </div>
              <div className="mt-4">
                <PanelLabel>En la práctica</PanelLabel>
                <p className="mt-1.5 text-sm leading-relaxed">{item.explain}</p>
              </div>
            </>
          ) : (
            <>
              <div className="mt-4">
                <PanelLabel>En la práctica</PanelLabel>
                <p className="mt-1.5 text-sm leading-relaxed">{item.explain}</p>
              </div>
              {topics.length > 0 ? (
                <div className="mt-4">
                  <PanelLabel>Abarca</PanelLabel>
                  <ol className="mt-1">
                    {topics.map((topic, i) => (
                      <li
                        key={i}
                        className="flex items-baseline gap-3 border-t py-2.5"
                        style={{ borderColor: "var(--border)" }}
                      >
                        <span
                          className="flex-none text-sm font-bold"
                          style={{ fontFamily: "var(--font-mono)", color: "var(--principal)" }}
                        >
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <span className="text-sm leading-relaxed">{topic}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              ) : (
                <p className="mt-4 text-sm leading-relaxed" style={{ color: "var(--dim)" }}>
                  El estándar enuncia este conocimiento sin enumerar
                  subtemas: el título de arriba es el criterio completo.
                </p>
              )}
            </>
          )}
          {item.observedIn.length > 0 ? (
            <div className="mt-4">
              <PanelLabel>Se observa en</PanelLabel>
              <div className="mt-1.5">
                <ObservedInChips
                  productIds={item.observedIn}
                  products={props.products}
                  onOpenProduct={props.onOpenProduct}
                />
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}

/** Configuración de textos del editor único de página: hoy lo usa
    solo la página del Glosario (la de Conocimientos y AHV perdió su
    capa personal por decisión del usuario); sus rótulos y campos van
    en esta configuración. */
interface PageEditorConfig {
  heading: string;
  ariaLabel: string;
  toggleGroupLabel: string;
  editAria: string;
  viewAria: string;
  editIntro: string;
  emptyHint: string;
  /** En vista previa, marca la capa como propia («MÍO»). */
  mineBadge?: boolean;
  fields: {
    key: "note" | "how" | "support";
    label: string;
    placeholder: string;
    ariaLabel: string;
    rows: number;
  }[];
}

/** EL editor de página agrupada: UNO solo, al final de la página
    del GLOSARIO. Edita la capa personal de esa página como un solo
    bloque. Se guarda por proyecto y por elemento en guide_progress
    con la clave de página «GLO<n>», sin tocar la persistencia previa
    por tarjeta ni por término. El contenido oficial de la página
    sigue fijo. En vista previa muestra esa capa ya integrada,
    rotulada «MÍO» y separada del bloque oficial; con el lápiz
    aparecen los campos para irla editando y con el ojo la página
    vuelve a quedar limpia. */
function PagePersonalModule(props: {
  config: PageEditorConfig;
  draft: GuideDraft;
  editing: boolean;
  onSetEditing: (editing: boolean) => void;
  onChange: (patch: Partial<GuideDraft>, immediate: boolean) => void;
}) {
  const { config } = props;
  const d = props.draft;
  const fieldSpread = {
    note: FIELDS.saveGuideProgress.note,
    how: FIELDS.saveGuideProgress.how,
    support: FIELDS.saveGuideProgress.support,
  } as const;
  const hasContent = config.fields.some(
    (f) => d[f.key].trim().length > 0,
  );
  const toggleStyle = (active: boolean): CSSProperties => ({
    backgroundColor: active ? "var(--accent)" : "transparent",
    color: active ? "var(--on-fill)" : "var(--dim)",
    minHeight: 28,
    minWidth: 32,
  });
  return (
    <section
      aria-label={config.ariaLabel}
      className="rounded-[3px] p-4"
      style={{
        backgroundColor: "var(--surface)",
        border: "1px solid var(--border)",
        borderLeft: "3px solid var(--mine)",
      }}
    >
      <div className="flex flex-wrap items-center gap-2">
        <Eyebrow>{config.heading}</Eyebrow>
        {config.mineBadge && hasContent && !props.editing ? (
          <span
            className="rounded-[3px] px-2 py-1 text-[11px] font-bold"
            style={{
              fontFamily: "var(--font-mono)",
              backgroundColor: "var(--mine)",
              color: "var(--on-fill)",
            }}
          >
            MÍO
          </span>
        ) : null}
        <div
          className="ml-auto flex gap-1 rounded-[4px] p-0.5"
          style={{ backgroundColor: "var(--surface-alt)" }}
          role="group"
          aria-label={config.toggleGroupLabel}
        >
          <button
            type="button"
            aria-pressed={props.editing}
            aria-label={config.editAria}
            title="Editar"
            onClick={() => props.onSetEditing(true)}
            className="flex items-center justify-center rounded-[3px] px-2 py-1"
            style={toggleStyle(props.editing)}
          >
            <PencilIcon size={15} />
          </button>
          <button
            type="button"
            aria-pressed={!props.editing}
            aria-label={config.viewAria}
            title="Vista previa"
            onClick={() => props.onSetEditing(false)}
            className="flex items-center justify-center rounded-[3px] px-2 py-1"
            style={toggleStyle(!props.editing)}
          >
            <EyeIcon size={15} />
          </button>
        </div>
      </div>

      {props.editing ? (
        <div className="mt-4 flex flex-col gap-4">
          <p className="text-sm leading-relaxed" style={{ color: "var(--dim)" }}>
            {config.editIntro}
          </p>
          {config.fields.map((f) => (
            <div key={f.key}>
              <PanelLabel>{f.label}</PanelLabel>
              <div className="mt-1.5">
                <AutoTextarea
                  {...fieldSpread[f.key]}
                  value={d[f.key]}
                  onChange={(v) => props.onChange({ [f.key]: v }, false)}
                  ariaLabel={f.ariaLabel}
                  placeholder={f.placeholder}
                  minRows={f.rows}
                />
              </div>
            </div>
          ))}
          <p className="text-xs leading-relaxed" style={{ color: "var(--dim)" }}>
            Se guarda solo al escribir, en tu proyecto. Vuelve a la
            vista previa con el ojo y la página queda limpia otra vez.
          </p>
        </div>
      ) : hasContent ? (
        <div className="mt-3 flex flex-col gap-4">
          {config.fields
            .filter((f) => d[f.key].trim().length > 0)
            .map((f) => (
              <div key={f.key}>
                <PanelLabel>{f.label}</PanelLabel>
                <div className="mt-1">
                  <RichView text={d[f.key]} emptyHint="" />
                </div>
              </div>
            ))}
        </div>
      ) : (
        <p className="mt-3 text-sm leading-relaxed" style={{ color: "var(--dim)" }}>
          {config.emptyHint}
        </p>
      )}
    </section>
  );
}

/** La página agrupada del elemento: encabezado en la gama Principal
    con la marca libro/estrella, las tarjetas apiladas en orden
    (conocimientos y, al final, la AHV en su gama cálida) para repasar
    el elemento completo de una sola vez, SIN selector interno — se
    lee de corrido. La página es de CONSULTA: el contenido oficial no
    se edita y ya no hay capa personal del conjunto (el usuario: «la capa
    de la edición no tiene sentido; no hay necesidad de editarla»);
    lo único marcable es el ESTADO de cada tarjeta, en su propio
    encabezado. Las filas «PAG<n>» que esa capa hubiera guardado en
    guide_progress quedan intactas en la base; solo se retiró la
    interfaz. (El editor de agregados del Glosario es otra pieza y
    se conserva.) */
function GuidePageView(props: {
  items: GuideItemDef[];
  element: 1 | 2 | 3 | 4;
  elementName: string;
  products: ProductDef[];
  getDraft: (key: string) => GuideDraft;
  onItemChange: (
    itemKey: string,
    patch: Partial<GuideDraft>,
    immediate: boolean,
  ) => void;
  onOpenProduct: (id: string) => void;
  guideDone: number;
  guideTotal: number;
  pointsTotal: number;
  goalPct?: number;
}) {
  const elementLabel = `Elemento ${props.element} · ${props.elementName}`;
  const conocimientos = props.items.filter((i) => i.kind === "conocimiento");
  const ahvItems = props.items.filter((i) => i.kind === "ahv");
  const ahv = ahvItems[0];
  const elementDone = props.items.filter(
    (i) => props.getDraft(i.key).status === "cumple",
  ).length;

  return (
    <div className="pt-5">
      {/* Encabezado de la página agrupada, en la gama Principal */}
      <p className="flex flex-wrap items-center gap-2">
        <ElementIcon element={elementLabel} size={18} />
        <Eyebrow>{elementLabel}</Eyebrow>
        <span
          className="ml-auto flex items-center gap-2 rounded-[3px] px-2.5 py-1.5 text-[11px] font-bold"
          style={{
            fontFamily: "var(--font-mono)",
            backgroundColor: "var(--principal)",
            color: "var(--on-fill)",
          }}
        >
          <GuideKindIcons size={13} />
          CONOCIMIENTOS Y AHV
        </span>
      </p>
      <h2
        className="mt-2 text-2xl font-bold leading-tight"
        style={{ fontFamily: "var(--font-display)", color: "var(--principal)" }}
      >
        Conocimientos y AHV
      </h2>
      <p className="mt-2 max-w-3xl text-sm leading-relaxed" style={{ color: "var(--dim)" }}>
        {conocimientos.length > 0 ? (
          <>
            Este elemento pide {conocimientos.length}{" "}
            {conocimientos.length === 1 ? "conocimiento" : "conocimientos"}
            {ahv ? <> y una actitud, hábito y valor: <strong style={{ color: "var(--principal)" }}>{ahv.title}</strong></> : null}.
            Todos están en esta misma página, en orden, para repasar el
            elemento completo de una sola vez.
          </>
        ) : (
          <>
            El estándar no trae sección de conocimientos en este elemento
            {ahv ? <>; su único criterio de guía es la actitud, hábito y valor: <strong style={{ color: "var(--principal)" }}>{ahv.title}</strong></> : null}.
          </>
        )}{" "}
        Página de guía — de estudio para tu certificación y de trabajo
        para tus proyectos. Avance de la guía: {elementDone} de{" "}
        {props.items.length} de este elemento en «cumple» ({props.guideDone}{" "}
        de {props.guideTotal} en total), contado aparte: no se suma a los{" "}
        {props.pointsTotal} puntos
        {props.goalPct ? <> ni a la meta del {props.goalPct}%</> : null}. El
        estado de cada tarjeta se marca en la propia tarjeta — toca
        «Cumple» cuando ya te sepas ese conocimiento —; fuera de esa
        marca, la página es de consulta: el contenido oficial no se
        edita.
      </p>

      {conocimientos.length > 0 ? (
        <div className="mt-8">
          <p className="flex items-center gap-2">
            <span style={{ color: "var(--principal)" }}>
              <BookIcon size={16} />
            </span>
            <Eyebrow color="var(--principal)">
              Conocimientos · {conocimientos.length}
            </Eyebrow>
          </p>
          <div className="mt-2 flex flex-col gap-8">
            {conocimientos.map((item) => (
              <CriterionCard
                key={item.key}
                item={item}
                element={props.element}
                products={props.products}
                draft={props.getDraft(item.key)}
                onStatusChange={(status) =>
                  props.onItemChange(item.key, { status }, true)
                }
                onOpenProduct={props.onOpenProduct}
              />
            ))}
          </div>
        </div>
      ) : null}

      {ahvItems.length > 0 ? (
        <div className="mt-10">
          <p className="flex items-center gap-2">
            <span style={{ color: "var(--ahv)" }}>
              <StarIcon size={16} />
            </span>
            <Eyebrow color="var(--ahv)">
              Actitudes, hábitos y valores · {ahvItems.length}
            </Eyebrow>
          </p>
          <div className="mt-2 flex flex-col gap-8">
            {ahvItems.map((item) => (
              <CriterionCard
                key={item.key}
                item={item}
                element={props.element}
                products={props.products}
                draft={props.getDraft(item.key)}
                onStatusChange={(status) =>
                  props.onItemChange(item.key, { status }, true)
                }
                onOpenProduct={props.onOpenProduct}
              />
            ))}
          </div>
        </div>
      ) : null}

    </div>
  );
}

/* ————————————————— Página agrupada «Glosario» —————————————————
   El mismo modelo que la página de Conocimientos y AHV: UNA sola
   entrada en el tablero (libro abierto + conteo) abre la página con
   TODOS los términos oficiales del elemento en vista previa limpia
   (término + definición oficial, fijos, no editables, en orden) y UN
   solo editor al final, dondel usuario agrega lo suyo al glosario —
   términos propios, definiciones suyas, notas o precisiones — sin
   modificar ni borrar los oficiales. En vista previa sus agregados
   se ven integrados en su propio bloque, rotulado «MÍO» / «Mis
   agregados al glosario», separado del bloque oficial. La capa se
   guarda por proyecto y elemento con la clave «GLO<n>»; las claves
   por término guardadas antes quedan intactas en la base. El
   glosario es solo consulta: no se evalúa ni suma a ningún avance. */

function GlossaryPageView(props: {
  terms: GlossaryTermDef[];
  element: 1 | 2 | 3 | 4;
  elementName: string;
  pageDraft: GuideDraft;
  onPageChange: (patch: Partial<GuideDraft>, immediate: boolean) => void;
}) {
  const [pageEditing, setPageEditing] = useState(false);
  const elementLabel = `Elemento ${props.element} · ${props.elementName}`;
  const editPage = () => {
    setPageEditing(true);
    requestAnimationFrame(() => {
      document
        .getElementById(`glosario-pagina-editor-${props.element}`)
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };

  return (
    <div className="pt-5">
      <p className="flex flex-wrap items-center gap-2">
        <ElementIcon element={elementLabel} size={18} />
        <Eyebrow>{elementLabel}</Eyebrow>
        <span
          className="ml-auto flex items-center gap-2 rounded-[3px] px-2.5 py-1.5 text-[11px] font-bold"
          style={{
            fontFamily: "var(--font-mono)",
            backgroundColor: "var(--surface-alt)",
            color: "var(--principal)",
            border: "1px solid var(--border)",
          }}
        >
          <BookOpenIcon size={13} />
          GLOSARIO · SOLO CONSULTA
        </span>
      </p>
      <h2
        className="mt-2 text-2xl font-bold leading-tight"
        style={{ fontFamily: "var(--font-display)", color: "var(--principal)" }}
      >
        Glosario
      </h2>
      <p className="mt-2 max-w-3xl text-sm leading-relaxed" style={{ color: "var(--dim)" }}>
        Los {props.terms.length} términos oficiales de este elemento,
        en orden, en una sola página de consulta: cada uno con su
        definición del estándar, fija y no editable. No se evalúan y no
        suman a ningún avance. Si quieres agregar términos tuyos,
        definiciones propias o precisiones, van en tu capa personal al
        final de la página, distinguidos como «Mío».
      </p>

      {/* Acción global de la página: un solo editar para el glosario */}
      <div className="mt-4">
        <button
          type="button"
          onClick={editPage}
          aria-label="Editar mi capa personal de la página del glosario: agregar mis términos y notas"
          className="flex items-center gap-2 rounded-[3px] border px-3 py-1.5 text-sm font-semibold transition-colors"
          style={{
            borderColor: "var(--principal)",
            backgroundColor: "var(--ref-soft)",
            color: "var(--principal)",
            minHeight: 36,
          }}
        >
          <PencilIcon size={15} />
          Agregar algo mío al glosario
        </button>
      </div>

      {/* Bloque oficial: todos los términos, vista previa limpia */}
      <div className="mt-6 rounded-[3px] p-4" style={{ backgroundColor: "var(--ref-soft)" }}>
        <Eyebrow color="var(--ref)">
          Términos oficiales del estándar · {props.terms.length}
        </Eyebrow>
        <div className="mt-2">
          {props.terms.map((t) => (
            <section
              key={t.key}
              aria-label={`Término del glosario: ${t.term}`}
              className="border-t py-4 first:border-t-0"
              style={{ borderColor: "var(--border)" }}
            >
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <h3
                  className="text-base font-bold leading-snug"
                  style={{ fontFamily: "var(--font-display)", color: "var(--principal)" }}
                >
                  {t.term}
                </h3>
                <span
                  className="text-xs font-bold"
                  style={{ fontFamily: "var(--font-mono)", color: "var(--dim)" }}
                >
                  {t.key}
                </span>
              </div>
              <p className="mt-1.5 max-w-3xl text-sm leading-relaxed" style={{ color: "var(--text)" }}>
                {t.definition}
              </p>
            </section>
          ))}
        </div>
      </div>

      {/* El único editor de la página, al final: mis agregados */}
      <div
        id={`glosario-pagina-editor-${props.element}`}
        className="mt-8"
        style={{ scrollMarginTop: "22rem" }}
      >
        <PagePersonalModule
          config={{
            heading: "Mis agregados al glosario",
            ariaLabel: `Mis agregados al glosario del elemento ${props.element}`,
            toggleGroupLabel: "Modo de mis agregados al glosario",
            editAria: "Editar mis agregados al glosario de esta página",
            viewAria: "Ver la vista previa del glosario sin el editor",
            editIntro:
              "Un solo editor para tu glosario de este elemento: agrega los términos que quieras con tu propia definición, tus precisiones sobre los oficiales y tu material de apoyo. Los términos oficiales de arriba no se modifican ni se borran.",
            emptyHint:
              "Todavía no agregas nada tuyo a este glosario. Con el lápiz puedes sumar términos propios con tu definición, precisiones tuyas sobre los oficiales y tu material de apoyo; aparecerán aquí, rotulados «Mío», separados del bloque oficial.",
            mineBadge: true,
            fields: [
              {
                key: "note",
                label: "Mis términos y definiciones",
                placeholder:
                  "Un término por renglón, con tu definición: p. ej. «Guardarraíl: límite que pongo a lo que el agente puede hacer sin preguntar.»",
                ariaLabel: `Mis términos y definiciones propios del glosario del elemento ${props.element}`,
                rows: 4,
              },
              {
                key: "how",
                label: "Mis precisiones y notas",
                placeholder:
                  "Aclaraciones tuyas sobre los términos oficiales o sobre los tuyos: cómo los entiendes, ejemplos de tu proyecto, diferencias que te importan…",
                ariaLabel: `Mis precisiones y notas del glosario del elemento ${props.element}`,
                rows: 3,
              },
              {
                key: "support",
                label: "Material de apoyo y enlaces",
                placeholder:
                  "Pega aquí tus enlaces y referencias: documentos, ligas, libros, videos…",
                ariaLabel: `Mi material de apoyo del glosario del elemento ${props.element}`,
                rows: 2,
              },
            ],
          }}
          draft={props.pageDraft}
          editing={pageEditing}
          onSetEditing={setPageEditing}
          onChange={props.onPageChange}
        />
      </div>
    </div>
  );
}

function StatusButtons(props: {
  charLabel: string;
  value: Status;
  onChange: (status: Status) => void;
  /** Vocabulario alternativo de etiquetas para los MISMOS valores
      guardados (los desempeños usan «En práctica» / «Revisado»). */
  options?: { value: Status; label: string }[];
  /** Valor destacado como paso sugerido mientras no esté activo
      (en un desempeño con todos sus criterios practicados, el
      «Revisado»): solo se resalta visualmente — el estado NO cambia
      hasta que el usuario lo toca. */
  suggestedValue?: Status;
  /** Etiqueta accesible del grupo, cuando no es la de verificación. */
  groupLabel?: string;
}) {
  const options = props.options ?? STATUS_OPTIONS;
  return (
    <div
      className="flex flex-wrap gap-1.5"
      role="group"
      aria-label={props.groupLabel ?? `Estado de verificación de ${props.charLabel}`}
    >
      {options.map((opt) => {
        const active = props.value === opt.value;
        const suggested = !active && props.suggestedValue === opt.value;
        const color = statusColor(opt.value);
        return (
          <button
            key={opt.value}
            onClick={() => props.onChange(opt.value)}
            aria-pressed={active}
            title={suggested ? "Paso sugerido: ya están practicados todos los criterios" : undefined}
            className="rounded-[3px] border px-3 py-1.5 text-xs font-semibold transition-colors"
            style={{
              borderColor: active || suggested ? color : "var(--border)",
              backgroundColor: active ? color : "var(--surface)",
              color: active ? "var(--on-fill)" : suggested ? "var(--principal)" : "var(--dim)",
              boxShadow: suggested ? `0 0 0 1.5px ${color}` : undefined,
              minHeight: 36,
            }}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

function StatusPill({ status, label }: { status: Status; label?: string }) {
  const color = statusColor(status);
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-[3px] px-2.5 py-1 text-xs font-semibold"
      style={{ color, backgroundColor: "var(--surface-alt)" }}
    >
      <span
        className="inline-block h-2 w-2 rounded-full"
        style={{ backgroundColor: color }}
        aria-hidden="true"
      />
      {label ?? STATUS_LABEL[status]}
    </span>
  );
}

/** Icono de verificación (palomita en círculo): marca de los datos
    requeridos por el estándar en la lista de verificación. */
function CheckIcon(props: { size?: number }) {
  const size = props.size ?? 15;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

/** Icono de lista con palomitas: la vista de Requerimientos. */
function ListChecksIcon(props: { size?: number }) {
  const size = props.size ?? 15;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d="m3 17 2 2 4-4" />
      <path d="m3 7 2 2 4-4" />
      <path d="M13 6h8" />
      <path d="M13 12h8" />
      <path d="M13 18h8" />
    </svg>
  );
}

/**
 * Vista REQUERIMIENTOS de la columna izquierda: lo que el estándar
 * EC1836 pide específicamente para esta característica, y nada más.
 * No es un volcado: es una tarjeta de guía con el enunciado del
 * criterio destacado, el criterio del producto, una LISTA DE
 * VERIFICACIÓN visual de los datos/componentes requeridos (palomita
 * por renglón), la pastilla de origen del requerimiento (inciso
 * oficial / derivado del criterio del producto / sin inciso) y,
 * cuando ayuda, el contraste «El ejemplo incluye además…» en un
 * recuadro separado, para que lo extra del ejemplo no se mezcle con
 * lo requerido. Fuente: PDF oficial del EC1836 (ver requirements.ts).
 */
function RequirementsView(props: {
  req: CharRequirement;
  standardCode: string;
  /** Código de la característica (p. ej. «1.1-a»), para las
      etiquetas accesibles de cada palomita. */
  code?: string;
  /** Palomitas de esta característica: cuando viene `onToggleCheck`
      la lista es ACTIVABLE — cada renglón se palomea o desmarca con
      un toque y el estado de la característica se deriva de ello.
      Sin manejador, la lista se ve como siempre, de solo lectura. */
  checks?: CharChecks;
  onToggleCheck?: (itemIndex: number, checked: boolean) => void;
}) {
  const { req } = props;
  const interactive = props.onToggleCheck !== undefined;
  const checkedCount = interactive
    ? req.required.filter((_, i) => props.checks?.checked.includes(i)).length
    : 0;
  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <span
          className="flex items-center gap-1.5 rounded-[3px] px-2 py-1 text-[11px] font-bold"
          style={{
            fontFamily: "var(--font-mono)",
            backgroundColor: "var(--principal)",
            color: "var(--on-fill)",
          }}
        >
          <CheckIcon size={12} />
          REQUERIDO POR EL ESTÁNDAR
        </span>
        <span
          className="rounded-[3px] px-2 py-1 text-[11px] font-bold"
          style={{
            fontFamily: "var(--font-mono)",
            backgroundColor: "var(--surface)",
            color: "var(--principal)",
            border: "1px solid var(--principal)",
          }}
        >
          {REQ_ORIGIN_LABEL[req.origin].toUpperCase()}
        </span>
      </div>

      <p className="mt-3 text-[15px] font-semibold leading-relaxed" style={{ color: "var(--principal)" }}>
        {req.statement}
      </p>
      <p className="mt-2 text-xs leading-relaxed" style={{ color: "var(--dim)" }}>
        <span className="font-bold" style={{ fontFamily: "var(--font-mono)", color: "var(--ref)" }}>
          CRITERIO DEL PRODUCTO ·{" "}
        </span>
        {req.productCriterion}
      </p>

      {req.required.length > 0 ? (
        <div className="mt-4">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <PanelLabel>Datos requeridos · lista de verificación</PanelLabel>
            {interactive ? (
              <span
                className="text-xs font-bold"
                style={{ fontFamily: "var(--font-mono)", color: "var(--accent)" }}
                aria-label={`${checkedCount} de ${req.required.length} datos palomeados en la característica ${props.code ?? ""}`}
              >
                {checkedCount}/{req.required.length} palomeados
              </span>
            ) : null}
          </div>
          <ul className="mt-1.5 overflow-hidden rounded-[3px] border" style={{ borderColor: "var(--border)", backgroundColor: "var(--surface)" }}>
            {req.required.map((item, i) => {
              const done = interactive
                ? (props.checks?.checked.includes(i) ?? false)
                : true;
              const circle = (
                <span
                  aria-hidden="true"
                  className="mt-0.5 flex h-5 w-5 flex-none items-center justify-center rounded-full"
                  style={{
                    backgroundColor: done ? "var(--accent)" : "transparent",
                    border: done ? undefined : "1.5px solid var(--accent)",
                    color: "var(--on-fill)",
                  }}
                >
                  {done ? <CheckIcon size={11} /> : null}
                </span>
              );
              return (
                <li
                  key={i}
                  className="text-sm leading-relaxed"
                  style={{
                    borderTop: i > 0 ? "1px solid var(--border)" : undefined,
                  }}
                >
                  {interactive ? (
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={done}
                      aria-label={`${done ? "Desmarcar" : "Palomear"} el dato requerido ${i + 1} de la característica ${props.code ?? ""}: ${item}`}
                      onClick={() => props.onToggleCheck?.(i, !done)}
                      className="flex w-full items-start gap-2.5 px-3 py-2 text-left transition-colors"
                      style={{ minHeight: 36 }}
                    >
                      {circle}
                      <span>{item}</span>
                    </button>
                  ) : (
                    <span className="flex items-start gap-2.5 px-3 py-2">
                      {circle}
                      <span>{item}</span>
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
          {interactive ? (
            <p className="mt-1.5 text-xs leading-relaxed" style={{ color: "var(--dim)" }}>
              Toca cada renglón al tenerlo cubierto: el estado de la
              característica se calcula de tu texto y de estas palomitas.
            </p>
          ) : null}
        </div>
      ) : (
        <p
          className="mt-4 rounded-[3px] border border-dashed px-3 py-2 text-sm leading-relaxed"
          style={{ borderColor: "var(--border)", color: "var(--dim)", backgroundColor: "var(--surface)" }}
        >
          Sin datos requeridos: el estándar no pide nada específico para
          esta sección en este producto.
        </p>
      )}

      <p className="mt-3 text-xs leading-relaxed" style={{ color: "var(--dim)" }}>
        {reqOriginNote(req.origin, props.standardCode)} Fuente: PDF oficial del estándar
        {props.standardCode} (CONOCER), criterio de este producto.
      </p>

      {req.extra ? (
        <div
          className="mt-3 rounded-[3px] border border-dashed p-3"
          style={{ borderColor: "var(--border)", backgroundColor: "var(--surface)" }}
        >
          <PanelLabel>El ejemplo incluye además (no requerido)</PanelLabel>
          <p className="mt-1.5 text-[13px] leading-relaxed" style={{ color: "var(--dim)" }}>
            {req.extra}
          </p>
        </div>
      ) : null}
    </div>
  );
}

/**
 * Columna izquierda de cada característica: cuando el estándar tiene
 * una capa de EJEMPLO cargada (hoy solo el EC1836), en su parte
 * superior va el SELECTOR «Requerimientos | Ejemplo»: en
 * Requerimientos se ve solo lo que el estándar pide para esa
 * característica (tarjeta de guía); en Ejemplo, la sección verbatim
 * del ejemplo. Cuando el estándar NO tiene ejemplo (el EC1835), no
 * hay selector: la columna muestra solo los Requerimientos.
 * La vista elegida se recuerda durante la sesión y es la que
 * el botón de copiar de la barra única copia a la celda del usuario.
 * `reqView` permite sustituir la tarjeta de requerimientos por una
 * propia (los desempeños usan su ficha de guía).
 */
function LeftColumn(props: {
  code: string;
  charTitle: string;
  view: LeftView;
  onViewChange: (view: LeftView) => void;
  req?: CharRequirement;
  standardCode: string;
  /** Bloques del ejemplo para esta característica, o null cuando el
      estándar no tiene capa de ejemplo cargada. */
  exampleBlocks: RefBlock[] | null;
  reqView?: ReactNode;
  /** Lista de verificación activable de la tarjeta de
      requerimientos (la vista Ejemplo no se toca). */
  checks?: CharChecks;
  onToggleCheck?: (itemIndex: number, checked: boolean) => void;
}) {
  const req = props.req;
  const hasExample = props.exampleBlocks !== null;
  const view: LeftView = hasExample ? props.view : "req";
  const segButton = (active: boolean): CSSProperties => ({
    backgroundColor: active ? "var(--principal)" : "transparent",
    color: active ? "var(--on-fill)" : "var(--dim)",
    minHeight: 32,
  });
  return (
    <div className="rounded-[3px] p-3" style={{ backgroundColor: "var(--ref-soft)" }}>
      {hasExample ? (
        <div
          className="flex gap-1 rounded-[4px] p-1"
          style={{ backgroundColor: "var(--surface)", border: "1px solid var(--border)" }}
          role="group"
          aria-label={`Vista de la columna izquierda de la característica ${props.code}: requerimientos del estándar o ejemplo`}
        >
          <button
            type="button"
            aria-pressed={view === "req"}
            aria-label={`Ver los requerimientos del estándar para la característica ${props.code}`}
            onClick={() => props.onViewChange("req")}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-[3px] px-2 py-1.5 text-xs font-bold transition-colors"
            style={segButton(view === "req")}
          >
            <ListChecksIcon size={14} />
            Requerimientos
          </button>
          <button
            type="button"
            aria-pressed={view === "ejemplo"}
            aria-label={`Ver el ejemplo para la característica ${props.code}`}
            onClick={() => props.onViewChange("ejemplo")}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-[3px] px-2 py-1.5 text-xs font-bold transition-colors"
            style={segButton(view === "ejemplo")}
          >
            <BookOpenIcon size={14} />
            Ejemplo
          </button>
        </div>
      ) : null}
      <div className={hasExample ? "mt-3" : undefined}>
        {view === "req" ? (
          props.reqView ??
          (req ? (
            <RequirementsView
              req={req}
              standardCode={props.standardCode}
              code={props.code}
              checks={props.checks}
              onToggleCheck={props.onToggleCheck}
            />
          ) : (
            <p className="text-sm leading-relaxed" style={{ color: "var(--dim)" }}>
              El estándar no desglosa requerimientos para esta sección.
            </p>
          ))
        ) : (
          <RefBlocksView blocks={props.exampleBlocks ?? []} />
        )}
      </div>
    </div>
  );
}

/* ————————————————— Historial de versiones por inciso (etapa 4) ———
   Cada guardado que cambia un inciso archiva en el servidor la
   versión que reemplaza (char_history, últimas 20). Este panel las
   lista con fecha y origen, permite VER una versión, COMPARARLA
   contra el texto actual con diferencias legibles por línea y
   RESTAURARLA: la restauración escribe solo este inciso en el
   servidor, archiva la versión vigente como una más y sincroniza
   el borrador local sin disparar otro guardado. */

type HistoryVersion =
  ApiResponse<typeof api, "listCharHistory">["versions"][number];

const HISTORY_ORIGIN_LABEL: Record<string, string> = {
  edicion: "Edición manual",
  carga: "Carga de base",
  restauracion: "Restauración",
};

function textLinesOf(text: string): string[] {
  return text
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l !== "");
}

/** Diferencias legibles entre dos textos, por línea (LCS acotado;
    si los textos son enormes cae a comparación por conjunto). */
function diffLines(
  a: string[],
  b: string[],
): { onlyA: string[]; onlyB: string[]; common: number } {
  if (a.length * b.length > 60000) {
    const setB = new Set(b);
    const setA = new Set(a);
    return {
      onlyA: a.filter((l) => !setB.has(l)),
      onlyB: b.filter((l) => !setA.has(l)),
      common: a.filter((l) => setB.has(l)).length,
    };
  }
  const dp: number[][] = Array.from({ length: a.length + 1 }, () =>
    new Array<number>(b.length + 1).fill(0),
  );
  for (let i = a.length - 1; i >= 0; i -= 1) {
    for (let j = b.length - 1; j >= 0; j -= 1) {
      const row = dp[i];
      const nextRow = dp[i + 1];
      if (!row || !nextRow) continue;
      row[j] =
        a[i] === b[j]
          ? (nextRow[j + 1] ?? 0) + 1
          : Math.max(nextRow[j] ?? 0, row[j + 1] ?? 0);
    }
  }
  const onlyA: string[] = [];
  const onlyB: string[] = [];
  let common = 0;
  let i = 0;
  let j = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      common += 1;
      i += 1;
      j += 1;
    } else if ((dp[i + 1]?.[j] ?? 0) >= (dp[i]?.[j + 1] ?? 0)) {
      const l = a[i];
      if (l !== undefined) onlyA.push(l);
      i += 1;
    } else {
      const l = b[j];
      if (l !== undefined) onlyB.push(l);
      j += 1;
    }
  }
  while (i < a.length) {
    const l = a[i];
    if (l !== undefined) onlyA.push(l);
    i += 1;
  }
  while (j < b.length) {
    const l = b[j];
    if (l !== undefined) onlyB.push(l);
    j += 1;
  }
  return { onlyA, onlyB, common };
}

function CharHistoryPanel(props: {
  projectId: string;
  code: string;
  currentText: string;
  onRestored: (draft: CharDraft) => void;
}) {
  const [open, setOpen] = useState(false);
  const [viewId, setViewId] = useState<number | null>(null);
  const [compareId, setCompareId] = useState<number | null>(null);
  const [confirmId, setConfirmId] = useState<number | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const queryClient = useQueryClient();
  const history = useQuery({
    queryKey: ["char-history", props.projectId, props.code],
    queryFn: () =>
      api.listCharHistory({ projectId: props.projectId, charKey: props.code }),
    enabled: open,
  });
  const versions: HistoryVersion[] = history.data?.versions ?? [];
  const restoreMutation = useMutation({
    mutationFn: async (historyId: number) =>
      await api.restoreCharVersion({
        projectId: props.projectId,
        charKey: props.code,
        historyId,
      }),
    onSuccess: (data) => {
      props.onRestored({
        status: data.status,
        myText: data.myText,
        note: data.note,
      });
      setConfirmId(null);
      setMessage(
        "Versión restaurada: ya es el texto guardado de este inciso. La versión que había quedó archivada en este mismo historial.",
      );
      void queryClient.invalidateQueries({
        queryKey: ["char-history", props.projectId, props.code],
      });
      void queryClient.invalidateQueries({
        queryKey: ["ec1836-progress", props.projectId],
      });
    },
    onError: () => {
      setMessage("No se pudo restaurar esa versión. Inténtalo de nuevo.");
    },
  });
  const codeUp = props.code.toUpperCase();
  const compareVersion = versions.find((v) => v.id === compareId) ?? null;
  const compareDiff = compareVersion
    ? diffLines(
        textLinesOf(compareVersion.myText),
        textLinesOf(props.currentText),
      )
    : null;
  const smallButton =
    "rounded-[3px] border px-2 py-1 text-[11px] font-semibold transition-colors";
  const smallStyle: CSSProperties = {
    borderColor: "var(--border)",
    backgroundColor: "var(--surface)",
    color: "var(--text)",
    minHeight: 28,
  };
  return (
    <div className="mt-3 border-t pt-3" style={{ borderColor: "var(--border)" }}>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
        <button
          type="button"
          aria-expanded={open}
          aria-label={`Ver el historial de versiones del inciso ${codeUp}`}
          onClick={() => setOpen((v) => !v)}
          className="rounded-[3px] px-2 py-1 text-xs font-semibold underline decoration-dotted underline-offset-2"
          style={{ color: "var(--accent)", minHeight: 32 }}
        >
          {open ? "Ocultar el historial" : "Historial de versiones"}
        </button>
        <p className="min-w-0 flex-1 text-[11px] leading-relaxed" style={{ color: "var(--dim)" }}>
          Cada guardado conserva la versión anterior de este inciso
          (últimas 20): puedes verla, compararla y restaurarla sin
          tocar ningún otro inciso.
        </p>
      </div>
      {open ? (
        <div className="mt-2">
          {history.isPending ? (
            <p className="text-xs" style={{ color: "var(--dim)" }}>
              Cargando el historial…
            </p>
          ) : history.isError ? (
            <p className="text-xs font-semibold" role="alert">
              No se pudo cargar el historial de este inciso.
            </p>
          ) : versions.length === 0 ? (
            <p className="text-xs leading-relaxed" style={{ color: "var(--dim)" }}>
              Todavía no hay versiones anteriores: la primera aparecerá
              cuando guardes un cambio sobre el texto actual de{" "}
              {codeUp}.
            </p>
          ) : (
            <ul className="flex flex-col gap-2">
              {versions.map((v) => {
                const isCurrent = v.myText === props.currentText;
                return (
                  <li
                    key={v.id}
                    className="rounded-[3px] border p-2.5"
                    style={{
                      borderColor: "var(--border)",
                      backgroundColor: "var(--surface-alt)",
                    }}
                  >
                    <p className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 text-xs">
                      <span className="font-bold">
                        {new Date(v.createdAt).toLocaleString("es-MX", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                      <span style={{ color: "var(--dim)" }}>
                        {HISTORY_ORIGIN_LABEL[v.origin] ?? "Edición manual"} ·{" "}
                        {v.myText.trim().length.toLocaleString("es-MX")}{" "}
                        caracteres · Estado guardado: {STATUS_LABEL[v.status]}
                      </span>
                      {isCurrent ? (
                        <span
                          className="rounded-[3px] px-1.5 py-0.5 text-[10px] font-bold"
                          style={{ backgroundColor: "var(--accent-soft)", color: "var(--accent)" }}
                        >
                          ES EL TEXTO ACTUAL
                        </span>
                      ) : null}
                    </p>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed" style={{ color: "var(--dim)" }}>
                      {v.myText.trim() === ""
                        ? "(Texto vacío)"
                        : v.myText.trim().slice(0, 180)}
                    </p>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        className={smallButton}
                        style={smallStyle}
                        aria-label={`Ver el texto completo de la versión del ${new Date(v.createdAt).toLocaleString("es-MX")} del inciso ${codeUp}`}
                        onClick={() => setViewId(viewId === v.id ? null : v.id)}
                      >
                        {viewId === v.id ? "Ocultar texto" : "Ver esta versión"}
                      </button>
                      <button
                        type="button"
                        className={smallButton}
                        style={smallStyle}
                        aria-label={`Comparar la versión del ${new Date(v.createdAt).toLocaleString("es-MX")} con el texto actual del inciso ${codeUp}`}
                        onClick={() => setCompareId(compareId === v.id ? null : v.id)}
                      >
                        {compareId === v.id ? "Ocultar comparación" : "Comparar con el texto actual"}
                      </button>
                      {!isCurrent ? (
                        <button
                          type="button"
                          className={smallButton}
                          style={{ ...smallStyle, borderColor: "var(--accent)", color: "var(--accent)" }}
                          aria-label={`Restaurar la versión del ${new Date(v.createdAt).toLocaleString("es-MX")} como texto del inciso ${codeUp}`}
                          onClick={() => setConfirmId(confirmId === v.id ? null : v.id)}
                        >
                          Restaurar esta versión
                        </button>
                      ) : null}
                    </div>
                    {viewId === v.id ? (
                      <div
                        className="mt-2 max-h-64 overflow-y-auto rounded-[3px] border p-2.5"
                        style={{ borderColor: "var(--border)", backgroundColor: "var(--surface)" }}
                      >
                        <RichView
                          text={v.myText}
                          emptyHint="(Esta versión no tenía texto.)"
                        />
                      </div>
                    ) : null}
                    {confirmId === v.id ? (
                      <div
                        className="mt-2 rounded-[3px] border p-2.5"
                        style={{ borderColor: "var(--accent)", backgroundColor: "var(--surface)" }}
                        role="group"
                        aria-label={`Confirmar la restauración de una versión anterior del inciso ${codeUp}`}
                      >
                        <p className="text-xs leading-relaxed">
                          ¿Restaurar esta versión como el texto de{" "}
                          <strong>{codeUp}</strong>? Solo cambia este
                          inciso: el texto actual queda archivado en el
                          historial y ningún otro contenido del proyecto
                          se toca.
                        </p>
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                          <button
                            type="button"
                            className={smallButton}
                            style={{
                              ...smallStyle,
                              backgroundColor: "var(--accent)",
                              borderColor: "var(--accent)",
                              color: "var(--on-fill)",
                            }}
                            disabled={restoreMutation.isPending}
                            aria-label={`Confirmar la restauración de la versión anterior en el inciso ${codeUp}`}
                            onClick={() => restoreMutation.mutate(v.id)}
                          >
                            {restoreMutation.isPending ? "Restaurando…" : "Sí, restaurar esta versión"}
                          </button>
                          <button
                            type="button"
                            className={smallButton}
                            style={smallStyle}
                            aria-label={`Cancelar la restauración en el inciso ${codeUp}`}
                            onClick={() => setConfirmId(null)}
                          >
                            Cancelar
                          </button>
                        </div>
                      </div>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          )}
          {compareVersion && compareDiff ? (
            <div
              className="mt-3 rounded-[3px] border p-3"
              style={{ borderColor: "var(--border)", backgroundColor: "var(--surface)" }}
              aria-label={`Comparación de la versión anterior con el texto actual del inciso ${codeUp}`}
            >
              <p className="text-xs font-bold">
                Comparación con el texto actual de {codeUp}
              </p>
              {compareDiff.onlyA.length === 0 && compareDiff.onlyB.length === 0 ? (
                <p className="mt-1 text-xs leading-relaxed" style={{ color: "var(--dim)" }}>
                  Sin diferencias de texto: esta versión y el texto
                  actual dicen lo mismo línea por línea.
                </p>
              ) : (
                <>
                  <p className="mt-1 text-xs" style={{ color: "var(--dim)" }}>
                    {compareDiff.common} líneas coinciden en ambas.
                  </p>
                  {compareDiff.onlyA.length > 0 ? (
                    <div className="mt-2">
                      <p className="text-[11px] font-bold" style={{ color: "var(--ahv)" }}>
                        SOLO EN LA VERSIÓN ANTERIOR ({compareDiff.onlyA.length})
                      </p>
                      <ul className="mt-1 list-disc space-y-0.5 pl-5 text-xs leading-relaxed">
                        {compareDiff.onlyA.slice(0, 30).map((l, i) => (
                          <li key={i}>{l}</li>
                        ))}
                      </ul>
                      {compareDiff.onlyA.length > 30 ? (
                        <p className="text-[11px]" style={{ color: "var(--dim)" }}>
                          …y {compareDiff.onlyA.length - 30} líneas más.
                        </p>
                      ) : null}
                    </div>
                  ) : null}
                  {compareDiff.onlyB.length > 0 ? (
                    <div className="mt-2">
                      <p className="text-[11px] font-bold" style={{ color: "var(--accent)" }}>
                        SOLO EN EL TEXTO ACTUAL ({compareDiff.onlyB.length})
                      </p>
                      <ul className="mt-1 list-disc space-y-0.5 pl-5 text-xs leading-relaxed">
                        {compareDiff.onlyB.slice(0, 30).map((l, i) => (
                          <li key={i}>{l}</li>
                        ))}
                      </ul>
                      {compareDiff.onlyB.length > 30 ? (
                        <p className="text-[11px]" style={{ color: "var(--dim)" }}>
                          …y {compareDiff.onlyB.length - 30} líneas más.
                        </p>
                      ) : null}
                    </div>
                  ) : null}
                </>
              )}
            </div>
          ) : null}
          {message ? (
            <p className="mt-2 text-xs font-semibold" aria-live="polite">
              {message}
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

/** Columna del usuario: módulo con regla índigo a la izquierda (lenguaje
    del motor) con el editor completo. Su ÚNICA barra de trabajo
    (dentro de RichEditor) trae el icono de copiar, los formatos y el
    modo editar/vista previa: el copiar pega en su celda LO QUE LA
    COLUMNA IZQUIERDA ESTÉ VISUALIZANDO — el Ejemplo verbatim o la
    plantilla de Requerimientos — siempre con contenido y diseño
    (tablas como tablas, títulos y listas con su formato), en el
    código del editor. Si su celda ya tiene contenido, pregunta en la
    propia página si REEMPLAZA o AGREGA AL FINAL: nunca sobrescribe
    en silencio. */
function UserModule(props: {
  code: string;
  charTitle: string;
  leftView: LeftView;
  req?: CharRequirement;
  standardCode: string;
  /** Bloques del ejemplo para esta característica, o null cuando el
      estándar no tiene capa de ejemplo cargada: el copiar trabaja
      entonces solo con los Requerimientos. */
  exampleBlocks: RefBlock[] | null;
  draft: CharDraft;
  onChange: (patch: Partial<CharDraft>, immediate: boolean) => void;
  /** Estado DERIVADO de la característica (texto + palomitas de la
      lista de la izquierda): ya no hay selector de estado. El único
      control manual es «No aplica», que ninguna lista puede derivar. */
  status: Status;
  onToggleNoAplica: (mark: boolean) => void;
  textPlaceholder: string;
  textAriaLabel: string;
  notePlaceholder: string;
  noteAriaLabel: string;
  attachments: AttachmentInfo[];
  onFiles: (files: File[]) => void;
  onDeleteAttachment: (item: AttachmentInfo) => void;
  /** Etapa 4: identidad persistente del inciso e historial. */
  projectId: string;
  productTitle: string;
  onRestored: (draft: CharDraft) => void;
}) {
  const [asking, setAsking] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const maxLen = FIELDS.saveCharProgress.myText.maxLength;
  const req = props.req;
  const effectiveView: LeftView =
    props.exampleBlocks === null ? "req" : props.leftView;
  const sourceName =
    effectiveView === "ejemplo" ? "el Ejemplo" : "los Requerimientos del estándar";
  const sourceMarkdown =
    effectiveView === "ejemplo"
      ? refBlocksToMarkdown(props.exampleBlocks ?? [])
      : req
        ? requirementsToMarkdown(props.code, props.charTitle, req, props.standardCode)
        : "";

  const applyCopy = (next: string, doneMessage: string) => {
    if (maxLen && next.length > maxLen) {
      setAsking(false);
      setNotice(
        `Eso que se ve a la izquierda no cabe completo en esta celda junto con lo que ya tienes; la copia quedó sin hacer. Borra algo primero o cópialo por partes.`,
      );
      return;
    }
    props.onChange({ myText: next }, false);
    setAsking(false);
    setNotice(doneMessage);
  };

  const handleCopy = () => {
    if (sourceMarkdown.trim() === "") {
      setNotice(
        effectiveView === "ejemplo"
          ? "Esta sección no trae contenido de Ejemplo para copiar."
          : "Esta sección no trae requerimientos para copiar.",
      );
      return;
    }
    setNotice(null);
    if (props.draft.myText.trim() === "") {
      applyCopy(
        sourceMarkdown,
        effectiveView === "ejemplo"
          ? "Ejemplo copiado a tu celda, con su formato. Ya puedes adaptarlo: se guarda solo."
          : "Requerimientos copiados a tu celda como plantilla, con su formato. Construye lo tuyo solo con lo que pide el estándar: se guarda solo.",
      );
    } else {
      setAsking(true);
    }
  };

  const optionButton =
    "rounded-[3px] border px-3 py-1.5 text-xs font-semibold transition-colors";
  const optionStyle: CSSProperties = {
    borderColor: "var(--border)",
    backgroundColor: "var(--surface)",
    color: "var(--text)",
    minHeight: 32,
  };

  const belowBar = (
    <>
      {asking ? (
        <div
          className="mt-2 rounded-[3px] border p-3"
          style={{ borderColor: "var(--border)", backgroundColor: "var(--surface)" }}
          role="group"
          aria-label={`Tu celda ya tiene contenido: elige qué hacer con ${sourceName}`}
        >
          <p className="text-sm leading-relaxed">
            Tu celda ya tiene contenido. ¿Qué quieres hacer con {sourceName}{" "}
            que se ve a la izquierda?
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            <button
              type="button"
              className={optionButton}
              style={{ ...optionStyle, backgroundColor: "var(--accent)", color: "var(--on-fill)", borderColor: "var(--accent)" }}
              onClick={() =>
                applyCopy(sourceMarkdown, "Tu contenido se reemplazó con lo que se ve a la izquierda. Se guarda solo.")
              }
            >
              Reemplazar lo mío
            </button>
            <button
              type="button"
              className={optionButton}
              style={optionStyle}
              onClick={() =>
                applyCopy(
                  `${props.draft.myText.replace(/\s+$/, "")}\n\n${sourceMarkdown}`,
                  "Lo de la izquierda se agregó al final de tu celda. Se guarda solo.",
                )
              }
            >
              Agregar al final
            </button>
            <button
              type="button"
              className={optionButton}
              style={optionStyle}
              onClick={() => setAsking(false)}
            >
              Cancelar
            </button>
          </div>
        </div>
      ) : null}
      {notice ? (
        <p className="mt-1.5 text-[11px]" style={{ color: "var(--dim)" }} aria-live="polite">
          {notice}
        </p>
      ) : null}
    </>
  );

  return (
    <div
      className="rounded-[3px] p-3"
      style={{
        backgroundColor: "var(--surface)",
        border: "1px solid var(--border)",
        borderLeft: "3px solid var(--mine)",
      }}
    >
      {/* ——— Identidad PERSISTENTE del inciso (etapa 4, §5.1) ———
          Rótulo fijo que SOBREVIVE dentro del módulo de edición —
          en modo editar y en vista previa, y presente al guardar —:
          código completo, descripción oficial y producto. Es la
          referencia contra la sustitución accidental entre incisos:
          antes de pegar o reemplazar, el inciso dueño del editor
          está a la vista. */}
      <div
        className="sticky top-16 z-10 mb-3 rounded-[3px] border px-3 py-2"
        style={{
          backgroundColor: "var(--mine-soft)",
          borderColor: "var(--mine)",
        }}
        aria-label={`Estás editando el inciso ${props.code.toUpperCase()}: ${props.charTitle}. Producto ${props.code.slice(0, props.code.lastIndexOf("-"))}: ${props.productTitle}`}
      >
        <p className="text-[11px] font-bold uppercase" style={{ fontFamily: "var(--font-mono)", color: "var(--mine)" }}>
          Estás editando el inciso
        </p>
        <p className="mt-0.5 flex flex-wrap items-baseline gap-x-2 text-sm leading-snug">
          <span className="font-bold" style={{ fontFamily: "var(--font-mono)", color: "var(--principal)" }}>
            {props.code.toUpperCase()}
          </span>
          <span className="font-semibold">{props.charTitle}</span>
        </p>
        <p className="mt-0.5 text-[11px] leading-relaxed" style={{ color: "var(--dim)" }}>
          Producto {props.code.slice(0, props.code.lastIndexOf("-"))} ·{" "}
          {props.productTitle} — todo lo que escribas, pegues o restaures
          aquí pertenece a este inciso y a ningún otro.
        </p>
      </div>
      <div>
        <RichEditor
          value={props.draft.myText}
          onChange={(v) => props.onChange({ myText: v }, false)}
          ariaLabel={props.textAriaLabel}
          placeholder={props.textPlaceholder}
          maxLength={maxLen}
          attachments={props.attachments}
          onFiles={props.onFiles}
          onDeleteAttachment={props.onDeleteAttachment}
          emptyHint="Todavía no escribes lo tuyo en esta característica."
          copyAction={{
            ariaLabel:
              effectiveView === "ejemplo"
                ? `Copiar el Ejemplo a mi celda de la característica ${props.code}, con su formato`
                : `Copiar los Requerimientos del estándar a mi celda de la característica ${props.code} como plantilla, con su formato`,
            onClick: handleCopy,
            expanded: asking,
          }}
          belowBar={belowBar}
        />
      </div>
      {/* Ya NO hay botones de estado: el estado se deriva de tu
          texto y de las palomitas de la lista de verificación de la
          izquierda. Solo queda, discreto, el «No aplica». */}
      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5">
        <p className="min-w-0 flex-1 text-xs leading-relaxed" style={{ color: "var(--dim)" }}>
          {props.status === "no_aplica"
            ? "Marcada «No aplica»: queda fuera del cálculo hasta que le quites la marca."
            : "El estado se calcula solo, de tu texto y de la lista de verificación de la izquierda."}
        </p>
        <button
          type="button"
          aria-pressed={props.status === "no_aplica"}
          aria-label={
            props.status === "no_aplica"
              ? `Quitar la marca «No aplica» de la característica ${props.code}`
              : `Marcar la característica ${props.code} como «No aplica»`
          }
          onClick={() => props.onToggleNoAplica(props.status !== "no_aplica")}
          className="rounded-[3px] px-2 py-1 text-xs font-semibold underline decoration-dotted underline-offset-2 transition-colors"
          style={{ color: "var(--dim)", minHeight: 32 }}
        >
          {props.status === "no_aplica" ? "Quitar «No aplica»" : "Marcar «No aplica»"}
        </button>
      </div>
      <div className="mt-3">
        <AutoTextarea
          value={props.draft.note}
          onChange={(v) => props.onChange({ note: v }, false)}
          ariaLabel={props.noteAriaLabel}
          placeholder={props.notePlaceholder}
          maxLength={FIELDS.saveCharProgress.note.maxLength}
          minRows={1}
        />
      </div>
      <CharHistoryPanel
        projectId={props.projectId}
        code={props.code}
        currentText={props.draft.myText}
        onRestored={props.onRestored}
      />
    </div>
  );
}

/** Icono de revisión de texto (trazo tipo «spell-check»: la A con
    su palomita). */
function SpellCheckIcon(props: { size?: number }) {
  const size = props.size ?? 15;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d="m6 16 6-12 6 12" />
      <path d="M8 12h8" />
      <path d="m16 20 2 2 4-4" />
    </svg>
  );
}

const SPELL_KIND_LABEL: Record<SpellFindingData["kind"], string> = {
  desconocida: "Palabra no encontrada",
  repetida: "Palabra repetida",
  doble_espacio: "Doble espacio",
  minuscula_tras_punto: "Minúscula tras punto",
};

/* ————————————————— Panel de resultados de la revisión ortográfica ———
   Aparece bajo la banda de la característica de forma. Agrupa los
   hallazgos por característica; cada uno trae su contexto y tres
   salidas: aplicar una sugerencia (única vía que escribe, una
   ocurrencia a la vez), ignorarlo en esta corrida, o declarar la
   palabra correcta (entra a la lista blanca del proyecto). Cero
   hallazgos es la evidencia objetiva para palomear «Sin errores
   ortográficos» en la lista de la característica de forma, cuyo
   estado se deriva de sus palomitas. */
function SpellCheckPanel(props: {
  productId: string;
  groups: SpellGroupData[];
  total: number;
  hasAnyText: boolean;
  charTitleOf: (charKey: string) => string;
  busy: boolean;
  findingId: (charKey: string, f: SpellFindingData) => string;
  onDismiss: (id: string) => void;
  onApply: (charKey: string, f: SpellFindingData, suggestion: string) => void;
  onWhitelist: (word: string) => void;
  onClose: () => void;
}) {
  return (
    <section
      aria-label={`Resultados de la revisión ortográfica del producto ${props.productId}`}
      className="rounded-[3px] border p-4"
      style={{
        borderColor: "var(--principal)",
        backgroundColor: "var(--surface)",
      }}
    >
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <span style={{ color: "var(--principal)" }}>
          <SpellCheckIcon size={18} />
        </span>
        <h4
          className="min-w-0 flex-1 text-base font-semibold leading-snug"
          style={{ fontFamily: "var(--font-display)", color: "var(--principal)" }}
        >
          {props.total === 0
            ? `Sin hallazgos: ortografía limpia en el producto ${props.productId}`
            : `${props.total} ${props.total === 1 ? "hallazgo" : "hallazgos"} en el producto ${props.productId}`}
        </h4>
        <button
          type="button"
          onClick={props.onClose}
          aria-label="Cerrar el panel de la revisión ortográfica"
          className="rounded-[3px] border px-2.5 py-1 text-sm font-medium"
          style={{
            borderColor: "var(--border)",
            backgroundColor: "var(--surface)",
            color: "var(--dim)",
            minHeight: 32,
          }}
        >
          Cerrar
        </button>
      </div>

      {props.total === 0 ? (
        <p className="mt-2 text-sm leading-relaxed" style={{ color: "var(--dim)" }}>
          {props.hasAnyText
            ? "Tu texto de este producto no presentó hallazgos. Ese cero es tu evidencia para palomear «Sin errores ortográficos» en la lista de la característica de forma: su estado se deriva de esas palomitas."
            : "Todavía no hay texto tuyo en este producto para revisar."}
        </p>
      ) : (
        <>
          <p className="mt-2 text-sm leading-relaxed" style={{ color: "var(--dim)" }}>
            La revisión no corrige nada por sí misma: cada cambio entra solo
            con tu clic en una sugerencia, una ocurrencia a la vez.
          </p>
          <div className="mt-3 flex flex-col gap-5">
            {props.groups.map((g) => (
              <div key={g.charKey}>
                <p className="flex flex-wrap items-baseline gap-x-2">
                  <span
                    className="rounded-[3px] px-2 py-0.5 text-sm font-bold"
                    style={{
                      fontFamily: "var(--font-mono)",
                      backgroundColor: "var(--accent-soft)",
                      color: "var(--accent)",
                    }}
                  >
                    {g.charKey}
                  </span>
                  <span className="text-sm font-medium">
                    {props.charTitleOf(g.charKey)}
                  </span>
                </p>
                <ul className="mt-2 flex flex-col gap-2">
                  {g.findings.map((f) => {
                    const id = props.findingId(g.charKey, f);
                    return (
                      <li
                        key={id}
                        className="rounded-[3px] border p-3"
                        style={{
                          borderColor: "var(--border)",
                          backgroundColor: "var(--surface-alt)",
                        }}
                      >
                        <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
                          <span
                            className="rounded-[3px] px-2 py-0.5 text-[11px] font-bold uppercase"
                            style={{
                              fontFamily: "var(--font-mono)",
                              backgroundColor: "var(--principal)",
                              color: "var(--on-fill)",
                            }}
                          >
                            {SPELL_KIND_LABEL[f.kind]}
                          </span>
                          {f.kind === "doble_espacio" ? (
                            <span className="text-sm" style={{ color: "var(--dim)" }}>
                              dos o más espacios seguidos
                            </span>
                          ) : (
                            <span
                              className="text-sm font-bold"
                              style={{ fontFamily: "var(--font-mono)" }}
                            >
                              {f.word}
                            </span>
                          )}
                        </p>
                        <p
                          className="mt-1.5 text-sm italic leading-relaxed"
                          style={{ color: "var(--dim)" }}
                        >
                          «{f.context}»
                        </p>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {f.suggestions.map((s) => (
                            <button
                              key={s}
                              type="button"
                              disabled={props.busy}
                              onClick={() => props.onApply(g.charKey, f, s)}
                              aria-label={
                                f.kind === "doble_espacio"
                                  ? `Dejar un solo espacio en la característica ${g.charKey}`
                                  : f.kind === "repetida"
                                    ? `Dejar «${s}» una sola vez en la característica ${g.charKey}`
                                    : `Aplicar la sugerencia «${s}» en la característica ${g.charKey}`
                              }
                              className="rounded-[3px] border px-2.5 py-1 text-sm font-semibold transition-opacity disabled:opacity-60"
                              style={{
                                borderColor: "var(--accent)",
                                backgroundColor: "var(--surface)",
                                color: "var(--accent)",
                                minHeight: 32,
                              }}
                            >
                              {f.kind === "doble_espacio"
                                ? "Dejar un solo espacio"
                                : f.kind === "repetida"
                                  ? `Dejar «${s}» una sola vez`
                                  : `Aplicar «${s}»`}
                            </button>
                          ))}
                          {f.kind === "desconocida" ? (
                            <button
                              type="button"
                              disabled={props.busy}
                              onClick={() => props.onWhitelist(f.word)}
                              aria-label={`Declarar «${f.word}» como palabra correcta en este proyecto y no volver a marcarla`}
                              className="rounded-[3px] border px-2.5 py-1 text-sm font-medium transition-opacity disabled:opacity-60"
                              style={{
                                borderColor: "var(--border)",
                                backgroundColor: "var(--surface)",
                                color: "var(--text)",
                                minHeight: 32,
                              }}
                            >
                              La palabra es correcta
                            </button>
                          ) : null}
                          <button
                            type="button"
                            onClick={() => props.onDismiss(id)}
                            aria-label={`Ignorar este hallazgo por ahora en la característica ${g.charKey}`}
                            className="rounded-[3px] px-2.5 py-1 text-sm font-medium"
                            style={{ color: "var(--dim)", minHeight: 32 }}
                          >
                            Ignorar por ahora
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </>
      )}
    </section>
  );
}

function CharRow(props: {
  projectId: string;
  onRestored: (draft: CharDraft) => void;
  product: ProductDef;
  letter: string;
  text: string;
  isKey: boolean;
  /** Característica de forma: su criterio regula cómo debe estar
      creado el documento del producto, no un contenido que redactar. */
  isForm?: boolean;
  req?: CharRequirement;
  standardCode: string;
  exampleBlocks: RefBlock[] | null;
  draft: CharDraft;
  onChange: (patch: Partial<CharDraft>, immediate: boolean) => void;
  /** Estado derivado de la característica y su lista activable. */
  status: Status;
  checks: CharChecks;
  onToggleCheck: (itemIndex: number, checked: boolean) => void;
  onToggleNoAplica: (mark: boolean) => void;
  attachments: AttachmentInfo[];
  onFiles: (files: File[]) => void;
  onDeleteAttachment: (item: AttachmentInfo) => void;
  /** Solo en la característica de forma: el botón que corre la
      revisión ortográfica de todo el producto. */
  spellCheck?: { busy: boolean; onRun: () => void };
}) {
  const code = charKey(props.product.id, props.letter);
  const [leftView, setLeftView] = useState<LeftView>(storedLeftView);
  const changeLeftView = (view: LeftView) => {
    rememberLeftView(view);
    setLeftView(view);
  };
  if (props.isForm) {
    // ——— Característica de forma: SIN editor ———
    // Su criterio no pide redactar nada: dice cómo debe estar
    // creado el documento del producto (presentación, datos de
    // identificación, firma). Se presenta en UNA sola columna, a
    // todo el ancho, como franja de lectura de referencia. Su
    // estado se DERIVA de las palomitas de su lista (no tiene
    // editor, así que no se le exige texto: todas palomeadas =
    // «Cumple»), con la misma regla de herencia y el mismo «No
    // aplica» discreto que las demás características. Su texto y
    // notas guardados no se tocan.
    return (
      <section aria-label={`Característica ${code} (forma del documento)`} className="border-t pt-5" style={{ borderColor: "var(--border)" }}>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <span
            className="rounded-[3px] px-2 py-1 text-sm font-bold"
            style={{
              fontFamily: "var(--font-mono)",
              backgroundColor: "var(--accent-soft)",
              color: "var(--accent)",
            }}
          >
            {code}
          </span>
          <h3
            className="min-w-0 flex-1 text-base font-semibold leading-snug"
            style={{ fontFamily: "var(--font-display)", color: "var(--principal)" }}
          >
            {props.text}
          </h3>
          <KindPill text="FORMA DEL DOCUMENTO" outline />
          <StatusPill status={props.status} />
        </div>

        <div
          className="mt-3 rounded-[3px] border-l-[3px] p-4"
          style={{
            backgroundColor: "var(--ref-soft)",
            borderLeftColor: "var(--principal)",
          }}
        >
          <Eyebrow color="var(--ref)">Forma del documento · Solo lectura</Eyebrow>
          <div className="mt-3">
            {props.req ? (
              <RequirementsView
                req={props.req}
                standardCode={props.standardCode}
                code={code}
                checks={props.checks}
                onToggleCheck={props.onToggleCheck}
              />
            ) : (
              <p className="text-sm leading-relaxed">{props.text}</p>
            )}
          </div>
          {props.spellCheck ? (
            <div
              className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 border-t pt-3"
              style={{ borderColor: "var(--border)" }}
            >
              <button
                type="button"
                onClick={props.spellCheck.onRun}
                disabled={props.spellCheck.busy}
                aria-label={`Revisar la ortografía de mi texto en todas las características del producto ${props.product.id}`}
                className="flex items-center gap-2 rounded-[3px] border px-3 py-1.5 text-sm font-semibold transition-opacity disabled:opacity-60"
                style={{
                  borderColor: "var(--principal)",
                  backgroundColor: "var(--surface)",
                  color: "var(--principal)",
                  minHeight: 36,
                }}
              >
                <SpellCheckIcon size={16} />
                {props.spellCheck.busy
                  ? "Revisando…"
                  : "Revisar ortografía del producto"}
              </button>
              <p className="text-xs leading-relaxed" style={{ color: "var(--dim)" }}>
                Este inciso pide el documento «sin errores ortográficos»: la
                revisión corre sobre tu texto de todas las características de
                este producto y no cambia nada por sí misma.
              </p>
            </div>
          ) : null}
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
          <p className="min-w-0 flex-1 text-xs leading-relaxed" style={{ color: "var(--dim)" }}>
            {props.status === "no_aplica"
              ? "Marcada «No aplica»: queda fuera del cálculo hasta que le quites la marca."
              : "Se verifica contra el documento del producto ya hecho; no lleva texto propio. Su estado se deriva de las palomitas de su lista."}
          </p>
          <button
            type="button"
            aria-pressed={props.status === "no_aplica"}
            aria-label={
              props.status === "no_aplica"
                ? `Quitar la marca «No aplica» de la característica ${code}`
                : `Marcar la característica ${code} como «No aplica»`
            }
            onClick={() => props.onToggleNoAplica(props.status !== "no_aplica")}
            className="rounded-[3px] px-2 py-1 text-xs font-semibold underline decoration-dotted underline-offset-2 transition-colors"
            style={{ color: "var(--dim)", minHeight: 32 }}
          >
            {props.status === "no_aplica" ? "Quitar «No aplica»" : "Marcar «No aplica»"}
          </button>
        </div>
      </section>
    );
  }
  return (
    <section aria-label={`Característica ${code}`} className="border-t pt-5" style={{ borderColor: "var(--border)" }}>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <span
          className="rounded-[3px] px-2 py-1 text-sm font-bold"
          style={{
            fontFamily: "var(--font-mono)",
            backgroundColor: "var(--accent-soft)",
            color: "var(--accent)",
          }}
        >
          {code}
        </span>
        <h3
          className="min-w-0 flex-1 text-base font-semibold leading-snug"
          style={{ fontFamily: "var(--font-display)", color: "var(--principal)" }}
        >
          {props.text}
        </h3>
        {props.isKey ? (
          <span
            className="rounded-[3px] px-2 py-1 text-[11px] font-bold"
            style={{
              fontFamily: "var(--font-mono)",
              backgroundColor: "var(--principal)",
              color: "var(--on-fill)",
            }}
          >
            CARACTERÍSTICA CLAVE
          </span>
        ) : null}
        <StatusPill status={props.status} />
      </div>

      <div className="mt-3 grid items-start gap-3 lg:grid-cols-[minmax(0,11fr)_minmax(0,9fr)]">
        <UserModule
          code={code}
          charTitle={props.text}
          leftView={leftView}
          req={props.req}
          standardCode={props.standardCode}
          exampleBlocks={props.exampleBlocks}
          draft={props.draft}
          onChange={props.onChange}
          status={props.status}
          onToggleNoAplica={props.onToggleNoAplica}
          textPlaceholder={
            props.exampleBlocks === null
              ? "Escribe aquí lo tuyo para esta característica: tu dato, tu decisión, tu evidencia… Puedes usar títulos, listas, tablas e imágenes."
              : "Escribe aquí lo tuyo para esta característica: tu dato, tu decisión, tu evidencia… Puedes usar títulos, listas, tablas e imágenes, como en el ejemplo."
          }
          textAriaLabel={`Mi texto en la característica ${code}`}
          notePlaceholder="Notas / evidencia: dónde está el archivo, qué falta, qué dijo el evaluador…"
          noteAriaLabel={`Notas y evidencia de la característica ${code}`}
          attachments={props.attachments}
          onFiles={props.onFiles}
          onDeleteAttachment={props.onDeleteAttachment}
          projectId={props.projectId}
          productTitle={props.product.title}
          onRestored={props.onRestored}
        />
        <LeftColumn
          code={code}
          charTitle={props.text}
          view={leftView}
          onViewChange={changeLeftView}
          req={props.req}
          standardCode={props.standardCode}
          exampleBlocks={props.exampleBlocks}
          checks={props.checks}
          onToggleCheck={props.onToggleCheck}
        />
      </div>
    </section>
  );
}

/* ————————————————— Desempeño: guía de observación —————————————————
   Un desempeño NO es un producto ni un documento: su finalidad es
   ser OBSERVADO por el evaluador mientras se realiza, no producir
   un texto. Su tratamiento es, por tanto, distinto al de las
   características de producto:
   - SIN PDF: ProductView no le ofrece «PDF del producto» y el PDF
     del proyecto lo lista aparte, en la sección «Desempeños
     observados», nunca como documento-producto.
   - SIN editor de documento: ni área de texto con barra de formato,
     ni copiar-plantilla, ni vista de documento, ni adjuntos.
   - En su lugar, una GUÍA DE OBSERVACIÓN en su gama propia (--perf,
     la misma de su chip en el tablero): la lista oficial de
     criterios como lista de verificación visual — cada criterio se
     marca como practicado/demostrado y la marca se guarda por
     proyecto en guide_progress con la clave «<desempeño>-<n>»
     (cumple = practicado), sin tocar el texto guardado de su fila —,
     el selector de estado del punto EN EL ENCABEZADO, en el sitio
     donde antes la pastilla solo lo leía (ya no hay bloque de estado
     al final de la vista), y UN solo campo breve de Evidencia: la
     referencia que lo respalda (fecha de la sesión, registro,
     constancia), que es el campo de notas de su fila.
   - El estado usa vocabulario PROPIO de desempeño (Pendiente /
     En práctica / Revisado / No aplica) sobre los mismos valores
     guardados: «Revisado» es el valor cumple, el que sigue contando
     como punto verificado en el total del estándar (EC1835, 106;
     EC1836, 84). Con todos los criterios practicados, «Revisado» se
     destaca como paso sugerido, sin cambiar el estado solo. */
function PerformanceRow(props: {
  product: ProductDef;
  info?: PerformanceInfoDef;
  req?: CharRequirement;
  products: ProductDef[];
  draft: CharDraft;
  onChange: (patch: Partial<CharDraft>, immediate: boolean) => void;
  getGuideDraft: (itemKey: string) => GuideDraft;
  onGuideChange: (
    itemKey: string,
    patch: Partial<GuideDraft>,
    immediate: boolean,
  ) => void;
  onOpenProduct: (id: string) => void;
}) {
  const p = props.product;
  const info = props.info;
  const shortTitle = info?.shortTitle ?? p.title;
  const criteria = info?.criteria ?? props.req?.required ?? [];
  const criterionKey = (i: number) => `${p.id}-${i + 1}`;
  const isPracticed = (i: number) =>
    props.getGuideDraft(criterionKey(i)).status === "cumple";
  const practicedCount = criteria.filter((_, i) => isPracticed(i)).length;
  return (
    <section aria-label={`Desempeño ${p.id}`} className="mt-8 border-t pt-5" style={{ borderColor: "var(--border)" }}>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <span
          className="rounded-[3px] px-2 py-1 text-sm font-bold"
          style={{
            fontFamily: "var(--font-mono)",
            backgroundColor: "var(--perf)",
            color: "var(--on-fill)",
          }}
        >
          {p.id}
        </span>
        <h3
          className="min-w-0 flex-1 text-base font-semibold leading-snug"
          style={{ fontFamily: "var(--font-display)", color: "var(--principal)" }}
        >
          {shortTitle} — lo observa el evaluador
        </h3>
        <KindPill text="DESEMPEÑO" perf />
        {/* El estado se cambia AQUÍ, en el encabezado, en el sitio
            donde antes la pastilla solo lo LEÍA: el selector con el
            vocabulario propio del desempeño (Pendiente / En
            práctica / Revisado / No aplica), sin tener que bajar
            hasta el final de la vista. */}
        <StatusButtons
          charLabel={`el desempeño ${p.id}`}
          groupLabel={`Estado del desempeño ${p.id}: ${shortTitle}`}
          options={PERFORMANCE_STATUS_OPTIONS}
          suggestedValue={
            criteria.length > 0 && practicedCount === criteria.length
              ? "cumple"
              : undefined
          }
          value={props.draft.status}
          onChange={(s) => props.onChange({ status: s }, true)}
        />
      </div>
      {criteria.length > 0 &&
      practicedCount === criteria.length &&
      props.draft.status !== "cumple" ? (
        <p className="mt-2.5 text-xs font-semibold leading-relaxed" style={{ color: "var(--perf)" }}>
          Ya marcaste practicados los {criteria.length} criterios de
          este desempeño: el paso que sigue es marcarlo «Revisado»,
          aquí arriba.
        </p>
      ) : null}

      {/* Guía de observación: los criterios oficiales como lista de
          verificación. Tocar un criterio lo marca practicado (o lo
          desmarca) y se guarda solo, por proyecto. */}
      <div
        className="mt-4 rounded-[3px] border p-4 sm:p-5"
        style={{ borderColor: "var(--perf)", backgroundColor: "var(--perf-soft)" }}
      >
        <p className="flex flex-wrap items-center gap-2">
          <span style={{ color: "var(--perf)" }}>
            <EyeIcon size={15} />
          </span>
          <Eyebrow color="var(--perf)">Guía de observación · Lo que el evaluador observa</Eyebrow>
          <span
            className="ml-auto text-xs font-bold"
            style={{ fontFamily: "var(--font-mono)", color: "var(--perf)" }}
            aria-label={`${practicedCount} de ${criteria.length} criterios practicados en el desempeño ${p.id}`}
          >
            {practicedCount}/{criteria.length} practicados
          </span>
        </p>
        {info ? (
          <p className="mt-3 text-sm font-semibold leading-relaxed">{info.statement}</p>
        ) : null}
        <ul className="mt-2">
          {criteria.map((criterion, i) => {
            const done = isPracticed(i);
            return (
              <li key={i} className="border-t" style={{ borderColor: "var(--border)" }}>
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={done}
                  aria-label={`Marcar como practicado el criterio ${i + 1} del desempeño ${p.id}: ${criterion}`}
                  onClick={() =>
                    props.onGuideChange(
                      criterionKey(i),
                      { status: done ? "pendiente" : "cumple" },
                      true,
                    )
                  }
                  className="flex w-full items-start gap-3 py-2.5 text-left"
                  style={{ minHeight: 44 }}
                >
                  <span
                    aria-hidden="true"
                    className="mt-0.5 flex h-[22px] w-[22px] flex-none items-center justify-center rounded-[3px] border"
                    style={{
                      borderColor: "var(--perf)",
                      backgroundColor: done ? "var(--perf)" : "var(--surface)",
                      color: "var(--on-fill)",
                    }}
                  >
                    {done ? <CheckIcon size={14} /> : null}
                  </span>
                  <span
                    aria-hidden="true"
                    className="flex-none text-sm font-bold"
                    style={{ fontFamily: "var(--font-mono)", color: "var(--perf)" }}
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span
                    className="min-w-0 flex-1 text-sm leading-relaxed"
                    style={{ color: done ? "var(--text)" : "var(--dim)" }}
                  >
                    {criterion}
                  </span>
                  <span
                    aria-hidden="true"
                    className="flex-none text-[11px] font-bold uppercase"
                    style={{ fontFamily: "var(--font-mono)", color: done ? "var(--perf)" : "var(--dim)" }}
                  >
                    {done ? "Practicado" : "Por practicar"}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
        {info ? (
          <>
            <div className="mt-4">
              <PanelLabel>En la práctica</PanelLabel>
              <p className="mt-1.5 text-sm leading-relaxed">{info.explain}</p>
            </div>
            {info.observedIn.length > 0 ? (
              <div className="mt-4">
                <PanelLabel>Se observa en</PanelLabel>
                <div className="mt-1.5">
                  <ObservedInChips
                    productIds={info.observedIn}
                    products={props.products}
                    onOpenProduct={props.onOpenProduct}
                  />
                </div>
              </div>
            ) : null}
          </>
        ) : null}
      </div>

      {/* Bajo la guía queda solo su único campo: la referencia breve
          de la evidencia — no un documento editable. El estado ya no
          vive aquí: se cambia arriba, en el encabezado. */}
      <div
        className="mt-3 rounded-[3px] border p-4"
        style={{
          borderColor: "var(--border)",
          backgroundColor: "var(--surface)",
          borderLeft: "3px solid var(--perf)",
        }}
      >
        <PanelLabel>Evidencia · La referencia que lo respalda</PanelLabel>
        <div className="mt-2.5">
          <AutoTextarea
            value={props.draft.note}
            onChange={(v) => props.onChange({ note: v }, false)}
            ariaLabel={`Evidencia del desempeño ${p.id}`}
            placeholder={
              info?.notePlaceholder ??
              "Fecha de la sesión, registro, constancia que lo respalda…"
            }
            maxLength={FIELDS.saveCharProgress.note.maxLength}
            minRows={2}
          />
        </div>
        <p className="mt-2 text-xs leading-relaxed" style={{ color: "var(--dim)" }}>
          Una referencia breve — fecha, registro o constancia —, no un documento.
        </p>
      </div>
    </section>
  );
}
