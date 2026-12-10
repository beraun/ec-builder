// Perfiles de estilo editorial (etapa 3 de la evolución universal
// del constructor, §2 y §3 del mandato): la identidad de
// presentación de los documentos como CONFIGURACIÓN, no como
// código. Un perfil reúne los textos de portada/encabezado/pie
// (con {proyecto} como variable), los colores, la tipografía y los
// tamaños base, los márgenes de página y la escala de espaciados
// entre bloques. El motor de PDF (pdf.ts) lee los valores del
// perfil asignado al proyecto: ningún valor de identidad queda
// escrito en el motor, y cambiar de perfil jamás toca el contenido
// documental — solo cambia cómo se presenta.
//
// Los perfiles viven en el servidor (tabla style_profiles) y se
// gestionan con las acciones listStyleProfiles / createStyleProfile
// / updateStyleProfile / duplicateStyleProfile / deleteStyleProfile
// / restoreStyleProfile / setProjectProfile. Este módulo trae el
// TIPO de la configuración y la configuración canónica integrada,
// que sirve de base al editor y de respaldo local si la lista del
// servidor aún no llegó: «neutro» (profesional y genérico, sin
// nombre de persona ni consultoría: el predeterminado de los
// proyectos nuevos). Los valores canónicos del servidor viven en
// server/src/profile-defaults.ts y deben coincidir con estos.

/** Espaciados entre bloques, en puntos (la misma escala que el
    motor aplica con colapso de separaciones: al coincidir la de
    cierre de un bloque con la de apertura del siguiente manda solo
    la mayor). */
export interface ProfileSpacing {
  paragraphAfter: number;
  subtitleBefore: number;
  subtitleAfter: number;
  leadInAfter: number;
  tableBefore: number;
  tableAfter: number;
  figureBefore: number;
  figureAfter: number;
  listAfter: number;
}

/** Tamaños base del documento, en puntos. Las microtipografías
    ligadas a la geometría fija de portada/encabezado/pie (titular
    de portada, firma del encabezado, folio) no forman parte del
    perfil: son geometría del motor, igual para todos los perfiles. */
export interface ProfileSizes {
  body: number;
  bodyLeading: number;
  quote: number;
  quoteLeading: number;
  heading: number;
  headingLeading: number;
  sub1: number;
  sub2: number;
  sub3: number;
  tableHead: number;
  tableHeadLeading: number;
  tableBody: number;
  tableLeading: number;
  codeCell: number;
}

export interface ProfileColors {
  /** Acento: reglas, rótulos, pastillas, enlaces, filetes. */
  accent: string;
  /** Principal: titulares, encabezados de tabla, firma. */
  principal: string;
  /** Tinta del cuerpo de texto. */
  ink: string;
  /** Texto atenuado: citas, rol de la firma, pies de imagen. */
  muted: string;
  /** Reglas y bordes finos. */
  line: string;
  /** Superficie suave: motivo de portada. */
  surface: string;
  /** Cebra de filas alternas en tablas. */
  zebra: string;
}

/** Márgenes de página en puntos (carta, 612 × 792). `bottom` es el
    margen inferior desde el borde de la hoja: el contenido llega
    hasta 792 − bottom y el pie se dibuja dentro de ese margen. */
export interface ProfileMargins {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

export interface StyleProfileConfig {
  /** Nombre que firma el encabezado interior (puede ir vacío). */
  headerName: string;
  /** Rol o descriptor junto a la firma del encabezado. */
  headerRole: string;
  /** Primera línea del lockup de portada. */
  coverLine1: string;
  /** Segunda línea del lockup de portada. */
  coverLine2: string;
  /** Pie de página interior; {proyecto} se sustituye por el nombre
      del proyecto al exportar. */
  footerText: string;
  /** ¿Se dibuja el monograma/marca en portada y encabezado? Solo
      tiene sentido con una identidad propia que lo tenga. */
  showMonogram: boolean;
  colors: ProfileColors;
  /** Tipografía del cuerpo: las fuentes incrustadas del motor son
      Inter (sans) y Cousine (mono); los titulares y las etiquetas
      conservan su familia del motor. */
  bodyFont: "inter" | "cousine";
  sizes: ProfileSizes;
  margins: ProfileMargins;
  spacing: ProfileSpacing;
}

export const NEUTRO_PROFILE_ID = "neutro";


/** El perfil NEUTRO profesional predeterminado: membrete genérico
    (el expediente y el nombre del proyecto), acento sobrio, sin
    monograma y sin ningún nombre de persona ni consultoría. Trae
    los tamaños, márgenes y espaciados base de la herramienta: las
    reglas universales de calidad editorial (uniones,
    anchos por contenido, encabezados repetidos, higiene) no
    dependen del perfil y funcionan igual con cualquiera. */
export const NEUTRO_CONFIG: StyleProfileConfig = {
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
  sizes: {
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
  },
  margins: { left: 53.3, right: 53.35, top: 64, bottom: 61 },
  spacing: {
    paragraphAfter: 6,
    subtitleBefore: 8,
    subtitleAfter: 6,
    leadInAfter: 6,
    tableBefore: 8,
    tableAfter: 8,
    figureBefore: 8,
    figureAfter: 8,
    listAfter: 6,
  },
};

/** "#3D5A80" → [61, 90, 128]. Ante un valor inválido devuelve el
    color de respaldo (negro suave) — la validación real
    ocurre en el servidor al guardar el perfil. */
export function hexToRgb(hex: string, fallback: [number, number, number]): [number, number, number] {
  const m = /^#([0-9a-fA-F]{6})$/.exec(hex.trim());
  if (!m) return fallback;
  const n = parseInt(m[1] ?? "000000", 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** Sustituye la variable {proyecto} en los textos del perfil. */
export function applyProjectVar(text: string, projectName: string): string {
  return text.split("{proyecto}").join(projectName);
}
