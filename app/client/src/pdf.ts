// Generador de PDF del constructor — solo con el contenido del
// usuario, presentado con el PERFIL DE ESTILO del proyecto.
//
// LA IDENTIDAD DE PRESENTACIÓN (textos de portada, encabezado y
// pie, paleta, márgenes y escala de espaciados) vive en
// los PERFILES DE ESTILO (client/src/profiles.ts): configuración
// que el motor lee del perfil asignado al proyecto, sin ningún
// valor de identidad propio. Con cualquier perfil el mismo motor
// produce el mismo contenido con la identidad de ese perfil. Las
// reglas universales de calidad editorial (paginación, uniones,
// anchos, higiene) no dependen del perfil.
//
// El formato del expediente (todos los textos, colores y marcas
// salen del PERFIL DE ESTILO activo):
// - Portada «Editorial sobria»: filete fino bajo el encabezado,
//   kicker con el elemento/estándar, titular principal con el
//   NOMBRE DEL PROYECTO (nunca el cliente/organización), título
//   del producto como línea de descripción, folio Cousine en el
//   acento del perfil y el motivo inclinado con la marca en la
//   esquina inferior derecha. La portada NO lleva etiquetas de
//   trabajo («Expediente para revisión») ni fecha: el documento
//   ES el producto.
// - Interior carta: encabezado con los textos del perfil y regla
//   en su línea; pie con el texto del perfil (con {proyecto}) y
//   folio (marca diagonal + número); títulos de sección con
//   numeral blanco Cousine sobre la pastilla inclinada en el
//   acento del perfil a la IZQUIERDA del título (el título se
//   envuelve en el ancho restante a su derecha) y el rótulo del
//   inciso (código mono, p. ej. «1.3-G») ALINEADO A LA DERECHA en
//   su propia línea sobre el título; tablas con fila de
//   encabezado en el color principal del perfil y texto blanco;
//   listas numeradas como renglones reglados con número Cousine.
// - El contenido es SOLO el del usuario: su texto del editor (Markdown
//   ligero: títulos, listas, tablas, citas, negritas/cursivas/código)
//   y sus imágenes adjuntas. Sin metadatos de trabajo: ni el estado
//   ni las notas de cada característica se imprimen. El Ejemplo
//   nunca entra aquí.
// - Las características DE FORMA (isForm) NO imprimen sección en el
//   PDF — ni rótulo, ni título, ni cuerpo — en ninguna exportación
//   (por producto o por proyecto, EC1835 y EC1836): la forma es una
//   propiedad DEL documento (su presentación en formato digital o
//   físico, clara y sin errores ortográficos), no un contenido
//   dentro de él; el documento mismo la acredita al existir. La
//   característica sigue existiendo y marcándose en la herramienta
//   y su avance sigue contando igual; solo deja de imprimirse.
// - Los DESEMPEÑOS tampoco se imprimen — ni como productos ni en
//   una sección propia — en ninguna exportación: el expediente de
//   evaluación lo arma el EVALUADOR, no el candidato; el candidato
//   no entrega desempeños, los observa y registra el evaluador
//   durante la evaluación. El PDF (por producto y por proyecto,
//   EC1835 y EC1836) queda SOLO con los productos, en orden, con
//   sus características. En la herramienta los desempeños conservan
//   su guía de observación, sus criterios y su estado como
//   preparación personal; solo dejan de imprimirse.
// - PAGINACIÓN (regla compartida del motor, clase Doc): cada
//   apartado abre como bloque inseparable — rótulo + título + inicio
//   del contenido se miden con las alturas reales y pasan juntos a
//   la página siguiente si no caben —; párrafos y citas se parten
//   solo dejando al menos dos líneas de cada lado (sin viudas ni
//   huérfanas; lo corto se mueve junto); las listas no abren ni
//   cierran con un solo renglón — salvo el primer ítem de una lista
//   introducida por un rótulo (encabezado del inciso, ##/###,
//   párrafo en negrita completa o párrafo en redonda): ese ítem
//   viaja CON su rótulo, que ya se midió junto a él, y el resto de
//   la lista fluye normal —; las tablas repiten su encabezado
//   al continuar, nunca lo dejan solo al pie y mantienen cada fila
//   completa; imagen y su pie viajan juntos. UNIÓN ENCABEZADO–
//   INTRO–TABLA: cuando el primer bloque tras el encabezado de un
//   inciso es un párrafo que INTRODUCE una tabla (la tabla es el
//   bloque inmediatamente siguiente), el grupo medido es
//   encabezado + párrafo introductorio COMPLETO + encabezado de
//   la tabla + su primera fila: si no cabe en el espacio restante,
//   todo el grupo pasa a la página siguiente; si la introducción
//   es tan larga que el grupo excede una página, manda el corte
//   ordinario de ≥2 líneas por lado y el encabezado de la tabla
//   nunca queda solo al pie sin su primera fila. Todo se calcula contra
//   el espacio real hasta el margen inferior (BOTTOM), respetando
//   encabezado y pie: sin saltos fijos ni parches por inciso.
// - ESPACIADO ENTRE BLOQUES con colapso de separaciones (como en
//   CSS) y UNA SOLA ESCALA para todos los productos y estándares
//   bajo el perfil activo (ver la nota junto a la clase Doc): la
//   del perfil integrado es la escala base de la herramienta:
//   párrafo 6 pt después, tabla y figura 8 pt antes y 8 pt
//   después, subtítulo 8 pt antes y 6 pt después, lista/cita
//   6 pt después. Cuando la
//   separación de cierre de un bloque coincide con la de apertura
//   del siguiente se aplica SOLO la mayor, nunca la suma; la
//   separación que no cabe antes del margen inferior se trunca
//   (el bloque abre en la página siguiente sin aire heredado). El
//   Markdown del usuario separa los bloques con una línea en blanco
//   y eso basta: el espaciado lo pone el motor, no el texto.
// - SUBTÍTULOS INSEPARABLES: un subtítulo — encabezado Markdown
//   (##/###) o párrafo corrido en negrita completa, que es como
//   el usuario titula sus apartados dentro de una característica — se
//   mide junto con el INICIO del bloque que le sigue (dos líneas
//   de párrafo o cita, primer ítem COMPLETO de lista — con el
//   segundo si el primero es de una línea —, encabezado +
//   primera fila de tabla) y, si no caben juntos, pasan juntos a
//   la página siguiente. La misma medición (listStartReserve)
//   cubre al párrafo en redonda que introduce una lista, y al
//   dibujar la lista su primer ítem no se separa del rótulo
//   aunque sea el único que cabe en la página (listIntroduced).
// - HIGIENE DE TEXTO: las entidades HTML que el texto del usuario
//   pueda traer de otras herramientas («&#x20;», «&amp;», «&nbsp;»)
//   se DECODIFICAN al parsear el Markdown, antes de construir los
//   segmentos: nunca se imprimen como texto literal. Y al reunir
//   las palabras de segmentos con formato (negrita/cursiva) no se
//   introduce espacio antes de la puntuación que se pega a la
//   palabra anterior (coma, punto, dos puntos, cierres): «(AMVO)»
//   seguido de coma se imprime «(AMVO),», jamás «(AMVO) ,».
// - ANCHOS DE COLUMNA POR CONTENIDO: el reparto de anchos de una
//   tabla pesa la cantidad de texto VISIBLE de cada columna (sin
//   marcas Markdown): 70 % de su largo máximo y 30 % de su
//   promedio, con el encabezado pesando la mitad que el cuerpo, y
//   topes de legibilidad por columna (mínimo 64 pt, nunca menos
//   que su palabra más larga sin partirse, y ninguna columna
//   deja a las demás bajo su propio mínimo). Una columna de
//   etiquetas cortas («Perfil») cede así ancho a las de texto
//   corrido («Problema», «Necesidad»), tabla por tabla, sin
//   ajustes fijos por inciso ni por producto.
// - PÁRRAFO INTRODUCTORIO POR TABLA: el párrafo de texto
//   inmediatamente anterior a una tabla en el Markdown ES su
//   párrafo de entrada (si entre el párrafo y la tabla hay un
//   subtítulo, la entrada es el párrafo que precede al subtítulo:
//   la cadena párrafo → subtítulo → tabla). El motor conserva
//   esos párrafos tal cual — nunca genera texto — y la UNIÓN
//   párrafo–tabla de Doc.blocks mantiene cada entrada junto a su
//   tabla en CUALQUIER punto del texto, no solo al abrir el
//   inciso: entrada + encabezado de la tabla + su primera fila
//   viajan juntos o pasan juntos a la página siguiente. Las
//   tablas SIN entrada las señala el editor para revisión
//   editorial (rich.tsx, RichView): esa marca vive solo en la
//   interfaz y nunca llega al PDF.
// - ENCABEZADOS DE TABLA SIEMPRE COMPLETOS: la palabra más larga
//   de cada encabezado es un PISO DURO de su columna — no se
//   escala aunque la suma de pisos del cuerpo exceda el ancho
//   útil (lo que se escala es el excedente del cuerpo) — y la
//   envoltura monoespaciada parte por caracteres cualquier línea
//   que aun así no cupiera: un encabezado se lee completo, en una
//   o en dos líneas, nunca truncado ni encimado (caso real:
//   «Prioridad» en el 1.1-C del proyecto A, que en el expediente de
//   referencia salía cortado como «PRIORI»).
// - ENVOLTURA DE ENCABEZADOS POR PALABRAS (etapa 2 de la evolución
//   universal, 2026-12-07): wrapMono envuelve los encabezados de
//   tabla (y las celdas mono) POR PALABRAS medidas con la fuente
//   real — nunca parte una palabra que cabe sola en su columna
//   (splitTextToSize de jsPDF sí la partía al rellenar el renglón:
//   «OPORTUNIDA / D», «TOKENS D / E / SALIDA») —; solo una palabra
//   que sola excede la columna se parte por caracteres, en
//   fragmentos EQUILIBRADOS sin letra aislada. Y en el caso
//   patológico en que ni los pisos de encabezado caben en el ancho
//   útil, el reparto se hace proporcional a esos pisos, no a los
//   pisos del cuerpo.
// - CITAS DE VARIOS PÁRRAFOS (etapa 2): las líneas consecutivas
//   que abren con «>» forman UNA sola cita; la línea «>» sola es
//   el separador de párrafos dentro de la cita (los prompts
//   largos se escriben así) y no imprime carácter alguno; «>texto»
//   sin espacio también es cita. Los «>» que no abren línea
//   (código en línea, texto literal) se conservan. La vista previa
//   (rich.tsx) aplica la misma lectura: correspondencia previa ↔
//   PDF.
// - RESERVA DE BLOQUE CORTO COMPLETO (etapa 2): cuando el primer
//   contenido que acompaña a un encabezado (de inciso o subtítulo)
//   es un párrafo o el primer párrafo de una cita de TRES líneas o
//   menos, la reserva es el bloque COMPLETO: la regla de corte
//   ≥2 líneas por lado no puede partirlo dejando dos líneas junto
//   al encabezado, así que reservar dos condenaba al encabezado a
//   quedar solo al pie (caso 1.3-j).
// - RESCATE DE ÚLTIMA FILA SIN DESEQUILIBRAR (etapa 2): el rescate
//   de la última fila de groupByPages no corre para tablas: movía
//   una fila del primer grupo (de dos) al último y la fila
//   solitaria resultante al pie activaba el corte sin fila
//   solitaria, repatriando la tabla entera y dejando su página de
//   entrada medio vacía. En tablas manda el encabezado repetido.
// - CORTE DE TABLA SIN FILA SOLITARIA: si al pie de la página solo
//   cabe UNA fila de una tabla que entera cabe en una página, el
//   motor compara partir ahí contra mover la tabla completa a la
//   página siguiente: si la tabla ocupa a lo sumo ~55 % de una
//   página, el hueco que deja es razonable y la tabla se mueve
//   entera; si es más alta, se parte como siempre (filas completas
//   y encabezado repetido al continuar).
// - GRUPOS DE PROMPT INSEPARABLES: un subtítulo seguido de una
//   cita (el prompt literal) y del párrafo de su resultado forma
//   un grupo medido: si el grupo completo cabe en una página, se
//   reserva entero y viaja junto (subtítulo + prompt + resultado
//   en la misma página); solo si el grupo por sí solo excede una
//   página se parte con las reglas normales.
// - ENLACES MARKDOWN [texto visible](https://destino): en cualquier
//   bloque de texto (párrafos, listas, citas y celdas de tabla) el
//   parser convierte la sintaxis en un segmento de enlace: se
//   imprime SOLO el texto visible, en índigo del sistema y
//   subrayado, con la anotación clicable de jsPDF sobre su área
//   (una por fragmento si el texto se envuelve en dos renglones).
//   La URL destino NUNCA se imprime como texto y la sintaxis cruda
//   jamás aparece impresa. Las URL sueltas sin sintaxis conservan
//   su comportamiento: texto ordinario.
// - MARCA DE FIGURA [[figura:nombre-del-archivo]]: una línea con
//   esa marca en el texto de una característica inserta EN ESE
//   PUNTO la imagen ya adjunta al inciso con ese nombre exacto:
//   centrada en el área de contenido, con sus proporciones, AL
//   MAYOR TAMAÑO QUE PERMITE EL MARCO ÚTIL DE UNA PÁGINA — ancho
//   útil completo y alto útil completo, descontadas su separación
//   de apertura y el espacio de su leyenda —: si a ese tamaño no
//   cabe en el espacio restante de la página en curso, la figura
//   pasa COMPLETA a una página nueva dedicada en lugar de
//   reducirse para caber en el resto, medida junto con su leyenda
//   — el párrafo siguiente COMPLETO cuando imagen + leyenda caben
//   en una página — para que ambas queden en la misma página. La
//   reserva es
//   recursiva: también protege una figura que abre un apartado o
//   que sigue a un subtítulo. La marca y el nombre del archivo
//   NUNCA se imprimen. Cada imagen colocada con una marca aparece
//   UNA sola vez: el anexo final de adjuntos solo imprime las NO
//   marcadas. Una marca que nombra un adjunto inexistente se omite
//   en silencio: no rompe la exportación ni imprime nada.

import { jsPDF } from "jspdf";
import {
INTER_400,
INTER_500,
INTER_700,
INTER_400_ITALIC,
COUSINE_400,
COUSINE_700,
} from "./pdf-fonts";
import {
  NEUTRO_CONFIG,
  applyProjectVar,
  hexToRgb,
  type StyleProfileConfig,
} from "./profiles";

/* ————————————————— Datos de entrada ————————————————— */

export interface PdfImage {
  dataUrl: string;
  format: "PNG" | "JPEG";
  width: number;
  height: number;
  name: string;
}

export interface PdfCharData {
  /** Código del estándar, p. ej. "1.1-a" o "D3.1". */
  code: string;
  title: string;
  isKey: boolean;
  /** Característica DE FORMA: no se imprime en el PDF (ver la nota
      del encabezado del archivo). El armado (App.tsx) la marca desde
      el catálogo del estándar; el motor la excluye aquí, en el
      origen, para toda exportación. */
  isForm?: boolean;
  /** Solo el texto del usuario: el estado y las notas de trabajo de
      la característica NO forman parte del documento-producto y no
      se reciben ni se imprimen aquí. */
  text: string;
  images: PdfImage[];
}

export interface PdfProductData {
  id: string;
  title: string;
  elementLabel: string;
  elementName: string;
  productText: string;
  productImages: PdfImage[];
  chars: PdfCharData[];
}

export interface PdfBuildOptions {
  kind: "producto" | "proyecto";
  /** Nombre del proyecto: es el titular de la portada y el nombre
      que lleva el pie de cada página. El cliente/organización (org)
      NUNCA aparece en el PDF: ni en la portada ni en los pies. */
  projectName: string;
  standardCode: string;
  /** Perfil de estilo editorial del proyecto: TODA la identidad de
      presentación (textos, colores, tipografía, tamaños, márgenes
      y espaciados) sale de aquí. Si se omite, se usa el perfil
      integrado «Neutro profesional». */
  profile?: StyleProfileConfig;
  /** SOLO productos, en orden: los desempeños NO forman parte del
      PDF — los observa y registra el evaluador, no los entrega el
      candidato (ver la nota del encabezado del archivo). */
  products: PdfProductData[];
}

/* ————————————————— Constantes del motor ————————————————— */

/* Hoja carta en puntos. La GEOMETRÍA de contenido (márgenes) y los
   COLORES ya no son constantes del motor: viven en el PERFIL DE
   ESTILO activo (profiles.ts) y la clase Doc los recibe como
   campos de instancia (this.ML, this.W, this.TOP, this.BOTTOM,
   this.NAVY, this.INDIGO…) calculados en su constructor. Con el
   perfil integrado esos campos valen las constantes base
   (ML 53.3, MR 53.35, W 505.35, TOP 64, BOTTOM 731) y la paleta
   del perfil. */
const PAGE_W = 612;
const PAGE_H = 792;

/* Pastilla numerada del encabezado de apartado: va a la IZQUIERDA
   del título, a la altura de su primera línea. El título ocupa el
   ancho restante a su derecha, con un respiro fijo entre la pastilla
   y el título; la pastilla nunca se mueve ni se encoge — un título
   largo se corta de renglón dentro de su columna. El elemento que va
   alineado a la DERECHA es el RÓTULO del inciso (el código mono
   índigo tipo «1.3-G», en su propia línea sobre el título):
   corrección del usuario, 2026-12-04 — en la edición anterior se movió
   la pastilla por error. */
const BADGE_W = 27;
const BADGE_GAP = 14;
/* TITLE_W (el ancho del título junto a la pastilla) depende del
   ancho útil del perfil: es un campo de instancia de Doc
   (W − BADGE_W − BADGE_GAP; con el perfil integrado, 464.35). */

const WHITE: [number, number, number] = [255, 255, 255];

/* ————————————————— Markdown ligero → bloques ————————————————— */

interface Seg {
  t: string;
  b?: boolean;
  i?: boolean;
  code?: boolean;
  /** Destino de un enlace Markdown [texto](url): el segmento se
      imprime solo con su texto visible, en índigo subrayado y con
      su anotación clicable; la URL nunca se imprime como texto. */
  url?: string;
}

/* ——— Higiene de texto: entidades HTML ———
   El texto del usuario puede traer entidades heredadas de otras
   herramientas («&#x20;», «&amp;», «&nbsp;»…): se decodifican al
   parsear el Markdown, antes de construir cualquier segmento, para
   que nunca lleguen impresas como texto literal. La pasada se
   repite (máx. 3) para deshacer la doble codificación
   («&amp;#x20;» → «&#x20;» → « »). */

const NAMED_ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: "\"",
  apos: "'",
  nbsp: " ",
  iexcl: "¡",
  iquest: "¿",
  laquo: "«",
  raquo: "»",
  ndash: "–",
  mdash: "—",
  hellip: "…",
  middot: "·",
  bull: "•",
  copy: "©",
  reg: "®",
  trade: "™",
  deg: "°",
  aacute: "á",
  eacute: "é",
  iacute: "í",
  oacute: "ó",
  uacute: "ú",
  Aacute: "Á",
  Eacute: "É",
  Iacute: "Í",
  Oacute: "Ó",
  Uacute: "Ú",
  ntilde: "ñ",
  Ntilde: "Ñ",
  uuml: "ü",
  Uuml: "Ü",
};

function decodeEntities(text: string): string {
  let out = text;
  for (let pass = 0; pass < 3; pass += 1) {
    const next = out
      .replace(/&#x([0-9a-fA-F]+);/g, (_m, hex: string) => {
        const cp = parseInt(hex, 16);
        return cp > 0 && cp <= 0x10ffff ? String.fromCodePoint(cp) : " ";
      })
      .replace(/&#(\d+);/g, (_m, dec: string) => {
        const cp = parseInt(dec, 10);
        return cp > 0 && cp <= 0x10ffff ? String.fromCodePoint(cp) : " ";
      })
      .replace(
        /&([a-zA-Z][a-zA-Z0-9]*);/g,
        (m, name: string) => NAMED_ENTITIES[name] ?? m,
      );
    if (next === out) break;
    out = next;
  }
  return out;
}

/** ¿Va espacio entre dos palabras al reunirlas en una línea? NO
    cuando la siguiente abre con puntuación que se pega a la
    anterior (coma, punto, punto y coma, dos puntos, cierres de
    paréntesis/comillas): ese espacio lo introduciría el
    renderizador al cruzar de un segmento con formato al siguiente,
    no el texto del usuario. NO tampoco tras una apertura suelta
    («¿», «¡», «(», ««»). */
// OJO: «%» NO va en esta lista: el usuario escribe «19.2 %» con espacio
// dentro de su propio texto y el renderizador no debe quitárselo;
// la regla solo corrige la puntuación que el exportador separaba.
const ATTACH_NEXT = /^[,. ;:!?\)\]\}»”’…]/;
const OPEN_ONLY = /^[¿¡(\[«“‘]$/;

function joinsWithoutSpace(prev: string, next: string): boolean {
  if (ATTACH_NEXT.test(next)) return true;
  if (OPEN_ONLY.test(prev)) return true;
  return false;
}

function isSafeLinkUrl(url: string): boolean {
  return /^https?:\/\//i.test(url) || /^mailto:/i.test(url);
}

/** Formato en línea sin enlaces: negritas, cursivas y código. */
function parseFormattedInline(text: string): Seg[] {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g);
  const segs: Seg[] = [];
  for (const part of parts) {
    if (part === "") continue;
    if (part.startsWith("**") && part.endsWith("**")) segs.push({ t: part.slice(2, -2), b: true });
    else if (part.startsWith("*") && part.endsWith("*") && part.length > 2) segs.push({ t: part.slice(1, -1), i: true });
    else if (part.startsWith("`") && part.endsWith("`")) segs.push({ t: part.slice(1, -1), code: true });
    else segs.push({ t: part });
  }
  return segs;
}

/** Markdown en línea completo: lo anterior MÁS enlaces
    [texto visible](url). El enlace se convierte en segmentos con
    `url`: solo se imprime el texto visible (que puede traer su
    propio formato) y el destino vive en la anotación del PDF,
    nunca como texto. Un destino que no sea http(s)/mailto no se
    enlaza, pero su sintaxis tampoco se imprime: queda solo el
    texto visible. Las URL sueltas sin sintaxis conservan el
    comportamiento actual: texto ordinario. */
function parseInline(text: string): Seg[] {
  const segs: Seg[] = [];
  const re = /\[([^\]\n]+)\]\(([^)\s]+)\)/g;
  let last = 0;
  let match: RegExpExecArray | null;
  while ((match = re.exec(text)) !== null) {
    if (match.index > last) {
      segs.push(...parseFormattedInline(text.slice(last, match.index)));
    }
    const label = match[1] ?? "";
    const url = match[2] ?? "";
    const labelSegs = parseFormattedInline(label);
    if (labelSegs.length === 0) labelSegs.push({ t: label });
    if (isSafeLinkUrl(url)) {
      for (const s of labelSegs) segs.push({ ...s, url });
    } else {
      segs.push(...labelSegs);
    }
    last = match.index + match[0].length;
  }
  if (last < text.length) segs.push(...parseFormattedInline(text.slice(last)));
  if (segs.length === 0 && text !== "") segs.push({ t: text });
  return segs;
}

type Block =
  | { kind: "h"; level: number; text: string }
  | { kind: "p"; text: string }
  | { kind: "ul"; items: string[] }
  | { kind: "ol"; items: string[] }
  | { kind: "quote"; text: string }
  | { kind: "figure"; name: string }
  | { kind: "table"; head: string[]; rows: string[][] };

/** Marca de figura: una línea que es SOLO «[[figura:nombre]]»
    ubica en ese punto la imagen adjunta con ese nombre. */
const FIGURE_LINE = /^\[\[figura:([^\]]+)\]\]$/i;

function figureNameOf(line: string): string | null {
  const m = FIGURE_LINE.exec(line.trim());
  return m ? (m[1] ?? "").trim() : null;
}

function splitTableRow(line: string): string[] {
  const trimmed = line.trim().replace(/^\|/, "").replace(/\|$/, "");
  return trimmed.split("|").map((cell) => cell.trim().replace(/\\\|/g, "|"));
}

function isTableSeparator(line: string): boolean {
  return /^\|?[\s:|-]+\|?$/.test(line.trim()) && line.includes("-");
}

function parseMarkdown(text: string): Block[] {
  // Higiene: ninguna entidad HTML llega impresa como texto literal.
  const lines = decodeEntities(text).split("\n");
  const blocks: Block[] = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i] ?? "";
    const t = line.trim();
    if (t === "") {
      i += 1;
      continue;
    }
    const figName = figureNameOf(t);
    if (figName !== null) {
      blocks.push({ kind: "figure", name: figName });
      i += 1;
      continue;
    }
    if (t.startsWith("|") && i + 1 < lines.length && isTableSeparator(lines[i + 1] ?? "")) {
      const head = splitTableRow(t);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && (lines[i] ?? "").trim().startsWith("|")) {
        rows.push(splitTableRow(lines[i] ?? ""));
        i += 1;
      }
      blocks.push({ kind: "table", head, rows });
      continue;
    }
    const heading = /^(#{1,3})\s+(.*)$/.exec(t);
    if (heading) {
      blocks.push({ kind: "h", level: (heading[1] ?? "#").length, text: heading[2] ?? "" });
      i += 1;
      continue;
    }
    if (t.startsWith(">")) {
      // CITA COMPLETA: todas las líneas consecutivas que abren con
      // «>» forman UNA sola cita (antes cada línea era una cita
      // aparte). La línea «>» SOLA — sin texto tras el signo — es el
      // separador de párrafos DENTRO de la cita (así se escriben los
      // prompts de varios párrafos): se consume como corte de
      // párrafo (los párrafos se unen con «\n» en el texto del
      // bloque) y NUNCA produce un bloque propio: el signo no se
      // imprime jamás. Una línea «>texto» sin espacio también es
      // cita (Markdown lo admite). Los «>» que no abren línea —
      // dentro de código en línea o de texto corrido — no pasan por
      // aquí y se conservan como texto literal.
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
      if (paras.length > 0) blocks.push({ kind: "quote", text: paras.join("\n") });
      continue;
    }
    if (/^[-*]\s+/.test(t)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*]\s+/.test((lines[i] ?? "").trim())) {
        items.push((lines[i] ?? "").trim().replace(/^[-*]\s+/, ""));
        i += 1;
      }
      blocks.push({ kind: "ul", items });
      continue;
    }
    if (/^\d+[.)]\s+/.test(t)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+[.)]\s+/.test((lines[i] ?? "").trim())) {
        items.push((lines[i] ?? "").trim().replace(/^\d+[.)]\s+/, ""));
        i += 1;
      }
      blocks.push({ kind: "ol", items });
      continue;
    }
    const para: string[] = [t];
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
      para.push(nt);
      i += 1;
    }
    blocks.push({ kind: "p", text: para.join(" ") });
  }
  return blocks;
}

/* ————————————————— Motor de composición ————————————————— */

type FontName = "Inter" | "Inter500" | "Cousine";

/* ——— ESPACIADO ENTRE BLOQUES: DEL PERFIL DE ESTILO ———
   La escala de separaciones entre bloques es parte del PERFIL DE
   ESTILO activo (profiles.ts: spacing), la misma para todos los
   productos y estándares bajo ese perfil. La escala vigente del
   perfil integrado:
   - Párrafo: 6 pt después.
   - Subtítulo: 8 pt antes y 6 pt después.
   - Tabla: 8 pt antes y 8 pt después.
   - Figura: 8 pt antes y 8 pt después.
   - Lista/cita: 6 pt después.
   Las reglas de UNIÓN (encabezado + intro + tabla en cualquier
   punto del texto, encabezados de tabla repetidos, figura +
   leyenda inseparables) NO son del perfil: son reglas universales
   del motor y funcionan igual con cualquier escala razonable que
   un perfil declare. El Markdown separa los bloques con UNA línea
   en blanco y eso basta: el aire lo pone el motor, nunca el
   texto. */

class Doc {
  private pdf: jsPDF;
  private y = 0;
  /** Separación DESPUÉS del último bloque dibujado, aún no aplicada:
      al abrir el bloque siguiente colapsa con su separación de
      apertura (se aplica solo la mayor, nunca la suma). */
  private pendingAfter = 0;
  private pageCount = 0;
  private headerRef = "";
  private footerProject = "";
  /** El perfil de estilo activo: de aquí salen TODOS los valores
      de identidad del documento (textos, colores, tipografía,
      tamaños, márgenes y espaciados). El motor no trae ningún
      valor de identidad propio. */
  private readonly pf: StyleProfileConfig;
  /** La escala de espaciados del perfil activo. */
  private readonly sp: StyleProfileConfig["spacing"];
  /* Geometría y colores derivados del perfil (con el perfil
     integrado: ML 53.3, MR 53.35, W 505.35, RIGHT 558.65, TOP 64,
     BOTTOM 731, TITLE_W 464.35). */
  private readonly ML: number;
  private readonly MR: number;
  private readonly W: number;
  private readonly RIGHT: number;
  private readonly TOP: number;
  private readonly BOTTOM: number;
  private readonly TITLE_W: number;
  private readonly NAVY: [number, number, number];
  private readonly INDIGO: [number, number, number];
  private readonly INK: [number, number, number];
  private readonly LINE: [number, number, number];
  private readonly SURFACE: [number, number, number];
  private readonly ZEBRA: [number, number, number];
  private readonly MUTED: [number, number, number];

  constructor(profile: StyleProfileConfig) {
    this.pf = profile;
    this.sp = profile.spacing;
    this.ML = profile.margins.left;
    this.MR = profile.margins.right;
    this.W = PAGE_W - this.ML - this.MR;
    this.RIGHT = PAGE_W - this.MR;
    this.TOP = profile.margins.top;
    this.BOTTOM = PAGE_H - profile.margins.bottom;
    this.TITLE_W = this.W - BADGE_W - BADGE_GAP;
    this.NAVY = hexToRgb(profile.colors.principal, [34, 43, 68]);
    this.INDIGO = hexToRgb(profile.colors.accent, [53, 69, 185]);
    this.INK = hexToRgb(profile.colors.ink, [35, 42, 53]);
    this.LINE = hexToRgb(profile.colors.line, [191, 197, 216]);
    this.SURFACE = hexToRgb(profile.colors.surface, [236, 238, 248]);
    this.ZEBRA = hexToRgb(profile.colors.zebra, [245, 246, 250]);
    this.MUTED = hexToRgb(profile.colors.muted, [78, 89, 108]);
    this.y = this.TOP;
    this.pdf = new jsPDF({ unit: "pt", format: "letter", compress: true });
    const pdf = this.pdf;
    pdf.addFileToVFS("Inter-Regular.ttf", INTER_400);
    pdf.addFont("Inter-Regular.ttf", "Inter", "normal");
    pdf.addFileToVFS("Inter-Bold.ttf", INTER_700);
    pdf.addFont("Inter-Bold.ttf", "Inter", "bold");
    pdf.addFileToVFS("Inter-Italic.ttf", INTER_400_ITALIC);
    pdf.addFont("Inter-Italic.ttf", "Inter", "italic");
    pdf.addFileToVFS("Inter-Medium.ttf", INTER_500);
    pdf.addFont("Inter-Medium.ttf", "Inter500", "normal");
    pdf.addFileToVFS("Cousine-Regular.ttf", COUSINE_400);
    pdf.addFont("Cousine-Regular.ttf", "Cousine", "normal");
    pdf.addFileToVFS("Cousine-Bold.ttf", COUSINE_700);
    pdf.addFont("Cousine-Bold.ttf", "Cousine", "bold");
    this.pageCount = 1; // la primera página ya existe (será la portada)
  }

  /* ——— utilidades de texto ——— */

  private setFont(font: FontName, style: "normal" | "bold" | "italic", size: number, color: [number, number, number], charSpace = 0) {
    this.pdf.setFont(font, style);
    this.pdf.setFontSize(size);
    this.pdf.setTextColor(color[0], color[1], color[2]);
    this.pdf.setCharSpace(charSpace);
  }

  /** Familia tipográfica del CUERPO según el perfil activo: Inter
      o Cousine (las dos incrustadas en el motor). Cousine no trae
      cursiva incrustada: sus segmentos en cursiva se componen en
      redonda. El código en línea va siempre en Cousine. */
  private bodyFontName(): FontName {
    return this.pf.bodyFont === "cousine" ? "Cousine" : "Inter";
  }

  /** Tamaño de un subtítulo Markdown (##, ###, ####) según el
      perfil activo. */
  private subSize(level: number): number {
    return level === 1
      ? this.pf.sizes.sub1
      : level === 2
        ? this.pf.sizes.sub2
        : this.pf.sizes.sub3;
  }

  private segFont(seg: Seg, size: number): { font: FontName; style: "normal" | "bold" | "italic"; size: number; color: [number, number, number] } {
    // Un enlace se distingue por su color índigo del sistema,
    // sea cual sea su formato (negrita/cursiva/código).
    const ink: [number, number, number] = seg.url ? this.INDIGO : this.INK;
    if (seg.code) return { font: "Cousine", style: "normal", size: size * 0.9, color: seg.url ? this.INDIGO : this.NAVY };
    const body = this.bodyFontName();
    if (seg.b) return { font: body, style: "bold", size, color: ink };
    if (seg.i) return { font: body, style: body === "Cousine" ? "normal" : "italic", size, color: ink };
    return { font: body, style: "normal", size, color: ink };
  }

  private textWidth(text: string, font: FontName, style: "normal" | "bold" | "italic", size: number, charSpace = 0): number {
    this.setFont(font, style, size, this.INK, charSpace);
    return this.pdf.getTextWidth(text);
  }

  /** Envuelve segmentos con estilo en líneas de ancho máximo. */
  private wrapSegs(segs: Seg[], size: number, maxWidth: number): Seg[][] {
    interface Word {
      seg: Seg;
      text: string;
    }
    const words: Word[] = [];
    for (const seg of segs) {
      const pieces = seg.t.split(/(\s+)/);
      for (const piece of pieces) {
        if (piece === "") continue;
        if (/^\s+$/.test(piece)) continue; // los espacios se reponen al unir
        words.push({ seg, text: piece });
      }
    }
    const lines: Seg[][] = [];
    let currentText: { seg: Seg; text: string }[] = [];
    const widthOf = (list: { seg: Seg; text: string }[]): number => {
      let w = 0;
      list.forEach((witem, idx) => {
        const f = this.segFont(witem.seg, size);
        w += this.textWidth(witem.text, f.font, f.style, f.size);
        if (idx < list.length - 1) {
          const nextItem = list[idx + 1];
          // Sin espacio ante la puntuación que se pega (higiene):
          // la medición coincide así con lo que flush() reúne.
          if (nextItem && !joinsWithoutSpace(witem.text, nextItem.text)) {
            w += this.textWidth(" ", f.font, f.style, f.size);
          }
        }
      });
      return w;
    };
    const flush = () => {
      // Reponer los espacios entre palabras, fusionando segmentos del
      // mismo estilo en uno solo. La puntuación que se pega a la
      // palabra anterior (coma, punto…) se une SIN espacio aunque
      // cruce de un segmento con formato al siguiente: el espacio
      // sería del renderizador, no del texto.
      const withSpaces: Seg[] = [];
      currentText.forEach((item, idx) => {
        const prevItem = idx > 0 ? currentText[idx - 1] : undefined;
        // El espacio entre palabras se repone sobre el segmento
        // anterior, SALVO cuando ese segmento es un enlace y la
        // palabra siguiente ya no lo es: ahí el espacio abre el
        // segmento siguiente, para que el subrayado y la anotación
        // del enlace cubran solo su texto visible, sin extenderse
        // sobre el espacio que lo sigue.
        let leadingSpace = "";
        if (prevItem && !joinsWithoutSpace(prevItem.text, item.text)) {
          const prev = withSpaces[withSpaces.length - 1];
          if (prev && prev.url && prev.url !== item.seg.url) {
            leadingSpace = " ";
          } else if (prev) {
            prev.t += " ";
          }
        }
        const last = withSpaces[withSpaces.length - 1];
        if (
          last &&
          prevItem !== undefined &&
          leadingSpace === "" &&
          last.b === item.seg.b &&
          last.i === item.seg.i &&
          last.code === item.seg.code &&
          last.url === item.seg.url
        ) {
          last.t += item.text;
          return;
        }
        withSpaces.push({ ...item.seg, t: leadingSpace + item.text });
      });
      if (withSpaces.length > 0) lines.push(withSpaces);
      currentText = [];
    };
    for (const word of words) {
      const trial = [...currentText, word];
      if (widthOf(trial) <= maxWidth || currentText.length === 0) {
        currentText = trial;
      } else {
        flush();
        currentText = [word];
      }
    }
    if (currentText.length > 0) flush();
    return lines;
  }

  private drawSegLine(line: Seg[], size: number, x: number, baseline: number, baseColor: [number, number, number]) {
    let cx = x;
    for (const seg of line) {
      const f = this.segFont(seg, size);
      // Enlace: índigo del sistema, por encima del color base del
      // bloque (párrafo, cita, subtítulo o celda).
      const color = seg.url ? this.INDIGO : seg.code ? f.color : baseColor;
      this.setFont(f.font, f.style, f.size, color);
      this.pdf.text(seg.t, cx, baseline);
      const segW = this.pdf.getTextWidth(seg.t);
      if (seg.url) {
        // Subrayado índigo bajo el texto visible y anotación de
        // enlace clicable sobre su área exacta. Como drawSegLine
        // dibuja línea por línea, un enlace envuelto en dos
        // renglones recibe una anotación por fragmento: ambos
        // fragmentos abren el mismo destino. La URL nunca se
        // imprime como texto: vive solo en la anotación (/URI).
        this.pdf.setDrawColor(this.INDIGO[0], this.INDIGO[1], this.INDIGO[2]);
        this.pdf.setLineWidth(0.6);
        const underlineY = baseline + Math.max(1.4, f.size * 0.16);
        this.pdf.line(cx, underlineY, cx + segW, underlineY);
        try {
          this.pdf.link(cx, baseline - f.size * 0.92, segW, f.size * 1.3, {
            url: seg.url,
          });
        } catch {
          // Sin anotación si la librería la rechazara: el texto
          // visible y su estilo de enlace se conservan.
        }
      }
      cx += segW;
      // el espacio final que repone wrapSegs ya va dentro del segmento
    }
    this.pdf.setCharSpace(0);
  }

  /** Párrafo con estilo: devuelve el nuevo cursor (baseline siguiente).
      REGLA DE PAGINACIÓN (compartida por todo el exportador): si el
      párrafo debe partirse entre páginas, el corte deja AL MENOS DOS
      líneas de cada lado (sin viudas ni huérfanas); si en la página
      actual no caben ni dos líneas —o el resto es corto y cabe entero
      en la siguiente—, el resto del párrafo se mueve junto a la
      página siguiente. Los cortes se calculan con las líneas reales
      ya envueltas y el espacio real hasta el margen inferior. */
  private paragraph(segs: Seg[], size: number, leading: number, x: number, width: number, color: [number, number, number], firstBaseline: number): number {
    const lines = this.wrapSegs(segs, size, width);
    let baseline = firstBaseline;
    let idx = 0;
    const total = lines.length;
    while (idx < total) {
      const remaining = total - idx;
      let avail = Math.floor((this.BOTTOM - baseline) / leading) + 1;
      if (avail < 0) avail = 0;
      if (remaining <= avail) {
        for (let k = idx; k < total; k += 1) {
          this.drawSegLine(lines[k] ?? [], size, x, baseline, color);
          baseline += leading;
        }
        idx = total;
        break;
      }
      let take = avail;
      // Nunca dejar una sola línea al otro lado del corte.
      if (remaining - take === 1) take -= 1;
      if (take < 2) {
        // No caben dos líneas aquí: lo que queda del párrafo se
        // mueve junto a la página siguiente; el bucle lo reparte ya
        // con el margen completo de la página nueva.
        this.interiorPage();
        baseline = this.TOP + size;
        continue;
      }
      for (let k = idx; k < idx + take; k += 1) {
        this.drawSegLine(lines[k] ?? [], size, x, baseline, color);
        baseline += leading;
      }
      idx += take;
      this.interiorPage();
      baseline = this.TOP + size;
    }
    return baseline;
  }

  /* ——— páginas ——— */

  private drawHeaderFooter() {
    const pdf = this.pdf;
    // Encabezado: firma del perfil y etiqueta Cousine a la
    // derecha. La firma (nombre y rol) sale del PERFIL, con
    // {proyecto} sustituido, y arranca en el margen izquierdo.
    const nameX = this.ML;
    const headerName = applyProjectVar(this.pf.headerName, this.footerProject);
    const headerRole = applyProjectVar(this.pf.headerRole, this.footerProject);
    let roleX = nameX;
    if (headerName.trim() !== "") {
      this.setFont("Inter", "bold", 11, this.NAVY);
      pdf.text(headerName, nameX, 35.2);
      roleX = nameX + pdf.getTextWidth(headerName) + 6;
    }
    if (headerRole.trim() !== "") {
      this.setFont("Inter", "normal", 8.5, this.MUTED);
      pdf.text(headerName.trim() !== "" ? `/  ${headerRole}` : headerRole, roleX, 35.2);
    }
    if (this.headerRef) {
      this.setFont("Cousine", "bold", 8.5, this.INDIGO, 0.3);
      const ref = this.headerRef.toUpperCase();
      const rw = pdf.getTextWidth(ref);
      pdf.text(ref, this.RIGHT - rw, 35.2);
      pdf.setCharSpace(0);
    }
    pdf.setDrawColor(this.INDIGO[0], this.INDIGO[1], this.INDIGO[2]);
    pdf.setLineWidth(1.1);
    pdf.line(this.ML, 47.35, this.RIGHT, 47.35);
    // Pie: regla fina, texto del perfil (con {proyecto}) y folio
    // con marca diagonal. Las posiciones cuelgan del margen
    // inferior DEL PERFIL (BOTTOM): con el perfil integrado valen
    // exactamente las de la escala base (regla 746.6, texto 758, número
    // 758.5, marca 748.2).
    pdf.setDrawColor(this.LINE[0], this.LINE[1], this.LINE[2]);
    pdf.setLineWidth(0.6);
    pdf.line(this.ML, this.BOTTOM + 15.6, this.RIGHT, this.BOTTOM + 15.6);
    this.setFont("Inter", "normal", 8, this.MUTED);
    pdf.text(applyProjectVar(this.pf.footerText, this.footerProject), this.ML, this.BOTTOM + 27);
    const num = String(this.pageCount);
    this.setFont("Inter", "normal", 11, this.NAVY);
    const numW = pdf.getTextWidth(num);
    pdf.text(num, this.RIGHT - numW, this.BOTTOM + 27.5);
    // Marca diagonal del folio (M5 0H10L5 11H0Z), a la izquierda del número.
    const mx = this.RIGHT - numW - 16;
    const my = this.BOTTOM + 17.2;
    const sc = 0.85;
    pdf.setFillColor(this.INDIGO[0], this.INDIGO[1], this.INDIGO[2]);
    pdf.triangle(mx + 5 * sc, my, mx + 10 * sc, my, mx + 5 * sc, my + 11 * sc, "F");
    pdf.triangle(mx + 5 * sc, my, mx + 5 * sc, my + 11 * sc, mx, my + 11 * sc, "F");
  }

  /** Abre una página interior (con encabezado y pie) y reinicia el cursor. */
  private interiorPage() {
    this.pdf.addPage();
    this.pageCount += 1;
    this.drawHeaderFooter();
    this.y = this.TOP;
    // La separación pendiente se trunca al pie de la página: ningún
    // bloque hereda aire al abrir la página siguiente.
    this.pendingAfter = 0;
  }

  /** Separación entre bloques con COLAPSO (como en CSS): la
      separación pendiente del bloque anterior y la de apertura del
      bloque siguiente no se suman: se aplica solo la MAYOR. Si la
      separación resultante no cabe antes del margen inferior, se
      trunca y el bloque abre en la página siguiente sin aire
      heredado. */
  private gapBefore(before: number) {
    const g = Math.max(this.pendingAfter, before);
    this.pendingAfter = 0;
    if (g <= 0) return;
    if (this.y + g > this.BOTTOM) this.interiorPage();
    else this.y += g;
  }

  private ensureSpace(needed: number) {
    if (this.y + needed > this.BOTTOM) this.interiorPage();
  }

  /* ——— Reglas de paginación compartidas ———
     Viven aquí, en el motor, para que TODA exportación (por producto
     o por proyecto, EC1835 y EC1836) pagíne con el mismo criterio.
     Todo se mide con las líneas y alturas REALES que el propio motor
     va a dibujar, contra el espacio real que queda hasta BOTTOM
     (el margen inferior que ya respetan encabezado y pie): nada de
     saltos fijos ni parches por inciso o por producto. */

  /** Envuelve texto monoespaciado (encabezados de tabla y celdas de
      código) con la fuente ya puesta, como hace el dibujo real.
      La envoltura es POR PALABRAS, medida con la fuente real: las
      líneas se llenan con palabras completas y jamás se parte una
      palabra que cabe sola en la columna. (La versión anterior
      delegaba en splitTextToSize de jsPDF, que rellena la línea
      partiendo la palabra que no cabe ENTERA en el resto del
      renglón — así «OPORTUNIDAD» salía «OPORTUNIDA / D» y «TOKENS
      DE SALIDA» salía «TOKENS D / E / SALIDA» aunque cada palabra
      cupiera holgada en su columna.) Solo cuando una palabra SOLA
      excede el ancho de la columna se parte por caracteres, y la
      partición es EQUILIBRADA: tantos fragmentos como haga falta,
      de largo parejo, para que ningún fragmento quede en una letra
      aislada ni en un resto sin sentido. El texto se lee completo
      siempre: nunca truncado ni encimado. */
  private wrapMono(text: string, size: number, width: number): string[] {
    this.setFont("Cousine", "bold", size, this.INK);
    const tracking = size === this.pf.sizes.tableHead ? 0.1 : 0;
    const fits = (s: string): boolean =>
      this.textWidth(s, "Cousine", "bold", size, tracking) <= width;
    const splitWord = (word: string): string[] => {
      // Máximo de caracteres que caben en una línea de la columna.
      let maxChars = 1;
      while (maxChars < word.length && fits(word.slice(0, maxChars + 1))) {
        maxChars += 1;
      }
      const chunks = Math.max(1, Math.ceil(word.length / maxChars));
      const base = Math.floor(word.length / chunks);
      const extra = word.length - base * chunks;
      const out: string[] = [];
      let pos = 0;
      for (let c = 0; c < chunks; c += 1) {
        const len = base + (c < extra ? 1 : 0);
        out.push(word.slice(pos, pos + len));
        pos += len;
      }
      return out;
    };
    const words = text.split(/\s+/).filter((w) => w !== "");
    if (words.length === 0) return [""];
    const lines: string[] = [];
    let current = "";
    for (const word of words) {
      if (current !== "" && fits(`${current} ${word}`)) {
        current = `${current} ${word}`;
        continue;
      }
      if (current !== "") {
        lines.push(current);
        current = "";
      }
      if (fits(word)) {
        current = word;
        continue;
      }
      const parts = splitWord(word);
      for (let k = 0; k < parts.length - 1; k += 1) {
        lines.push(parts[k] ?? "");
      }
      current = parts[parts.length - 1] ?? "";
    }
    if (current !== "") lines.push(current);
    return lines.length > 0 ? lines : [""];
  }

  /** Columnas de una tabla: reparto POR CONTENIDO, idéntico al que
      usa el dibujo de la tabla. Cada columna pesa según la cantidad
      de texto VISIBLE que contiene (largos sin las marcas Markdown
      `**`, `*`, `` ` ``, que no ocupan tinta): 70 % del largo
      máximo de sus celdas y 30 % de su promedio — el máximo manda
      para que la celda larga tenga aire, el promedio templa un
      valor atípico —; el encabezado también cuenta, pero pesa la
      mitad que el cuerpo. El reparto es proporcional con topes de
      legibilidad por columna: ninguna baja de 64 pt, ninguna baja
      del ancho que necesita su PALABRA MÁS LARGA sin partirse
      (medida con la fuente real con la que se dibuja: Inter
      negrita 10.3 en el cuerpo, Cousine negrita 8.8 en el
      encabezado, más el relleno de la celda), y ninguna deja a las
      demás por debajo de su propio mínimo. Así, una columna de
      etiquetas cortas («Perfil») cede ancho a las columnas de
      texto corrido («Problema», «Necesidad») en cada tabla según
      su contenido real, sin ajustes fijos por inciso. */
  private tableColumns(head: string[], rows: string[][]): { colWidths: number[]; colX: number[] } {
    const plain = (s: string): string =>
      s
        .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
        .replace(/\*\*|\*|`/g, "");
    const plainLen = (s: string): number => plain(s).trim().length;
    const weights = head.map((h, ci) => {
      const lens = rows.map((row) => plainLen(row[ci] ?? ""));
      const maxLen = lens.length > 0 ? Math.max(...lens) : 0;
      const avgLen =
        lens.length > 0 ? lens.reduce((a, b) => a + b, 0) / lens.length : 0;
      const body = 0.7 * maxLen + 0.3 * avgLen;
      const headScore = plainLen(h) * 0.5;
      return Math.max(body, headScore) + 4;
    });
    // Piso por columna: la palabra más larga de la columna, medida
    // con su fuente de dibujo, más el relleno horizontal (8 + 8) y
    // un respiro de 2 pt; nunca menos de 64 pt.
    const mins = head.map((h, ci) => {
      let floor = 64;
      const consider = (text: string, isHead: boolean) => {
        for (const w of plain(text).split(/\s+/)) {
          if (!w) continue;
          const ww = isHead
            ? this.textWidth(w.toUpperCase(), "Cousine", "bold", this.pf.sizes.tableHead, 0.1)
            : this.textWidth(w, this.bodyFontName(), "bold", this.pf.sizes.tableBody);
          floor = Math.max(floor, ww + 18);
        }
      };
      consider(h, true);
      for (const row of rows) consider(row[ci] ?? "", false);
      return floor;
    });
    // PISO DURO DEL ENCABEZADO: la palabra más larga del encabezado
    // de cada columna, medida con su fuente de dibujo (Cousine
    // negrita 8.8 con su tracking) más el relleno y el respiro.
    // Este piso NUNCA se escala: un encabezado se lee completo o
    // se envuelve en dos líneas (ver wrapMono), jamás se trunca ni
    // se sale de su columna (caso real: «Prioridad» del 1.1-C).
    const headMins = head.map((h) => {
      let floor = 0;
      for (const w of plain(h).split(/\s+/)) {
        if (!w) continue;
        const ww = this.textWidth(w.toUpperCase(), "Cousine", "bold", this.pf.sizes.tableHead, 0.1);
        floor = Math.max(floor, ww + 18);
      }
      return floor;
    });
    const n = weights.length;
    const sumMins = mins.reduce((a, b) => a + b, 0);
    const sumHeadMins = headMins.reduce((a, b) => a + b, 0);
    let colWidths: number[];
    if (sumMins >= this.W && sumHeadMins < this.W) {
      // Los pisos completos no caben en el ancho útil: el excedente
      // del CUERPO se escala, pero cada columna conserva íntegro su
      // piso de encabezado — el encabezado manda sobre el cuerpo.
      const bodyRoom = this.W - sumHeadMins;
      const bodyTotal = sumMins - sumHeadMins;
      colWidths = mins.map((m, i) => {
        const hm = headMins[i] ?? 0;
        return hm + ((m - hm) / (bodyTotal || 1)) * bodyRoom;
      });
    } else if (sumMins >= this.W) {
      // Caso patológico extremo (ni los encabezados caben): el
      // reparto se hace PROPORCIONAL A LOS PISOS DE ENCABEZADO, no
      // a los pisos completos — así cada columna conserva una parte
      // de ancho proporcional a su palabra de encabezado más larga
      // (la que no debe partirse) en vez de cederla a columnas cuyo
      // piso viene del cuerpo; la envoltura por palabras de
      // wrapMono y, en último caso, su partición equilibrada,
      // mantienen cada encabezado completo y legible.
      const scale = this.W / (sumHeadMins || 1);
      colWidths = headMins.map((hm) => Math.max(hm, 20) * scale);
    } else {
      colWidths = weights.map(() => 0);
      const fixed = weights.map(() => false);
      // Reparto proporcional con topes, corrigiendo UN violador
      // por pasada y recalculando tras cada corrección: el techo
      // de cada columna es el ancho que queda menos los pisos de
      // las demás columnas aún libres EN ESA pasada. (La versión
      // anterior fijaba todos los violadores de una pasada con
      // techos calculados sobre el mismo excedente: el excedente
      // se contaba más de una vez, la suma final excedía el ancho
      // útil y la ÚLTIMA columna se salía de la página — así se
      // cortó «Prioridad» en el 1.1-C del proyecto A: su columna abría
      // en 519 pt y su encabezado terminaba fuera del margen.)
      for (let pass = 0; pass <= n * 2; pass += 1) {
        const fixedSum = colWidths.reduce(
          (a, w, i) => a + (fixed[i] ? w : 0),
          0,
        );
        const freeWeight =
          weights.reduce((a, w, i) => a + (fixed[i] ? 0 : w), 0) || 1;
        const avail = this.W - fixedSum;
        let fixedOne = false;
        for (let i = 0; i < n; i += 1) {
          if (fixed[i]) continue;
          const min = mins[i] ?? 64;
          const othersMin = mins.reduce(
            (a, m, j) => a + (j !== i && !fixed[j] ? m : 0),
            0,
          );
          const cap = Math.max(avail - othersMin, min);
          const w = ((weights[i] ?? 0) / freeWeight) * avail;
          if (w < min) {
            colWidths[i] = min;
            fixed[i] = true;
            fixedOne = true;
            break;
          }
          if (w > cap) {
            colWidths[i] = cap;
            fixed[i] = true;
            fixedOne = true;
            break;
          }
          colWidths[i] = w;
        }
        if (!fixedOne) break;
      }
      // Normalización final: cualquier deriva de redondeo la
      // absorbe la columna más ancha, sin bajar de su piso de
      // encabezado: la suma de anchos es exactamente W.
      const drift = this.W - colWidths.reduce((a, w) => a + w, 0);
      if (Math.abs(drift) > 0.01) {
        let widest = 0;
        colWidths.forEach((w, i) => {
          if (w > (colWidths[widest] ?? 0)) widest = i;
        });
        const adjusted = (colWidths[widest] ?? 0) + drift;
        if (adjusted >= (headMins[widest] ?? 0)) colWidths[widest] = adjusted;
      }
    }
    const colX: number[] = [this.ML];
    colWidths.forEach((cw, i) => {
      colX.push((colX[i] ?? this.ML) + cw);
    });
    return { colWidths, colX };
  }

  /** Medición completa de una tabla ANTES de dibujarla: líneas del
      encabezado, su altura y, por fila, sus celdas envueltas y su
      altura exacta. Con esto la paginación decide los cortes con las
      alturas reales, no con estimaciones. */
  private tableLayout(head: string[], rows: string[][]) {
    const { colWidths, colX } = this.tableColumns(head, rows);
    const headSize = this.pf.sizes.tableHead;
    const bodySize = this.pf.sizes.tableBody;
    const bodyLeading = this.pf.sizes.tableLeading;
    const padX = 8;
    const padY = 5.5;
    const headLines = head.map((h, ci) =>
      this.wrapMono(h.toUpperCase(), headSize, (colWidths[ci] ?? 100) - padX * 2),
    );
    const headerH = Math.max(1, ...headLines.map((l) => l.length)) * this.pf.sizes.tableHeadLeading + padY * 2;
    const rowCells = rows.map((row) =>
      head.map((_, ci) => {
        const raw = row[ci] ?? "";
        // Código tipo «N01», «B01 · Alto (N01)», «1.1-a»: la primera
        // columna con patrón de identificador va en Cousine principal.
        const isCode =
          ci === 0 && raw.length <= 26 && /^[A-ZÁÉÍÓÚÑ]{1,3}\d{1,3}\b/.test(raw);
        const cellW = (colWidths[ci] ?? 100) - padX * 2;
        if (isCode) {
          return { mono: this.wrapMono(raw, this.pf.sizes.codeCell, cellW), lines: [] as Seg[][], isCode };
        }
        return { mono: [] as string[], lines: this.wrapSegs(parseInline(raw), bodySize, cellW), isCode };
      }),
    );
    const rowH = rowCells.map(
      (cells) =>
        Math.max(1, ...cells.map((c) => Math.max(c.lines.length, c.mono.length))) *
          bodyLeading +
        padY * 2,
    );
    return { colWidths, colX, headLines, headerH, rowCells, rowH, bodySize, bodyLeading, padX, padY };
  }

  /** Avance vertical real de un título de sección (pastilla a la
      izquierda + título envuelto a 20 pt en TITLE_W), tal como lo
      dibuja sectionHeading. */
  private headingAdvance(title: string): number {
    const lines = this.wrapSegs([{ t: title, b: true }], this.pf.sizes.heading, this.TITLE_W);
    return this.pf.sizes.heading * 0.92 + Math.max(lines.length - 1, 0) * this.pf.sizes.headingLeading + 12;
  }

  /** Tamaño de dibujo de una imagen de figura: conserva sus
      proporciones, ajustada al marco que se le da — ancho hasta el
      área útil de contenido W y alto hasta `maxH` — sin recortes y
      sin deformar. El tope de alto ya NO es una escala fija: lo
      calcula figureMaxH contra el marco útil completo de la
      página, para que un documento escaneado a página completa
      (una hoja carta en vertical, p. ej.) se imprima a tamaño de
      lectura en lugar de reducido a una fracción de la página. */
  private figureDims(img: PdfImage, maxH: number): { w: number; h: number } {
    let w = Math.min(this.W, img.width);
    let h = (img.height / img.width) * w;
    if (h > maxH) {
      h = maxH;
      w = (img.width / img.height) * h;
    }
    return { w, h };
  }

  /** Alto máximo de una figura DENTRO de una página: el marco útil
      completo (BOTTOM − TOP) menos su separación de apertura, el
      aire que el dibujo deja alrededor de la imagen (los 6 pt que
      la reserva de la figura suma en blocks) y el espacio de su
      LEYENDA — el bloque siguiente COMPLETO cuando figura + leyenda
      caben en una página, para que la leyenda quede en la misma
      página que la figura, inmediatamente después. Si ni con la
      reserva del ARRANQUE de la leyenda quedara una figura legible
      (leyenda muy larga), se degrada a esa reserva; y si aun así
      no, la figura ocupa la página sola y la leyenda fluye tras
      ella con las reglas ordinarias. Con ese alto, si la figura no
      cabe en el espacio restante de la página en curso, la
      paginación existente (ensureSpace en blocks) la traslada
      entera a una página nueva dedicada: nunca se reduce para
      caber en el resto. */
  private figureMaxH(blocks: Block[], nextIndex: number, images: PdfImage[]): number {
    const pageH = this.BOTTOM - this.TOP;
    const frame = pageH - this.sp.figureBefore - 6;
    const next = blocks[nextIndex];
    if (!next) return frame;
    const full =
      next.kind === "p"
        ? this.blockHeight(next) + 6
        : this.firstContentReserve([next], images);
    if (frame - full >= 100) return frame - full;
    const start = this.firstContentReserve([next], images);
    if (frame - start >= 100) return frame - start;
    return frame;
  }

  /** Altura del INICIO del contenido que debe acompañar a un título:
      hasta dos líneas del primer bloque (párrafo, subtítulo o cita),
      el primer ítem completo de lista (con el segundo si el primero
      es de una línea), el encabezado + primera fila si abre
      con tabla, la primera imagen completa con su pie, o la línea de
      «sin contenido». Medido con las mismas envolturas del dibujo. */
  private firstContentReserve(blocks: Block[], images: PdfImage[]): number {
    const first = blocks[0];
    if (first) {
      switch (first.kind) {
        case "p": {
          // CADENA DE SUBTÍTULO EN NEGRITA: si este párrafo es un
          // subtítulo corrido (todo en negrita) y hay un bloque
          // siguiente, la reserva es la cadena completa — subtítulo
          // + su separación + la reserva del bloque que sigue (que
          // a su vez puede ser la introducción de una tabla con su
          // grupo entero) — para que el encabezado del inciso no
          // quede solo al pie mientras el subtítulo y su contenido
          // pasan a la página siguiente.
          if (this.isLeadInParagraph(first.text) && blocks.length > 1) {
            const chain =
              this.blockHeight(first) +
              this.sp.leadInAfter +
              this.firstContentReserve(blocks.slice(1), images);
            if (chain <= this.BOTTOM - this.TOP) return chain;
          }
          // UNIÓN ENCABEZADO–INTRO–TABLA: si este párrafo INTRODUCE
          // una tabla (la tabla es el bloque inmediatamente
          // siguiente), el grupo que se reserva es el párrafo
          // introductorio COMPLETO + la separación que colapsa
          // entre ambos + el encabezado de la tabla + su primera
          // fila: encabezado del inciso (o subtítulo), introducción
          // y arranque de la tabla viajan juntos o pasan juntos a
          // la página siguiente. Si el grupo entero excediera una
          // página (introducción muy larga), se degrada a la
          // reserva ordinaria del inicio del párrafo y manda el
          // criterio vigente de partir con ≥2 líneas por lado; el
          // encabezado de la tabla, en cualquier caso, nunca queda
          // solo al pie sin su primera fila (lo garantiza table()).
          const following = blocks[1];
          if (following && following.kind === "table") {
            const introH = this.blockHeight(first);
            const layout = this.tableLayout(following.head, following.rows);
            const gap = Math.max(this.sp.paragraphAfter, this.sp.tableBefore);
            // La reserva incluye la SEGUNDA fila cuando la tabla
            // tiene al menos dos y el grupo ampliado aún cabe en
            // una página: sin ella, el corte sin fila solitaria de
            // table() podría mover la tabla entera a la página
            // siguiente dejando la introducción sola al pie, contra
            // esta misma regla de unión. Si el grupo ampliado ya
            // no cabe en una página, se reserva solo la primera
            // fila y manda el corte ordinario.
            const twoRows =
              introH +
              gap +
              layout.headerH +
              (layout.rowH[0] ?? 0) +
              (layout.rowH[1] ?? 0);
            if (layout.rowH.length >= 2 && twoRows <= this.BOTTOM - this.TOP) {
              return twoRows;
            }
            const groupH =
              introH + gap + layout.headerH + (layout.rowH[0] ?? 0);
            if (groupH <= this.BOTTOM - this.TOP) return groupH;
          }
          const n = this.wrapSegs(parseInline(first.text), this.pf.sizes.body, this.W).length;
          // PÁRRAFO CORTO: si el párrafo tiene TRES líneas o menos,
          // la reserva es el párrafo COMPLETO. Reservar solo dos
          // líneas no basta: la regla de corte de paragraph()
          // (≥2 líneas de cada lado) no puede partir un párrafo de
          // tres dejando dos aquí — dejaría una sola al otro lado —
          // y lo mueve ENTERO a la página siguiente, dejando solo
          // al pie el encabezado que esta reserva debía acompañar
          // (defecto del 1.3-j: rótulo y título al pie de una
          // página y todo su contenido en la siguiente). Con cuatro
          // líneas o más, dos líneas de reserva sí garantizan el
          // corte 2 + resto.
          const k = Math.min(Math.max(n, 1), n <= 3 ? 3 : 2);
          return this.pf.sizes.body + (k - 1) * this.pf.sizes.bodyLeading + 6;
        }
        case "h": {
          const size = this.subSize(first.level);
          const n = this.wrapSegs(parseInline(first.text), size, this.W).length;
          const k = Math.min(Math.max(n, 1), 2);
          const own = 8 + size * 0.9 + (k - 1) * size * 1.25 + 6;
          // CADENA SUBTÍTULO → SIGUIENTE BLOQUE: cuando el inciso
          // ABRE con un subtítulo Markdown, el dibujo (blocks) sí
          // protege al subtítulo junto al arranque de lo que sigue
          // — pero esta reserva solo contaba las líneas del propio
          // subtítulo, así que el rótulo y el título del inciso
          // podían quedar al pie de una página mientras el
          // subtítulo y su tabla pasaban juntos a la siguiente
          // (defecto del 1.3-g del proyecto A: título al pie y «###
          // Presupuesto» con su tabla en la página siguiente). La
          // reserva es la cadena completa — subtítulo + arranque
          // del bloque siguiente — siempre que la cadena quepa en
          // una página; si excede, manda la reserva propia.
          if (blocks.length > 1) {
            const chain =
              own + this.firstContentReserve(blocks.slice(1), images);
            if (chain <= this.BOTTOM - this.TOP) return chain;
          }
          return own;
        }
        case "quote": {
          // Como en el párrafo: si el primer párrafo de la cita
          // tiene tres líneas o menos, se reserva COMPLETO — el
          // corte ≥2 por lado no puede partirlo dejando dos aquí.
          const firstPara = first.text.split("\n")[0] ?? "";
          const n = this.wrapSegs(parseInline(firstPara), this.pf.sizes.quote, this.W - 13).length;
          const k = Math.min(Math.max(n, 1), n <= 3 ? 3 : 2);
          return this.pf.sizes.quote + (k - 1) * this.pf.sizes.quoteLeading + 4;
        }
        case "ul":
        case "ol": {
          // RÓTULO + LISTA: el inicio de una lista es su primer
          // ítem COMPLETO (y el segundo, si el primero es de una
          // línea): quien introduce la lista — encabezado de
          // inciso, subtítulo Markdown o párrafo rótulo — se mide
          // contra ese arranque entero, no contra dos líneas.
          return this.listStartReserve(first);
        }
        case "table": {
          const layout = this.tableLayout(first.head, first.rows);
          let reserve = layout.headerH + (layout.rowH[0] ?? 0);
          // TABLA QUE ABRE EL INCISO + CORTE SIN FILA SOLITARIA: si
          // la tabla es de las que ese corte podría repatriar
          // enteras (su total no pasa de ~55 % de página) y solo
          // cupiera su primera fila tras el encabezado del inciso,
          // table() la movería completa a la página siguiente y el
          // título quedaría solo al pie (defecto del 4.4-b de
          // el proyecto A). La reserva incluye entonces también la SEGUNDA
          // fila — la misma ampliación que la unión párrafo–tabla
          // ya aplicaba a las introducciones —: o caben encabezado
          // de tabla y dos filas tras el título, o todo el inciso
          // pasa junto a la página siguiente.
          const totalH =
            layout.headerH + layout.rowH.reduce((a, b) => a + b, 0);
          if (
            layout.rowH.length >= 2 &&
            totalH <= (this.BOTTOM - this.TOP) * 0.55 &&
            reserve + (layout.rowH[1] ?? 0) <= this.BOTTOM - this.TOP
          ) {
            reserve += layout.rowH[1] ?? 0;
          }
          return reserve;
        }
        case "figure": {
          const img = images.find((im) => im.name === first.name);
          if (!img) return 0;
          const h = this.figureDims(img, this.figureMaxH(blocks, 1, images)).h;
          // La figura no viaja sola: su reserva incluye la de su
          // leyenda (el bloque siguiente), para que un apartado o un
          // subtítulo que la precede la mida ya acompañada. La
          // reserva se topa a una página menos el bloque mínimo de
          // un encabezado (rótulo + título + su separación): una
          // figura de página completa que ABRE un inciso nunca debe
          // medir más de lo que una página puede contener junto a
          // su encabezado, o la reserva de apertura paginaría dos
          // veces y dejaría una página vacía.
          return Math.min(
            h + 10 + this.reserveAfterFigure(h, blocks, 1, images),
            this.BOTTOM - this.TOP - 64,
          );
        }
      }
    }
    const img = images[0];
    if (img) {
      let w = Math.min(this.W, img.width);
      let h = (img.height / img.width) * w;
      if (h > 320) {
        h = 320;
        w = (img.width / img.height) * h;
      }
      return h + 22;
    }
    return 22; // la línea «Sin contenido registrado.»
  }

  /** Reserva del ARRANQUE de una lista: su primer ítem COMPLETO,
      medido con las mismas alturas del dibujo (viñetas: líneas a
      W−13 con su respiro de 4; numerada: líneas a W−37 con su
      regla de 9). Si el primer ítem es de UNA línea, se suma también
      el segundo ítem completo: la lista no debe abrir con un solo
      renglón tras su rótulo para partirse enseguida. Si ese arranque
      excediera por sí solo una página, se degrada a la reserva
      ordinaria anterior (hasta dos líneas del primer ítem). */
  private listStartReserve(block: Extract<Block, { kind: "ul" | "ol" }>): number {
    const isUl = block.kind === "ul";
    const width = isUl ? this.W - 13 : this.W - 37;
    const lineCounts = block.items.map(
      (item) => this.wrapSegs(parseInline(item), this.pf.sizes.body, width).length,
    );
    const heights = lineCounts.map((n) =>
      isUl ? this.pf.sizes.body + Math.max(n - 1, 0) * this.pf.sizes.bodyLeading + 4 : n * this.pf.sizes.bodyLeading + 9,
    );
    let reserve = heights[0] ?? 0;
    if ((lineCounts[0] ?? 0) === 1 && heights.length > 1) {
      reserve += heights[1] ?? 0;
    }
    if (reserve > this.BOTTOM - this.TOP) {
      const n = lineCounts[0] ?? 1;
      const k = Math.min(Math.max(n, 1), 2);
      return isUl
        ? this.pf.sizes.body + (k - 1) * this.pf.sizes.bodyLeading + 4
        : this.pf.sizes.body + 2 + (k - 1) * this.pf.sizes.bodyLeading + 9;
    }
    return reserve;
  }

  /** Reserva del bloque que sigue a una figura de altura `figH`:
      su LEYENDA. Si es un párrafo y la figura + el párrafo COMPLETO
      caben en una página, se reserva el párrafo entero (la leyenda
      no se parte); si no, la reserva ordinaria de su inicio. Si lo
      que sigue es otra figura, la cadena se mide recursivamente
      con la misma regla. */
  private reserveAfterFigure(
    figH: number,
    blocks: Block[],
    nextIndex: number,
    images: PdfImage[],
  ): number {
    const next = blocks[nextIndex];
    if (!next) return 0;
    if (next.kind === "p") {
      const full = this.blockHeight(next) + 6;
      return figH + 6 + full <= this.BOTTOM - this.TOP
        ? full
        : this.firstContentReserve([next], images);
    }
    if (next.kind === "figure") {
      const sequence = this.firstContentReserve(
        blocks.slice(nextIndex),
        images,
      );
      return figH + 6 + sequence <= this.BOTTOM - this.TOP
        ? sequence
        : this.firstContentReserve([next], images);
    }
    return this.firstContentReserve([next], images);
  }

  /** Reserva del contenido que empieza en `start` dentro de una
      secuencia de bloques: para una figura incluye su leyenda (vía
      firstContentReserve); para cualquier otro bloque, su inicio. */
  private startReserve(
    blocks: Block[],
    start: number,
    images: PdfImage[],
  ): number {
    return this.firstContentReserve(blocks.slice(start), images);
  }

  /** Altura real que consume un bloque al dibujarse (sin contar su
      separación de apertura): párrafos y subtítulos por sus líneas
      envueltas con la misma envoltura del dibujo, citas por las
      suyas con su filete. Sirve para medir grupos inseparables
      ANTES de dibujarlos. */
  private blockHeight(block: Block): number {
    switch (block.kind) {
      case "p": {
        const n = this.wrapSegs(parseInline(block.text), this.pf.sizes.body, this.W).length;
        return this.pf.sizes.body + Math.max(n - 1, 0) * this.pf.sizes.bodyLeading;
      }
      case "quote": {
        // Cita de uno o varios párrafos (separados por «\n» en el
        // texto del bloque): las líneas de todos sus párrafos más
        // el respiro de 6 pt entre párrafos, como la dibuja blocks().
        const paras = block.text.split("\n");
        let lines = 0;
        for (const pt of paras) {
          lines += this.wrapSegs(parseInline(pt), this.pf.sizes.quote, this.W - 13).length;
        }
        return lines * this.pf.sizes.quoteLeading + Math.max(paras.length - 1, 0) * 6 + 4;
      }
      case "h": {
        const size = this.subSize(block.level);
        const n = this.wrapSegs(parseInline(block.text), size, this.W).length;
        return size * 0.9 + Math.max(n - 1, 0) * size * 1.25;
      }
      default:
        return this.firstContentReserve([block], []);
    }
  }

  /** GRUPO DE PROMPT: un subtítulo seguido de una cita (el prompt
      literal) y del párrafo que sigue (su resultado) forma un
      grupo que se lee como una unidad. Si el grupo COMPLETO cabe
      en una página, esta reserva devuelve su altura entera — cita
      completa y resultado completo — para que el subtítulo la
      reserve y el grupo viaje junto a la misma página; si el
      grupo por sí solo excede una página, devuelve null y manda la
      reserva ordinaria (el grupo se parte con las reglas normales
      de párrafo y cita). `subtitleH` y `sepAfter` son la altura y
      la separación de cierre del propio subtítulo, que el llamador
      suma por su cuenta: la reserva devuelta cubre solo lo que va
      DESPUÉS de esa separación (la cita y, tras su separación de
      cierre, el resultado). */
  private promptGroupReserve(
    subtitleH: number,
    sepAfter: number,
    next: Block,
    after: Block | undefined,
  ): number | null {
    if (next.kind !== "quote") return null;
    const quoteH = this.blockHeight(next);
    let total = subtitleH + sepAfter + quoteH;
    let reserve = quoteH;
    if (after && after.kind === "p") {
      const resultH = this.blockHeight(after);
      total += this.sp.listAfter + resultH;
      reserve += this.sp.listAfter + resultH;
    }
    if (total > this.BOTTOM - this.TOP) return null;
    return reserve;
  }

  /** BLOQUE DE APERTURA INSEPARABLE: reserva de una vez el rótulo
      (eyebrow, si lo hay), el título de sección, el espacio que lo
      sigue y el inicio del contenido; si el bloque completo no cabe
      en el espacio real que queda en la página, TODO pasa a la
      página siguiente. Así ningún rótulo queda solo al pie de una
      página con su título y su contenido en la otra. */
  reserveOpening(args: {
    eyebrow: boolean;
    title: string;
    afterHeading: number;
    blocks: Block[];
    images: PdfImage[];
  }) {
    this.reserveOpeningMeasured(
      args.eyebrow,
      args.title,
      args.afterHeading,
      this.firstContentReserve(args.blocks, args.images),
    );
  }

  /** La misma reserva de apertura cuando el primer contenido no es
      un bloque de Markdown sino una altura ya medida por el motor. */
  reserveOpeningMeasured(
    eyebrow: boolean,
    title: string,
    afterHeading: number,
    firstContentH: number,
  ) {
    const need =
      (eyebrow ? 20 : 0) +
      this.headingAdvance(title) +
      afterHeading +
      firstContentH;
    if (this.y + need > this.BOTTOM) this.interiorPage();
  }

  /** Reparte renglones de altura conocida (renglones de lista o
      filas de tabla) en grupos por página, llenando con el espacio
      real: el primer grupo parte de `firstCursor` y los siguientes
      de `laterCursor` (en tablas, ya con su encabezado repetido).
      Ajustes de continuidad: la lista no abre con un solo renglón al
      pie de la página (abre completa en la siguiente) y ningún grupo
      final queda con un solo renglón si el anterior tiene al menos
      dos y el renglón rescatado cabe en su página.
      EXCEPCIÓN (keepFirstTogether = false): cuando la lista viene
      INTRODUCIDA por un rótulo que el motor ya aseguró junto a su
      primer ítem (ver listIntroduced en blocks), el primer ítem NO
      está solo al pie: acompaña a su rótulo, y mover la lista
      entera lo dejaría huérfano. En ese caso el primer grupo puede
      quedar con solo el primer ítem y el resto fluye normal. */
  private groupByPages(
    heights: number[],
    firstCursor: number,
    laterCursor: number,
    keepFirstTogether = true,
    rescueLast = true,
  ): { groups: number[][]; startsOnNewPage: boolean } {
    const fill = (start: number): number[][] => {
      const groups: number[][] = [];
      let current: number[] = [];
      let cursor = start;
      heights.forEach((h, i) => {
        if (current.length > 0 && cursor + h > this.BOTTOM) {
          groups.push(current);
          current = [];
          cursor = laterCursor;
        }
        current.push(i);
        cursor += h;
      });
      if (current.length > 0) groups.push(current);
      return groups;
    };
    let groups = fill(firstCursor);
    let startsOnNewPage = false;
    if (keepFirstTogether && groups.length >= 2 && (groups[0]?.length ?? 0) === 1) {
      // Un solo renglón al pie y la lista sigue: abre en página nueva.
      // (En tablas no aplica: encabezado + una fila al pie es válido,
      // porque el encabezado se repite al continuar.)
      groups = fill(laterCursor);
      startsOnNewPage = true;
    }
    if (rescueLast && groups.length >= 2) {
      const last = groups[groups.length - 1] ?? [];
      const prev = groups[groups.length - 2] ?? [];
      if (last.length === 1 && prev.length >= 2) {
        const moved = prev[prev.length - 1] ?? -1;
        const lastUsed = last.reduce((a, gi) => a + (heights[gi] ?? 0), laterCursor);
        if (moved >= 0 && lastUsed + (heights[moved] ?? 0) <= this.BOTTOM) {
          prev.pop();
          last.unshift(moved);
        }
      }
    }
    return { groups, startsOnNewPage };
  }

  /* ——— portada C ——— */

  cover(args: { kicker: string; title: string; description?: string; code: string }) {
    const pdf = this.pdf;
    // Arte C: filete superior, motivo inclinado inferior derecho y marca.
    pdf.setDrawColor(this.LINE[0], this.LINE[1], this.LINE[2]);
    pdf.setLineWidth(0.7);
    pdf.line(this.ML, 126, this.RIGHT, 126);
    pdf.setFillColor(this.SURFACE[0], this.SURFACE[1], this.SURFACE[2]);
    pdf.triangle(this.RIGHT, 584, PAGE_W, 584, PAGE_W, PAGE_H, "F");
    pdf.triangle(this.RIGHT, 584, PAGE_W, PAGE_H, 402, PAGE_H, "F");
    pdf.triangle(this.RIGHT, 584, 402, PAGE_H, this.RIGHT, 635, "F");
    // Lockup: las dos líneas de identidad DEL PERFIL (con
    // {proyecto} sustituido por el titular, que es el nombre del
    // proyecto), desde el margen izquierdo.
    const lockupX = this.ML;
    this.setFont("Inter", "bold", 15, this.NAVY, -0.12);
    pdf.text(applyProjectVar(this.pf.coverLine1, args.title), lockupX, 79.5);
    pdf.text(applyProjectVar(this.pf.coverLine2, args.title), lockupX, 96.3);
    pdf.setCharSpace(0);
    // Bloque principal.
    this.setFont("Inter500", "normal", 14.5, this.NAVY);
    pdf.text(args.kicker, this.ML, 240.5);
    // Título 38 pt, interlineado 1.04, ancho 460 (medido en negrita).
    const titleLines = this.wrapSegs([{ t: args.title, b: true }], 38, 460).map((line) =>
      line.map((s) => s.t).join(" "),
    );
    this.setFont("Inter", "bold", 38, this.NAVY, -0.75);
    let baseline = 240.5 + 10 + 38;
    for (const lineText of titleLines) {
      // Medir con el tracking aplicado para partir igual que wrapSegs no
      // contempla tracking: se dibuja tal cual; el ancho real es menor.
      pdf.text(lineText, this.ML, baseline);
      baseline += 39.5;
    }
    pdf.setCharSpace(0);
    const ruleY = baseline - 39.5 + 14;
    pdf.setFillColor(this.INDIGO[0], this.INDIGO[1], this.INDIGO[2]);
    pdf.rect(this.ML, ruleY, 55, 2.5, "F");
    // Línea de descripción (en la portada de producto: el título del
    // producto), envuelta al ancho de la página si hace falta. Sin
    // etiquetas de trabajo y sin fecha: el documento es el producto.
    let nextY = ruleY + 2.5 + 25;
    if (args.description && args.description.trim() !== "") {
      this.setFont("Inter", "normal", 11, this.NAVY);
      const descLines = pdf.splitTextToSize(args.description, this.W) as string[];
      for (const lineText of descLines) {
        pdf.text(lineText, this.ML, nextY);
        nextY += 14;
      }
      nextY += 2;
    }
    this.setFont("Cousine", "bold", 8.7, this.INDIGO, 0.3);
    pdf.text(args.code.toUpperCase(), this.ML, nextY);
    pdf.setCharSpace(0);
  }

  /* ——— componentes interiores ——— */

  private slantBadge(x: number, yTop: number, text: string) {
    const w = BADGE_W;
    const h = 15.3;
    const pdf = this.pdf;
    pdf.setFillColor(this.INDIGO[0], this.INDIGO[1], this.INDIGO[2]);
    // Paralelogramo M8 0H30L22 17H0Z escalado a 27×15.3.
    pdf.triangle(x + 7.2, yTop, x + w, yTop, x + 19.8, yTop + h, "F");
    pdf.triangle(x + 7.2, yTop, x + 19.8, yTop + h, x, yTop + h, "F");
    this.setFont("Cousine", "bold", 9.5, WHITE);
    const tw = pdf.getTextWidth(text);
    pdf.text(text, x + (w - tw) / 2 + 1, yTop + 11.3);
  }

  /** Título de sección con numeral en pastilla inclinada a la
      IZQUIERDA: la pastilla va pegada al margen izquierdo, a la
      altura de la primera línea del título; el título se dibuja a
      su derecha y se envuelve en TITLE_W, así ningún título invade
      el espacio de la pastilla. */
  sectionHeading(num: string, title: string) {
    const size = this.pf.sizes.heading;
    const leading = this.pf.sizes.headingLeading;
    const lines = this.wrapSegs([{ t: title, b: true }], size, this.TITLE_W);
    const height = Math.max(lines.length, 1) * leading + 14;
    this.ensureSpace(height + 30);
    const top = this.y;
    this.slantBadge(this.ML, top + 2, num);
    let baseline = top + size * 0.92;
    for (const line of lines) {
      this.drawSegLine(line, size, this.ML + BADGE_W + BADGE_GAP, baseline, this.NAVY);
      baseline += leading;
    }
    this.y = baseline - leading + 12;
  }

  /** Rótulo del inciso (código mono índigo, p. ej. «1.3-G»):
      ALINEADO A LA DERECHA, pegado al margen derecho, en su propia
      línea arriba del título, con el mismo estilo mono índigo. */
  eyebrow(text: string) {
    this.ensureSpace(24);
    this.setFont("Cousine", "bold", 9, this.INDIGO, 0.18);
    this.pdf.text(text.toUpperCase(), this.RIGHT, this.y + 9, { align: "right" });
    this.pdf.setCharSpace(0);
    this.y += 20;
  }

  /* ——— bloques de contenido ——— */

  /** ¿Es este párrafo un SUBTÍTULO en la práctica? Un párrafo cuyos
      segmentos con texto son TODOS negrita («**Estudios y datos de
      mercado**», «**Propuesta de valor y posicionamiento**») es
      como el usuario titula los apartados dentro de una característica:
      recibe la separación de subtítulo (la del perfil, con colapso) y
      la regla de inseparabilidad con el inicio del bloque siguiente.
      Un párrafo mixto («**Conclusión.** La primera…») NO lo es:
      su negrita inicial es una entradilla, no un título. */
  private isLeadInParagraph(text: string): boolean {
    const meaningful = parseInline(text).filter((s) => s.t.trim() !== "");
    return meaningful.length > 0 && meaningful.every((s) => s.b === true);
  }

  /** Dibuja los bloques de un texto. `images` son los adjuntos del
      apartado: las marcas [[figura:nombre]] se resuelven contra
      ellos. Devuelve los NOMBRES de las imágenes colocadas por
      marca, para que el anexo final no las duplique. */
  blocks(blocks: Block[], images: PdfImage[] = []): Set<string> {
    const placedFigures = new Set<string>();
    for (let bi = 0; bi < blocks.length; bi += 1) {
      const block = blocks[bi];
      if (!block) continue;
      const nextBlock = blocks[bi + 1];
      const prevBlock = bi > 0 ? blocks[bi - 1] : undefined;
      // LISTA INTRODUCIDA: una lista viene introducida cuando abre el
      // contenido del apartado (el encabezado del inciso ya se
      // reservó junto a su arranque vía reserveOpening) o cuando el
      // bloque anterior es un encabezado o rótulo — ##/###, párrafo
      // en negrita completa (subtítulo corrido) o párrafo en redonda
      // que introduce —: en todos esos casos el rótulo ya se midió y
      // se aseguró junto al PRIMER ÍTEM COMPLETO de la lista con la
      // medición única compartida (listStartReserve). La lista, al
      // dibujarse, NO debe aplicar entonces su regla de «no abrir
      // con un solo renglón al pie»: esa regla la movería ENTERA a
      // la página siguiente y dejaría el rótulo solo al pie, contra
      // la unión recién asegurada (defecto del 3.1-C del proyecto B:
      // «Entrega y autorización única» — párrafo en negritas — quedó
      // al pie de la página 4 y su primera viñeta abrió la 5, porque
      // solo el primer ítem cabía tras el subtítulo y groupByPages
      // repatrió la lista completa). Con rótulo, el primer ítem
      // viaja con él aunque sea el único que cabe en la página; el
      // resto de la lista continúa con las reglas normales.
      const listIntroduced =
        bi === 0 ||
        (prevBlock !== undefined &&
          (prevBlock.kind === "h" || prevBlock.kind === "p"));
      switch (block.kind) {
        case "h": {
          const size = this.subSize(block.level);
          const leading = size * 1.25;
          const lines = this.wrapSegs(parseInline(block.text), size, this.W);
          // SUBTÍTULO INSEPARABLE: la separación de apertura del
          // perfil (con colapso) y
          // reserva medida del subtítulo + su separación de cierre
          // (la del perfil) + el INICIO REAL del bloque siguiente (dos
          // líneas de párrafo/cita, primer renglón de lista,
          // encabezado + primera fila de tabla): si no cabe junto,
          // todo pasa a la página siguiente.
          this.gapBefore(this.sp.subtitleBefore);
          // Si el subtítulo abre un GRUPO DE PROMPT (cita + su
          // resultado) que completo cabe en una página, la reserva
          // es el grupo entero: subtítulo, prompt y resultado viajan
          // juntos; si no, la reserva ordinaria del inicio siguiente.
          const subtitleH =
            size * 0.9 + Math.max(lines.length - 1, 0) * leading;
          const groupReserve = nextBlock
            ? this.promptGroupReserve(subtitleH, this.sp.subtitleAfter, nextBlock, blocks[bi + 2])
            : null;
          const nextReserve =
            groupReserve ??
            (nextBlock ? this.startReserve(blocks, bi + 1, images) : 0);
          // Si lo que sigue es una TABLA, la separación real entre
          // el subtítulo y la tabla es la mayor entre su cierre y la
          // apertura de tabla del perfil: la reserva la usa para
          // que subtítulo + encabezado + primera fila no se partan
          // por un cálculo corto.
          const sepToNext =
            nextBlock && nextBlock.kind === "table"
              ? Math.max(this.sp.subtitleAfter, this.sp.tableBefore)
              : this.sp.subtitleAfter;
          this.ensureSpace(subtitleH + sepToNext + nextReserve);
          let baseline = this.y + size * 0.9;
          for (const line of lines) {
            if (baseline > this.BOTTOM) {
              this.interiorPage();
              baseline = this.TOP + size;
            }
            // Los títulos del editor van en negrita principal.
            const boldLine = line.map((s) => ({ ...s, b: true, i: false }));
            this.drawSegLine(boldLine, size, this.ML, baseline, this.NAVY);
            baseline += leading;
          }
          this.y = baseline - leading;
          this.pendingAfter = this.sp.subtitleAfter;
          break;
        }
        case "p": {
          const size = this.pf.sizes.body;
          const leading = this.pf.sizes.bodyLeading;
          const leadIn = this.isLeadInParagraph(block.text);
          this.gapBefore(leadIn ? this.sp.subtitleBefore : 0);
          if (leadIn) {
            // Subtítulo en negrita: inseparable del inicio de su
            // contenido, con la misma medición que los subtítulos
            // Markdown (caso 1.2-f: «Estudios y datos de mercado»
            // al pie de una página y su primera referencia en la
            // siguiente). Su separación de cierre es la del
            // párrafo (la del perfil), la que entra en la reserva. Y si lo
            // que sigue es un GRUPO DE PROMPT (cita + su resultado)
            // que completo cabe en una página, la reserva es el
            // grupo entero: subtítulo, prompt y resultado quedan en
            // la misma página.
            const pLines = this.wrapSegs(parseInline(block.text), size, this.W);
            const subtitleH = size + Math.max(pLines.length - 1, 0) * leading;
            const groupReserve = nextBlock
              ? this.promptGroupReserve(subtitleH, this.sp.leadInAfter, nextBlock, blocks[bi + 2])
              : null;
            const nextReserve =
              groupReserve ??
              (nextBlock ? this.startReserve(blocks, bi + 1, images) : 0);
            // Con tabla siguiente manda la separación mayor (la de
            // apertura de tabla), como en los subtítulos Markdown.
            const sepToNext =
              nextBlock && nextBlock.kind === "table"
                ? Math.max(this.sp.leadInAfter, this.sp.tableBefore)
                : this.sp.leadInAfter;
            this.ensureSpace(subtitleH + sepToNext + nextReserve);
          }
          if (!leadIn && nextBlock && nextBlock.kind === "table") {
            // UNIÓN PÁRRAFO–TABLA EN CUALQUIER PUNTO DEL TEXTO: el
            // párrafo inmediatamente anterior a una tabla es su
            // párrafo de entrada, y entrada + separación que colapsa
            // + encabezado de la tabla + su primera fila forman un
            // grupo inseparable — la misma unión que
            // firstContentReserve aplica al abrir un inciso,
            // extendida a TODAS las tablas del texto, estén donde
            // estén: si el grupo no cabe en el espacio que queda,
            // pasa COMPLETO a la página siguiente y la entrada nunca
            // queda sola al pie con su tabla en la otra página. La
            // reserva incluye la segunda fila cuando el grupo
            // ampliado cabe en una página (sin ella, el corte sin
            // fila solitaria de table() podría mover la tabla sola
            // y dejar la entrada atrás). Si el grupo excede una
            // página (entrada muy larga), se degrada al corte
            // ordinario de párrafos y table() sigue garantizando
            // que el encabezado nunca queda solo sin su primera
            // fila.
            const introH = this.blockHeight(block);
            const layout = this.tableLayout(nextBlock.head, nextBlock.rows);
            const gap = Math.max(this.sp.paragraphAfter, this.sp.tableBefore);
            let groupH =
              introH + gap + layout.headerH + (layout.rowH[0] ?? 0);
            const twoRows = groupH + (layout.rowH[1] ?? 0);
            if (layout.rowH.length >= 2 && twoRows <= this.BOTTOM - this.TOP) {
              groupH = twoRows;
            }
            if (groupH <= this.BOTTOM - this.TOP) this.ensureSpace(groupH);
          }
          if (!leadIn && nextBlock && (nextBlock.kind === "ul" || nextBlock.kind === "ol")) {
            // UNIÓN RÓTULO–LISTA EN CUALQUIER PUNTO DEL TEXTO: un
            // párrafo que INTRODUCE una lista («Condiciones para la
            // solución:» y sus viñetas) viaja con el arranque entero
            // de la lista — primer ítem completo y, si es de una
            // línea, también el segundo (vía listStartReserve, la
            // misma medición que ya usan el encabezado del inciso
            // y los subtítulos). Este párrafo NO es un subtítulo en
            // negrita (su texto va en redonda), así que no entraba
            // por la rama leadIn, y la unión de párrafos solo
            // cubría tablas: el rótulo quedaba al pie de la página
            // y la primera viñeta abría la siguiente (defecto del
            // 1.1-C del proyecto A, reportado por el usuario). Si el grupo
            // excede una página, manda el corte ordinario.
            const introH = this.blockHeight(block);
            const groupH =
              introH + this.sp.paragraphAfter + this.listStartReserve(nextBlock);
            if (groupH <= this.BOTTOM - this.TOP) this.ensureSpace(groupH);
          }
          const end = this.paragraph(parseInline(block.text), size, leading, this.ML, this.W, this.INK, this.y + size);
          this.y = end - leading;
          this.pendingAfter = this.sp.paragraphAfter;
          break;
        }
        case "quote": {
          const size = this.pf.sizes.quote;
          const leading = this.pf.sizes.quoteLeading;
          this.gapBefore(0);
          // La cita puede traer VARIOS párrafos (separados por «\n»
          // en el texto del bloque: los prompts largos se escriben
          // así, con su línea «>» sola como separador). Cada párrafo
          // se envuelve y se pagina por su cuenta con la regla de
          // los párrafos (al menos dos líneas de cada lado), con un
          // respiro de 6 pt entre párrafos de la misma cita — que se
          // trunca si el párrafo abre página — y el filete índigo se
          // dibuja por tramo, como hasta ahora. Ningún carácter del
          // Markdown (el «>») llega impreso: vive solo en la fuente.
          const paraTexts = block.text.split("\n");
          paraTexts.forEach((paraText, pi) => {
            const lines = this.wrapSegs(parseInline(paraText), size, this.W - 13);
            if (lines.length === 0) return;
            if (pi > 0) {
              // Respiro entre párrafos de la misma cita.
              if (this.y + 6 > this.BOTTOM) this.interiorPage();
              else this.y += 6;
            }
            const height = lines.length * leading + 4;
            // Párrafo de cita corto: se mueve junto si no cabe.
            // Largo: se parte con la regla ≥2 líneas por lado.
            if (this.y + height + 4 <= this.BOTTOM || height > this.BOTTOM - this.TOP) {
              // cabe entero aquí, o es más alto que una página: fluye
            } else if (lines.length <= 4) {
              this.interiorPage();
            }
            let baseline = this.y + size;
            let idx = 0;
            const total = lines.length;
            while (idx < total) {
              const segTop = baseline - size;
              const remaining = total - idx;
              let avail = Math.floor((this.BOTTOM - baseline) / leading) + 1;
              if (avail < 0) avail = 0;
              let take: number;
              if (remaining <= avail) {
                take = remaining;
              } else {
                take = avail;
                if (remaining - take === 1) take -= 1;
                if (take < 2) {
                  this.interiorPage();
                  baseline = this.TOP + size;
                  continue;
                }
              }
              for (let k = idx; k < idx + take; k += 1) {
                this.drawSegLine(lines[k] ?? [], size, this.ML + 13, baseline, this.MUTED);
                baseline += leading;
              }
              this.pdf.setDrawColor(this.INDIGO[0], this.INDIGO[1], this.INDIGO[2]);
              this.pdf.setLineWidth(2);
              this.pdf.line(this.ML + 1, segTop + 1, this.ML + 1, segTop + take * leading + 4);
              idx += take;
              if (idx < total) {
                this.interiorPage();
                baseline = this.TOP + size;
              }
            }
            this.y = baseline - size;
          });
          this.pendingAfter = this.sp.listAfter;
          break;
        }
        case "ul": {
          const size = this.pf.sizes.body;
          const leading = this.pf.sizes.bodyLeading;
          this.gapBefore(0);
          // Cada renglón se mantiene completo y la lista se reparte
          // por páginas sin dejar un solo renglón huérfano o viudo
          // (regla compartida groupByPages), salvo el primer ítem de
          // una lista introducida: ese viaja con su rótulo (ver
          // listIntroduced arriba).
          const itemLines = block.items.map((item) =>
            this.wrapSegs(parseInline(item), size, this.W - 13),
          );
          const heights = itemLines.map(
            (lines) => size + Math.max(lines.length - 1, 0) * leading + 4,
          );
          const { groups, startsOnNewPage } = this.groupByPages(
            heights,
            this.y,
            this.TOP,
            !listIntroduced,
          );
          if (startsOnNewPage) this.interiorPage();
          groups.forEach((group, gi) => {
            if (gi > 0) this.interiorPage();
            for (const ii of group) {
              const lines = itemLines[ii] ?? [];
              let baseline = this.y + size;
              this.setFont("Inter", "bold", size, this.INDIGO);
              this.pdf.text("•", this.ML + 1, baseline);
              for (const line of lines) {
                if (baseline > this.BOTTOM) {
                  this.interiorPage();
                  baseline = this.TOP + size;
                }
                this.drawSegLine(line, size, this.ML + 13, baseline, this.INK);
                baseline += leading;
              }
              this.y = baseline - leading + 4;
            }
          });
          this.pendingAfter = this.sp.listAfter;
          break;
        }
        case "ol": {
          const size = this.pf.sizes.body;
          const leading = this.pf.sizes.bodyLeading;
          this.gapBefore(0);
          // Renglones reglados inseparables, repartidos por páginas
          // con la misma regla de continuidad de las listas.
          const itemLines = block.items.map((item) =>
            this.wrapSegs(parseInline(item), size, this.W - 37),
          );
          const heights = itemLines.map((lines) => lines.length * leading + 9);
          const { groups, startsOnNewPage } = this.groupByPages(
            heights,
            this.y,
            this.TOP,
            !listIntroduced,
          );
          if (startsOnNewPage) this.interiorPage();
          groups.forEach((group, gi) => {
            if (gi > 0) this.interiorPage();
            for (const ii of group) {
              const lines = itemLines[ii] ?? [];
              const rowH = lines.length * leading + 9;
              this.ensureSpace(rowH);
              const top = this.y;
              this.setFont("Cousine", "bold", 10, this.INDIGO);
              this.pdf.text(String(ii + 1).padStart(2, "0"), this.ML, top + size + 2);
              let baseline = top + size + 2;
              for (const line of lines) {
                this.drawSegLine(line, size, this.ML + 37, baseline, this.INK);
                baseline += leading;
              }
              this.pdf.setDrawColor(this.LINE[0], this.LINE[1], this.LINE[2]);
              this.pdf.setLineWidth(0.5);
              this.pdf.line(this.ML, top + rowH, this.RIGHT, top + rowH);
              this.y = top + rowH;
            }
          });
          this.pendingAfter = this.sp.listAfter;
          break;
        }
        case "figure": {
          // MARCA [[figura:nombre]]: inserta AQUÍ la imagen adjunta
          // con ese nombre exacto, centrada y con sus proporciones.
          // La marca y el nombre NUNCA se imprimen (sin pie con el
          // nombre: la leyenda es el párrafo que sigue). Si el
          // adjunto no existe o la imagen ya se colocó por otra
          // marca, no se dibuja nada: la exportación no se rompe y
          // cada imagen marcada aparece una sola vez.
          const img = images.find((im) => im.name === block.name);
          if (!img || placedFigures.has(img.name)) break;
          // AL MARCO ÚTIL COMPLETO DE LA PÁGINA: la figura se
          // dimensiona contra todo el alto útil de una página
          // (menos su leyenda, vía figureMaxH), no contra el
          // espacio que reste en la página en curso: si a ese
          // tamaño no cabe aquí, ensureSpace la traslada entera a
          // una página nueva dedicada en lugar de reducirla.
          const { w, h } = this.figureDims(
            img,
            this.figureMaxH(blocks, bi + 1, images),
          );
          // MISMA PÁGINA QUE SU LEYENDA: se mide la imagen junto
          // con su leyenda — el párrafo siguiente COMPLETO cuando
          // ambos caben en una página — y, si no caben juntos aquí,
          // ambos pasan a la página siguiente. Si imagen + leyenda
          // excedieran por sí solos una página, se degrada a la
          // reserva del inicio de la leyenda y, en último caso, a
          // la imagen sola.
          let legendReserve = nextBlock
            ? this.reserveAfterFigure(h, blocks, bi + 1, images)
            : 0;
          if (h + 6 + legendReserve > this.BOTTOM - this.TOP) {
            legendReserve = nextBlock
              ? this.firstContentReserve([nextBlock], images)
              : 0;
          }
          if (h + 6 + legendReserve > this.BOTTOM - this.TOP) legendReserve = 0;
          this.gapBefore(this.sp.figureBefore);
          this.ensureSpace(h + 6 + legendReserve);
          const top = this.y + 2;
          try {
            this.pdf.addImage(
              img.dataUrl,
              img.format,
              this.ML + (this.W - w) / 2,
              top,
              w,
              h,
            );
          } catch {
            break;
          }
          placedFigures.add(img.name);
          this.y = top + h + 4;
          this.pendingAfter = this.sp.figureAfter;
          break;
        }
        case "table":
          this.gapBefore(this.sp.tableBefore);
          this.table(block.head, block.rows);
          break;
      }
    }
    return placedFigures;
  }

  private table(head: string[], rows: string[][]) {
    const pdf = this.pdf;
    // La tabla se MIDE completa antes de dibujarse (tableLayout) y
    // se reparte por páginas con la regla compartida: el encabezado
    // nunca queda solo al pie (pasa con su primera fila), cada fila
    // se mantiene completa y, cuando la tabla continúa en otra
    // página, el encabezado se REPITE y ninguna página final queda
    // con una sola fila si pudo rescatarse otra de la anterior.
    const layout = this.tableLayout(head, rows);
    const { colX, headLines, headerH, rowCells, rowH, bodySize, bodyLeading, padX, padY } = layout;
    const headSize = this.pf.sizes.tableHead;

    const drawHeader = () => {
      if (this.y + headerH > this.BOTTOM) this.interiorPage();
      const top = this.y;
      pdf.setFillColor(this.NAVY[0], this.NAVY[1], this.NAVY[2]);
      pdf.rect(this.ML, top, this.W, headerH, "F");
      headLines.forEach((lines, ci) => {
        let baseline = top + padY + headSize;
        for (const lineText of lines) {
          this.setFont("Cousine", "bold", headSize, WHITE, 0.1);
          pdf.text(lineText, (colX[ci] ?? this.ML) + padX, baseline);
          baseline += this.pf.sizes.tableHeadLeading;
        }
      });
      pdf.setCharSpace(0);
      this.y = top + headerH;
    };

    // El encabezado nunca queda solo al pie de la página: si con su
    // primera fila no cabe aquí, la tabla entera abre en la siguiente.
    if (rows.length > 0 && this.y + headerH + (rowH[0] ?? 0) > this.BOTTOM) {
      this.interiorPage();
    }
    // rescueLast = false: en una TABLA el rescate de la última fila
    // no debe desequilibrar el primer grupo. El rescate movía una
    // fila del penúltimo grupo al último cuando este quedaba con
    // una sola — y si el penúltimo era el primero y tenía dos
    // filas, lo dejaba con UNA fila al pie de la primera página;
    // esa fila solitaria activaba enseguida el «corte sin fila
    // solitaria» de abajo y la tabla ENTERA se repatriaba a la
    // página siguiente, dejando un hueco grande tras su párrafo de
    // entrada (defecto de la tabla de causa–efecto del 1.3-h: la
    // figura, su leyenda y la entrada quedaron en una página y la
    // tabla completa, que sí podía partirse, en la siguiente). En
    // tablas el encabezado se repite al continuar, así que una
    // última página con una fila es aceptable; el corte sin fila
    // solitaria AL PIE (grupo primero natural de una fila) se
    // mantiene intacto abajo.
    let { groups, startsOnNewPage } = this.groupByPages(
      rowH,
      this.y + headerH,
      this.TOP + headerH,
      false,
      false,
    );
    if (startsOnNewPage) this.interiorPage();
    // CORTE SIN FILA SOLITARIA: si el reparto FINAL deja una sola
    // fila al pie de esta página (con su encabezado) — ya sea
    // porque solo una cabía o porque el rescate de la última fila
    // viuda la dejó sola — y la tabla completa cabe en una página,
    // se comparan los dos cortes: partir ahí deja esa fila sola al
    // pie y el resto tras el salto; mover la tabla entera a la
    // página siguiente deja un hueco al pie de esta, pero la tabla
    // se lee de un tirón. Si la tabla ocupa a lo sumo ~55 % de una
    // página, el hueco es razonable y la tabla se mueve completa;
    // si es más alta, partir desperdicia menos y se parte como
    // siempre (filas completas y encabezado repetido al continuar).
    const totalTableH = headerH + rowH.reduce((a, b) => a + b, 0);
    if (
      groups.length >= 2 &&
      (groups[0]?.length ?? 0) === 1 &&
      totalTableH <= this.BOTTOM - this.TOP &&
      totalTableH <= (this.BOTTOM - this.TOP) * 0.55
    ) {
      this.interiorPage();
      groups = [rows.map((_, ri) => ri)];
      startsOnNewPage = false;
    }
    groups.forEach((group, gi) => {
      if (gi > 0) this.interiorPage();
      drawHeader();
      for (const ri of group) {
        const cellLines = rowCells[ri] ?? [];
        const rh = rowH[ri] ?? 0;
        if (this.y + rh > this.BOTTOM) {
          // Red de seguridad (una fila más alta que la página o un
          // desajuste de medición): la fila pasa completa a la
          // página siguiente y el encabezado se repite.
          this.interiorPage();
          drawHeader();
        }
        const top = this.y;
        if (ri % 2 === 1) {
          pdf.setFillColor(this.ZEBRA[0], this.ZEBRA[1], this.ZEBRA[2]);
          pdf.rect(this.ML, top, this.W, rh, "F");
        }
        cellLines.forEach((cell, ci) => {
          let baseline = top + padY + (cell.isCode ? this.pf.sizes.codeCell : bodySize);
          if (cell.isCode) {
            for (const lineText of cell.mono) {
              this.setFont("Cousine", "bold", this.pf.sizes.codeCell, this.NAVY);
              pdf.text(lineText, (colX[ci] ?? this.ML) + padX, baseline);
              baseline += bodyLeading;
            }
          } else {
            for (const line of cell.lines) {
              this.drawSegLine(line, bodySize, (colX[ci] ?? this.ML) + padX, baseline, this.INK);
              baseline += bodyLeading;
            }
          }
        });
        pdf.setDrawColor(this.LINE[0], this.LINE[1], this.LINE[2]);
        pdf.setLineWidth(0.55);
        pdf.line(this.ML, top + rh, this.RIGHT, top + rh);
        this.y = top + rh;
      }
    });
    // Separación de cierre de tabla: la del perfil (colapsa con la
    // apertura del bloque siguiente vía gapBefore).
    this.pendingAfter = this.sp.tableAfter;
  }

  images(images: PdfImage[]) {
    if (images.length > 0) this.gapBefore(0);
    let drew = false;
    for (const img of images) {
      const maxH = 320;
      let w = Math.min(this.W, img.width);
      let h = (img.height / img.width) * w;
      if (h > maxH) {
        h = maxH;
        w = (img.width / img.height) * h;
      }
      this.ensureSpace(h + 22);
      const top = this.y + 2;
      try {
        this.pdf.addImage(img.dataUrl, img.format, this.ML, top, w, h);
      } catch {
        continue;
      }
      drew = true;
      this.setFont("Cousine", "normal", 8.5, this.MUTED);
      this.pdf.text(img.name || "Imagen adjunta", this.ML, top + h + 12);
      this.y = top + h + 20;
    }
    // Imagen + pie: separación análoga a la del párrafo.
    if (drew) this.pendingAfter = this.sp.paragraphAfter;
  }

  emptyLine() {
    this.gapBefore(0);
    this.ensureSpace(20);
    this.setFont("Inter", "italic", this.pf.sizes.quote, this.MUTED);
    this.pdf.text("Sin contenido registrado.", this.ML, this.y + this.pf.sizes.quote);
    this.y += 22;
    this.pendingAfter = this.sp.paragraphAfter;
  }

  /** Avanza el cursor vertical (espacio en blanco entre bloques),
      con el mismo colapso de separaciones del motor: si el bloque
      anterior dejó una separación pendiente, se aplica la mayor.
      A diferencia de gapBefore, esta separación NUNCA pagina: si no
      cabe antes del margen inferior, el cursor satura en BOTTOM y la
      separación se pierde, porque quien la pide no sabe si habrá un
      bloque después que justifique una página nueva (el cierre de un
      inciso al final de un producto, p. ej., dejaba una página
      interior vacía cuando la separación no cabía). */
  space(n: number) {
    const g = Math.max(this.pendingAfter, n);
    this.pendingAfter = 0;
    if (g > 0) this.y = Math.min(this.y + g, this.BOTTOM);
  }

  setHeaderRef(ref: string) {
    this.headerRef = ref;
  }

  setFooterProject(project: string) {
    this.footerProject = project;
  }

  startInterior() {
    this.interiorPage();
  }

  nextCoverPage() {
    this.pdf.addPage();
    this.pageCount += 1;
    this.y = this.TOP;
  }

  output(): ArrayBuffer {
    return this.pdf.output("arraybuffer");
  }
}

/* ————————————————— Construcción del documento ————————————————— */

function renderProduct(doc: Doc, p: PdfProductData, opts: PdfBuildOptions, withCover: boolean) {
  if (withCover) {
    // Portada del producto: el titular principal es el NOMBRE DEL
    // PROYECTO; el kicker identifica el elemento y el título del
    // producto va como línea de descripción. El cliente/organización
    // no aparece, ni «Expediente para revisión», ni fecha alguna.
    doc.cover({
      kicker: p.elementName,
      title: opts.projectName,
      description: p.title,
      code: `${opts.standardCode} / ${p.id}`,
    });
  }
  doc.setHeaderRef(`${p.elementName} · ${opts.standardCode} / ${p.id}`);
  doc.startInterior();

  let seq = 0;
  const nextNum = () => String(++seq).padStart(2, "0");

  // Contenido general del producto (lo que el usuario escribió a nivel producto).
  if (p.productText.trim() !== "" || p.productImages.length > 0) {
    const generalBlocks =
      p.productText.trim() !== "" ? parseMarkdown(p.productText) : [];
    doc.reserveOpening({
      eyebrow: false,
      title: "Contenido general del producto",
      afterHeading: 0,
      blocks: generalBlocks,
      images: p.productImages,
    });
    doc.sectionHeading(p.id, "Contenido general del producto");
    const placedGeneral =
      generalBlocks.length > 0
        ? doc.blocks(generalBlocks, p.productImages)
        : new Set<string>();
    // El anexo solo imprime las imágenes NO colocadas por marca:
    // cada imagen marcada aparece una sola vez, en su punto.
    doc.images(p.productImages.filter((im) => !placedGeneral.has(im.name)));
    doc.space(6);
  }

  for (const ch of p.chars) {
    // CARACTERÍSTICA DE FORMA — NO SE IMPRIME: es una propiedad del
    // documento (presentación en formato digital o físico, clara y
    // sin errores ortográficos), no contenido dentro de él; el
    // propio documento la acredita al existir. Se excluye aquí, en
    // el motor compartido, para que ninguna exportación (por
    // producto o por proyecto, EC1835 y EC1836) la imprima: ni su
    // rótulo, ni su título, ni su cuerpo, y sin consumir numeración
    // de sección. Respaldo defensivo: si un armado antiguo no marcó
    // el flag, se reconocen el título de presentación del EC1835 y
    // el texto autorreferente con el que se cargaron esas celdas.
    if (ch.isForm) continue;
    if (/^Presentación en formato/i.test(ch.title.trim())) continue;
    if (/^Característica de forma\s*:/i.test(ch.text.trim())) continue;
    const chBlocks = ch.text.trim() !== "" ? parseMarkdown(ch.text) : [];
    // REGLA DE PAGINACIÓN: el rótulo del inciso, su título y el
    // inicio de su contenido forman un bloque inseparable — se
    // reservan juntos contra el espacio real de la página y, si no
    // caben, pasan completos a la siguiente (motor: reserveOpening).
    doc.reserveOpening({
      eyebrow: true,
      title: ch.title,
      afterHeading: 8,
      blocks: chBlocks,
      images: ch.images,
    });
    doc.eyebrow(`${ch.code}${ch.isKey ? " · Característica clave" : ""}`);
    doc.sectionHeading(nextNum(), ch.title);
    // Sin bloques de Estado ni Notas: son metadatos de trabajo de la
    // herramienta, no parte del documento-producto. Solo el título
    // de la característica y el texto del usuario.
    doc.space(8);
    let placed = new Set<string>();
    if (chBlocks.length > 0) {
      placed = doc.blocks(chBlocks, ch.images);
    } else if (ch.images.length === 0) {
      doc.emptyLine();
    }
    // Anexo de adjuntos: solo los que ninguna marca colocó ya en
    // el texto — una imagen con [[figura:…]] aparece una sola vez.
    doc.images(ch.images.filter((im) => !placed.has(im.name)));
    doc.space(10);
  }
}

/**
 * Construye el PDF (bytes) por producto o por proyecto completo,
 * solo con el contenido del usuario y con el PERFIL DE ESTILO del
 * proyecto (opts.profile; si se omite, el perfil integrado
 * «Neutro profesional»). El motor es el mismo para
 * todos los perfiles: lo único que cambia entre uno y otro son los
 * valores de presentación que el perfil declara.
 */
export function buildPdf(opts: PdfBuildOptions): ArrayBuffer {
  const doc = new Doc(opts.profile ?? NEUTRO_CONFIG);
  // El pie de las páginas interiores lo pone el PERFIL (su texto
  // con {proyecto} sustituido por el nombre del proyecto, nunca el
  // cliente/organización) + la paginación real.
  doc.setFooterProject(opts.projectName);
  if (opts.kind === "proyecto") {
    doc.cover({
      kicker: opts.standardCode,
      title: opts.projectName,
      code: opts.standardCode,
    });
    for (const p of opts.products) {
      doc.nextCoverPage();
      renderProduct(doc, p, opts, true);
    }
    // Sin sección de desempeños: el PDF de proyecto queda SOLO con
    // los productos. Los desempeños los observa y registra el
    // evaluador en su propio expediente; el candidato no los entrega.
  } else {
    const first = opts.products[0];
    if (first) renderProduct(doc, first, opts, true);
  }
  return doc.output();
}

/** Carga una imagen adjunta (URL de blob) como data URL lista para el PDF. */
export async function loadPdfImage(url: string, name: string): Promise<PdfImage | null> {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const blob = await res.blob();
    const bitmap = await createImageBitmap(blob);
    const width = bitmap.width;
    const height = bitmap.height;
    // El tipo declarado puede no coincidir con los bytes reales
    // (p. ej. un WebP subido con nombre y tipo «.jpg»): jsPDF incrusta
    // los bytes tal cual con el filtro del formato declarado, así que
    // solo se confía en la ruta directa cuando la FIRMA del archivo
    // coincide con el tipo; en cualquier otro caso se convierte a
    // PNG con canvas, como ya se hacía con GIF/WebP declarados.
    const head = new Uint8Array(await blob.slice(0, 12).arrayBuffer());
    const isJpeg = head[0] === 0xff && head[1] === 0xd8;
    const isPng =
      head[0] === 0x89 && head[1] === 0x50 && head[2] === 0x4e && head[3] === 0x47;
    const directFormat =
      blob.type === "image/png" && isPng
        ? ("PNG" as const)
        : blob.type === "image/jpeg" && isJpeg
          ? ("JPEG" as const)
          : null;
    if (directFormat) {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error("read"));
        reader.readAsDataURL(blob);
      });
      return {
        dataUrl,
        format: directFormat,
        width,
        height,
        name,
      };
    }
    // GIF/WebP o firma que no coincide con el tipo: a PNG con canvas.
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    ctx.drawImage(bitmap, 0, 0);
    return { dataUrl: canvas.toDataURL("image/png"), format: "PNG", width, height, name };
  } catch {
    return null;
  }
}
