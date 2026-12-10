// Catálogo EC1836 — estructura del estándar (orden, letras y marcas de
// característica clave) según la re-extracción fiel del «Visor de
// productos EC1836» de Nombre reservado
// (workspace/ec1836-visor-plantilla/extraccion-ejemplo-fiel.md).
// Los TÍTULOS de los productos y los textos de las características están
// conciliados con el estándar oficial EC1836 (CONOCER), que es la
// autoridad normativa; el visor del ejemplo de referencia es referencia auxiliar de
// estructura, no de títulos (corrección R3, 2026-12-08).
//
// - `chars`: las características del estándar, en orden, con su letra, su
//   título según el estándar oficial y si es característica clave.
// - El contenido de referencia del ejemplo de referencia POR CARACTERÍSTICA (párrafos,
//   listas, tablas completas, figuras) vive en `example-ref.ts` (EXAMPLE_REF):
//   cada renglón muestra la sección real del documento del ejemplo de referencia.
// - `docFile` / `docMeta`: el encabezado del documento del ejemplo de referencia de ese
//   producto (archivo, fechas, consultor), tal como viene en la extracción.
// - `startHint`: punto de partida del usuario según la plantilla original
//   (su caso: el proyecto A en la organización inicial). Es una pista visible, NO contenido
//   suyo guardado: sus textos editables parten vacíos.
//
// Conteos fieles del visor: 16 productos, 83 características, 10 clave,
// más el desempeño D3.1 (que el visor cuenta aparte de las 83).

import { CHAR_REQUIREMENTS, type CharRequirement } from "./requirements";
import { CHAR_REQUIREMENTS_1830 } from "./requirements1830";
import { CHAR_REQUIREMENTS_1835 } from "./requirements1835";
import { CHAR_REQUIREMENTS_1848 } from "./requirements1848";
import {
GLOSSARIES_1830,
GUIDE_ITEMS_1830,
PERFORMANCES_1830,
PRODUCTS_1830,
TOTAL_POINTS_1830,
} from "./ec1830";
import {
GLOSSARIES_1835,
GUIDE_ITEMS_1835,
PERFORMANCES_1835,
PRODUCTS_1835,
TOTAL_POINTS_1835,
} from "./ec1835";
import {
GLOSSARIES_1848,
GUIDE_ITEMS_1848,
PERFORMANCES_1848,
PRODUCTS_1848,
TOTAL_POINTS_1848,
} from "./ec1848";

export interface CharDef {
  letter: string;
  text: string;
  isKey?: boolean; // característica clave del estándar
  /** Característica DE FORMA: su criterio oficial no pide un
      contenido que redactar, sino la forma en que el documento del
      producto debe estar creado (medio/formato de presentación,
      datos de identificación del documento, firma/VoBo). No lleva
      editor: se presenta en una sola columna, solo para leerse, y
      conserva su selector de estado porque su cumplimiento se
      verifica contra el documento del producto ya hecho. Marcada
      producto por producto contra el criterio oficial (ver
      DATA-PLAN), no asumida por posición. */
  isForm?: boolean;
}

export interface ProductDef {
  id: string; // "1.1", "2.4", "D3.1"…
  elementNumber: 1 | 2 | 3 | 4;
  element: string;
  title: string;
  isPerformance?: boolean; // D3.1: desempeño sin características
  chars: CharDef[];
  docFile: string | null; // nombre del .docx del ejemplo de referencia (null en D3.1)
  docMeta: [string, string][]; // datos del documento, en orden
  startHint: string;
}

// 83 características + el desempeño D3.1 = 84 puntos verificables.
export const TOTAL_POINTS = 84;
export const TOTAL_CHARS = 83;

// Id del proyecto con el que nació el visor (el caso el proyecto A en la organización inicial);
// solo para él aplica el «punto de partida» por producto de la plantilla.
export const DEFAULT_PROJECT_ID = "proyecto-inicial";

export function charKey(productId: string, letter: string): string {
  return `${productId}-${letter}`;
}

export const PERFORMANCE_KEY = "D3.1";

// Pie que trae cada documento del ejemplo de referencia, según la extracción.
export const DOC_FOOT =
  "";


export const PRODUCTS: ProductDef[] = [
  // ——— Elemento 1: Diagnosticar ———
  {
    id: "1.1",
    elementNumber: 1,
    element: "Elemento 1 · Diagnosticar",
    title: "El diagnóstico de oportunidades de modernización digital de la MiPyME documentado",
    chars: [
      { letter: "a", text: "Perfil: tamaño, giro, colaboradores, ubicación y contacto" },
      { letter: "b", text: "Resumen de la sesión: día, hora, lugar, asistentes y acuerdos" },
      { letter: "c", text: "Necesidades que corresponden con lo que dijo la organización", isKey: true },
      { letter: "d", text: "Infraestructura: hardware, software y conectividad" },
      { letter: "e", text: "Experiencias previas con soluciones digitales" },
    ],
    docFile: null,
    docMeta: [],
    startHint:
      "",
  },
  {
    id: "1.2",
    elementNumber: 1,
    element: "Elemento 1 · Diagnosticar",
    title: "El diagnóstico de madurez digital y disposición al cambio de la MiPyME elaborado",
    chars: [
      { letter: "a", text: "El estado digital/tecnológico actual de la MiPyME" },
      { letter: "b", text: "El estado de los activos de información y su grado de estructuración" },
      { letter: "c", text: "Disposición al cambio del personal de la organización" },
      { letter: "d", text: "Brechas de madurez digital detectadas" },
      { letter: "e", text: "Información disponible para la modernización" },
      { letter: "f", text: "La identificación del diagnóstico: fecha, MiPyME, destinatario y consultor" },
    ],
    docFile: null,
    docMeta: [],
    startHint: "",
  },
  {
    id: "1.3",
    elementNumber: 1,
    element: "Elemento 1 · Diagnosticar",
    title: "El documento de propuesta de modernización digital para la MiPyME elaborado",
    chars: [
      { letter: "a", text: "Las soluciones tecnológicas propuestas están ordenadas por prioridad", isKey: true },
      { letter: "b", text: "Los requerimientos funcionales y no funcionales definidos" },
      { letter: "c", text: "Las tecnologías, APIs y servicios de IA seleccionados con su justificación técnica" },
      { letter: "d", text: "El diagrama de arquitectura del sistema propuesto con sus componentes", isKey: true },
      { letter: "e", text: "El modelo de datos propuesto" },
      { letter: "f", text: "Las políticas de seguridad de la información propuestas" },
      { letter: "g", text: "Los costos y tiempos de implementación estimados" },
    ],
    docFile: null,
    docMeta: [],
    startHint: "",
  },
  {
    id: "1.4",
    elementNumber: 1,
    element: "Elemento 1 · Diagnosticar",
    title: "La propuesta de modernización digital para la MiPyME autorizada",
    chars: [
      { letter: "a", text: "Las modificaciones solicitadas están incorporadas en la propuesta" },
      { letter: "b", text: "La propuesta está firmada por el responsable de la MiPyME" },
    ],
    docFile: null,
    docMeta: [],
    startHint:
      "",
  },
  // ——— Elemento 2: Construir ———
  {
    id: "2.1",
    elementNumber: 2,
    element: "Elemento 2 · Construir",
    title: "El entorno de desarrollo de la solución tecnológica de modernización digital configurado",
    chars: [
      { letter: "a", text: "El repositorio de código creado y estructurado" },
      { letter: "b", text: "El archivo de dependencias con las versiones especificadas" },
      { letter: "c", text: "Las instrucciones de instalación, configuración y ejecución en el README" },
      { letter: "d", text: "La configuración del entorno documentada" },
      { letter: "e", text: "El stack tecnológico correspondiente con la arquitectura autorizada" },
      { letter: "f", text: "El historial de cambios del repositorio" },
    ],
    docFile: null,
    docMeta: [],
    startHint:
      "",
  },
  {
    id: "2.2",
    elementNumber: 2,
    element: "Elemento 2 · Construir",
    title: "La solución tecnológica de modernización digital con IA desarrollada",
    chars: [
      { letter: "a", text: "La solución tecnológica con IA desarrollada", isKey: true },
      { letter: "b", text: "El manejo de errores implementado" },
      { letter: "c", text: "La interfaz de usuario construida", isKey: true },
      { letter: "d", text: "El respaldo y la recuperación implementados" },
      { letter: "e", text: "La seguridad de la información implementada", isKey: true },
      { letter: "f", text: "La protección de datos personales en el desarrollo de la solución" },
      { letter: "g", text: "La documentación, la nomenclatura consistente y la separación de responsabilidades" },
    ],
    docFile: null,
    docMeta: [],
    startHint:
      "",
  },
  {
    id: "2.3",
    elementNumber: 2,
    element: "Elemento 2 · Construir",
    title: "El reporte de pruebas técnicas de la solución tecnológica de modernización digital elaborado",
    chars: [
      { letter: "a", text: "Los casos de prueba diseñados" },
      { letter: "b", text: "Las pruebas ejecutadas y sus resultados" },
      { letter: "c", text: "Las vulnerabilidades detectadas y corregidas" },
      { letter: "d", text: "La verificación del funcionamiento de las integraciones con los modelos/servicios de IA" },
      { letter: "e", text: "El plan de contingencia ante la interrupción/saturación del servicio" },
      { letter: "f", text: "La validación de la calidad y relevancia de las respuestas generadas por los componentes de IA" },
      { letter: "g", text: "El informe de pruebas elaborado" },
    ],
    docFile: null,
    docMeta: [],
    startHint:
      "",
  },
  {
    id: "2.4",
    elementNumber: 2,
    element: "Elemento 2 · Construir",
    title: "La documentación técnica de la solución tecnológica de modernización digital elaborada",
    chars: [
      { letter: "a", text: "Arquitectura implementada con diagrama actualizado" },
      { letter: "b", text: "Endpoints: parámetros, respuestas y códigos de error" },
      { letter: "c", text: "Mantenimiento, actualización y modificación" },
      { letter: "d", text: "Decisiones técnicas con su justificación" },
      { letter: "e", text: "Configuración de IA: modelos, prompts y parámetros" },
      { letter: "f", text: "Dependencias: versión, licencia y actualización" },
    ],
    docFile: null,
    docMeta: [],
    startHint:
      "",
  },
  // ——— Elemento 3: Implementar ———
  {
    id: "3.1",
    elementNumber: 3,
    element: "Elemento 3 · Implementar",
    title: "La solución tecnológica de modernización digital desplegada en el entorno productivo de la MiPyME",
    chars: [
      { letter: "a", text: "La solución tecnológica desplegada en el entorno productivo", isKey: true },
      { letter: "b", text: "Los modelos/servicios de IA conectados y respondiendo en el entorno productivo" },
      { letter: "c", text: "La base de datos final de producción con los respaldos automatizados configurados" },
      { letter: "d", text: "El procedimiento para monitorear el consumo de tokens/créditos de las APIs de IA" },
      { letter: "e", text: "Las medidas de seguridad implementadas en el entorno productivo" },
    ],
    docFile: null,
    docMeta: [],
    startHint:
      "",
  },
  {
    id: "3.2",
    elementNumber: 3,
    element: "Elemento 3 · Implementar",
    title: "La documentación técnica de implementación elaborada",
    chars: [
      { letter: "a", text: "El diagrama de infraestructura del entorno de producción con sus componentes y conexiones" },
      { letter: "b", text: "La asignación de roles con permisos y el registro de credenciales y accesos" },
      { letter: "c", text: "La configuración del dominio, el certificado de seguridad y las redirecciones" },
      { letter: "d", text: "Los pasos ejecutados durante el despliegue con los resultados y sus evidencias" },
      { letter: "e", text: "El procedimiento de respaldo y restauración de la base de datos" },
    ],
    docFile: null,
    docMeta: [],
    startHint: "",
  },
  {
    id: "D3.1",
    elementNumber: 3,
    element: "Elemento 3 · Implementar",
    title: "Desempeño — Capacitar al equipo en el uso de la solución tecnológica",
    isPerformance: true,
    chars: [],
    docFile: null,
    docMeta: [],
    startHint: "",
  },
  {
    id: "3.3",
    elementNumber: 3,
    element: "Elemento 3 · Implementar",
    title: "El reporte de capacitación/transferencia de conocimiento al personal de la MiPyME elaborado",
    chars: [
      { letter: "a", text: "Los temas cubiertos correspondientes con las funcionalidades de la solución" },
      { letter: "b", text: "Los manuales de usuario y de mantenimiento con capturas de pantalla y procedimientos paso a paso" },
      { letter: "c", text: "Los procedimientos de resolución de problemas frecuentes de ejecución autónoma" },
      { letter: "d", text: "La información de la sesión de capacitación: asistentes, fecha, duración y materiales entregados" },
    ],
    docFile: null,
    docMeta: [],
    startHint: "",
  },
  {
    id: "3.4",
    elementNumber: 3,
    element: "Elemento 3 · Implementar",
    title: "El acta final de la solución tecnológica de modernización digital elaborada",
    chars: [
      { letter: "a", text: "La descripción de los entregables transferidos con su estatus de funcionamiento", isKey: true },
      { letter: "b", text: "El acuse de entrega de credenciales de acceso y de la documentación" },
      { letter: "c", text: "Los compromisos de seguimiento acordados" },
      { letter: "d", text: "La firma de conformidad del responsable de la MiPyME y del consultor" },
    ],
    docFile: null,
    docMeta: [],
    startHint: "",
  },
  // ——— Elemento 4: Optimizar ———
  {
    id: "4.1",
    elementNumber: 4,
    element: "Elemento 4 · Optimizar",
    title: "El reporte de rendimiento técnico de la solución tecnológica de modernización digital elaborado",
    chars: [
      { letter: "a", text: "Las métricas de rendimiento recolectadas: disponibilidad, latencia, tasa de error y consumo de recursos" },
      { letter: "b", text: "La comparación de los indicadores técnicos contra los umbrales definidos en la propuesta" },
      { letter: "c", text: "La calidad de las respuestas medida" },
      { letter: "d", text: "La información de control del reporte: periodo de medición, herramientas y responsable" },
    ],
    docFile: null,
    docMeta: [],
    startHint: "",
  },
  {
    id: "4.2",
    elementNumber: 4,
    element: "Elemento 4 · Optimizar",
    title: "El reporte de retroalimentación de usuarios de la MiPyME elaborado",
    chars: [
      { letter: "a", text: "Los resultados de los instrumentos de medición de satisfacción aplicados" },
      { letter: "b", text: "Las áreas de mejora identificadas y priorizadas según su impacto en la operación" },
      { letter: "c", text: "Las recomendaciones de ajuste priorizadas por impacto" },
      { letter: "d", text: "Los datos de la aplicación: cantidad de usuarios participantes, fecha e instrumentos utilizados" },
    ],
    docFile: null,
    docMeta: [],
    startHint: "",
  },
  {
    id: "4.3",
    elementNumber: 4,
    element: "Elemento 4 · Optimizar",
    title: "El plan de optimización de la solución tecnológica de modernización digital elaborado",
    chars: [
      { letter: "a", text: "Las acciones de optimización priorizadas", isKey: true },
      { letter: "b", text: "La configuración de IA optimizada" },
      { letter: "c", text: "Las lecciones aprendidas documentadas" },
      { letter: "d", text: "Las mejoras adicionales propuestas" },
      { letter: "e", text: "La estrategia de actualización documentada" },
    ],
    docFile: null,
    docMeta: [],
    startHint:
      "",
  },
  {
    id: "4.4",
    elementNumber: 4,
    element: "Elemento 4 · Optimizar",
    title: "El reporte final de cierre del proyecto de modernización digital elaborado",
    chars: [
      { letter: "a", text: "El resumen ejecutivo del proyecto: objetivos, alcance logrado y resultados obtenidos", isKey: true },
      { letter: "b", text: "La descripción de los entregables transferidos con su estatus de funcionamiento" },
      { letter: "c", text: "El acuse de entrega de la actualización de credenciales de acceso y de la documentación" },
      { letter: "d", text: "Los compromisos de mantenimiento y niveles de servicio acordados y actualizados" },
      { letter: "e", text: "Las recomendaciones para la MiPyME" },
      { letter: "f", text: "La firma de conformidad del responsable de la MiPyME sobre el cierre del proyecto" },
    ],
    docFile: null,
    docMeta: [],
    startHint: "",
  },
];


// ——— Elementos oficiales del EC1836 ———
// Agrupación principal del estándar: cada producto pertenece a uno
// de estos 4 elementos, que es la navegación del visor.
export interface ElementDef {
  number: 1 | 2 | 3 | 4;
  label: string; // "Elemento 1 · Diagnosticar"
  name: string; // "Diagnosticar"
}

export const ELEMENTS: ElementDef[] = [
  { number: 1, label: "Elemento 1 · Diagnosticar", name: "Diagnosticar" },
  { number: 2, label: "Elemento 2 · Construir", name: "Construir" },
  { number: 3, label: "Elemento 3 · Implementar", name: "Implementar" },
  { number: 4, label: "Elemento 4 · Optimizar", name: "Optimizar" },
];

export function getElementDef(
  num: 1 | 2 | 3 | 4,
  elements: ElementDef[] = ELEMENTS,
): ElementDef {
  const found = elements.find((e) => e.number === num);
  if (found) return found;
  return { number: num, label: `Elemento ${num}`, name: `Elemento ${num}` };
}

export function elementOfProduct(p: ProductDef): 1 | 2 | 3 | 4 {
  return p.elementNumber;
}

// ——— Conocimientos y AHV por elemento ———
//
// Los otros integrantes oficiales de cada elemento del EC1836, extraídos
// del PDF del estándar oficial del CONOCER (fuente versionada:
// workspace/ec1836-visor-plantilla/estandar/conocimientos-ahv-por-
// elemento.md). En el estándar van POR ELEMENTO, no por producto:
// Elemento 1: 4 conocimientos + Orden; Elemento 2: 6 + Responsabilidad;
// Elemento 3: 2 + Tolerancia; Elemento 4: sin sección de conocimientos
// + Iniciativa. Total: 12 conocimientos y 4 AHV.
//
// En el visor son una GUÍA DE TRABAJO: cada renglón lleva su estado y
// sus notas por proyecto, igual que las características, pero su avance
// se cuenta APARTE y NO se suma a los 84 puntos oficiales.

export interface GuideItemDef {
  key: string; // "C1-1" (conocimiento) o "AHV1" (actitud/hábito/valor)
  kind: "conocimiento" | "ahv";
  /** Texto oficial del conocimiento, o el nombre de la AHV. */
  title: string;
  /** Solo conocimientos: su nivel en el estándar. */
  level?: "Conocimiento" | "Comprensión" | "Aplicación";
  /** Temas que abarca el conocimiento, o la definición oficial de la
      AHV («La manera en que…»). */
  detail: string;
  /** Explicación práctica redactada para este Space a partir del
      estándar (redacción propia; no es texto del curso ni del PDF). */
  explain: string;
  /** Productos del mismo elemento donde este criterio se evidencia,
      derivados de la estructura del estándar (p. ej. la AHV Orden se
      observa en la propuesta 1.3, cuyo criterio 1.3-a pide orden por
      prioridad). */
  observedIn: string[];
}

export const GUIDE_ITEMS: Record<1 | 2 | 3 | 4, GuideItemDef[]> = {
  1: [
    {
      key: "C1-1",
      kind: "conocimiento",
      title: "Contenido indispensable de un Contrato de Prestación de Servicios de Consultoría Tecnológica",
      level: "Conocimiento",
      detail: "",
      explain:
        "Es el acuerdo que ordena la relación de consultoría antes de tocar cualquier sistema: delimita qué se va a hacer y qué queda fuera, en qué plazos, con qué entregables y bajo qué condiciones económicas y de confidencialidad. Conocer su contenido indispensable permite revisar, antes de firmar, que ninguna pieza esencial falte — y que el trabajo de los cuatro elementos descanse sobre un compromiso claro entre la MiPyME y quien la asesora.",
      observedIn: ["1.1", "1.4"],
    },
    {
      key: "C1-2",
      kind: "conocimiento",
      title: "Protección de datos personales en soluciones de IA para MiPyME",
      level: "Comprensión",
      detail:
        "Clasificación de datos en el contexto de IA · Transferencia de datos a terceros mediante herramientas/plataformas de IA generativa · Compatibilidad del aviso de privacidad de la MiPyME con soluciones de IA propuestas · Obligaciones legales de la MiPyME derivadas del uso de herramientas/plataformas de IA generativa conforme a la LFPDPPP · Controles de acceso y autenticación en herramientas/plataformas de IA",
      explain:
        "Comprenderlo es saber qué pasa con la información de la MiPyME y de sus clientes cuando entra a una herramienta de IA: qué datos son personales y cuáles sensibles, cuándo subirlos a una plataforma equivale a transferirlos a un tercero, y qué obligaciones marca la LFPDPPP para el negocio que los recaba. En la práctica se traduce en decisiones concretas: revisar el aviso de privacidad antes de proponer, compartir solo los datos necesarios y definir quién accede a cada herramienta y con qué permisos.",
      observedIn: ["1.3"],
    },
    {
      key: "C1-3",
      kind: "conocimiento",
      title: "Importancia del consentimiento informado para el uso de la información de las MiPyMEs",
      level: "Comprensión",
      detail: "",
      explain:
        "Es la base que legitima todo el diagnóstico: la organización entrega su información — procesos, cifras, datos de su gente — porque entiende para qué se va a usar, quién la verá y qué límites tiene ese uso. Comprenderlo es saber explicar ese alcance con claridad antes de pedir acceso a nada, y dejar constancia de la autorización para que el trabajo posterior tenga respaldo.",
      observedIn: ["1.1"],
    },
    {
      key: "C1-4",
      kind: "conocimiento",
      title: "Principios del Sistema de Gestión de IA de acuerdo con la ISO/IEC 42001, aplicados a las MiPyMEs",
      level: "Conocimiento",
      detail: "Gobernanza · Transparencia · Gestión de riesgos específicos de IA · Mejora continua de los sistemas implementados",
      explain:
        "La ISO/IEC 42001 plantea que un sistema de IA no se gobierna solo: alguien decide y responde por él, su funcionamiento se puede explicar, sus riesgos propios se identifican y se vigilan, y su desempeño se revisa para mejorarlo. A escala de una MiPyME, conocer estos principios es poder ordenarlos en prácticas proporcionadas: responsables claros, decisiones documentadas y revisiones periódicas, sin burocracia de corporativo.",
      observedIn: ["1.3"],
    },
    {
      key: "AHV1",
      kind: "ahv",
      title: "Orden",
      detail:
        "La manera en que estructura y presenta la información de la propuesta de modernización digital para la MiPyME de manera lógica y coherente conforme sus componentes.",
      explain:
        "En la práctica se reconoce en documentos que se pueden seguir sin esfuerzo: la propuesta responde punto por punto a lo que el diagnóstico encontró, en el orden en que la organización fijó sus prioridades, y cada componente aparece donde el lector lo espera. Un expediente ordenado es también el que un tercero — el evaluador, otro consultor — puede reconstruir sin pedir explicaciones.",
      observedIn: ["1.3"],
    },
  ],
  2: [
    {
      key: "C2-1",
      kind: "conocimiento",
      title: "Contenido indispensable de un reporte de pruebas técnicas de software",
      level: "Conocimiento",
      detail: "",
      explain:
        "Un reporte de pruebas no es una lista de palomitas: es el documento que permite a otro reproducir qué se probó, con qué datos, en qué entorno y con qué resultado. Conocer su contenido indispensable es saber qué secciones lo hacen auditable — casos, resultados, defectos, correcciones y criterios de aceptación — para que la calidad de la solución no dependa de la memoria de quien probó.",
      observedIn: ["2.3"],
    },
    {
      key: "C2-2",
      kind: "conocimiento",
      title: "Documentación técnica de código",
      level: "Conocimiento",
      detail: "",
      explain:
        "Es lo que permite que el código lo mantenga alguien que no lo escribió: cómo está organizado, qué hace cada pieza, cómo se instala, se configura y se actualiza. Conocer qué debe documentarse — y mantenerlo al día con cada cambio — es lo que separa una solución entregable de una que queda rehén de su autor.",
      observedIn: ["2.2", "2.4"],
    },
    {
      key: "C2-3",
      kind: "conocimiento",
      title: "Principios de seguridad de la información en el desarrollo de aplicaciones con IA",
      level: "Comprensión",
      detail:
        "Privacidad por diseño en productos de IA · Integración de principios de protección de datos desde la etapa de diseño · Minimización de datos en flujos de procesamiento · Documentación de transferencias a terceros",
      explain:
        "Comprenderlo es diseñar la protección desde el inicio y no pegarla al final: pensar qué datos personales toca cada flujo, quedarse solo con los necesarios, y documentar qué sale hacia servicios de terceros y con qué controles. En una solución con IA esto incluye los prompts, los modelos y las plataformas externas, porque cada uno es una puerta por donde la información puede salir.",
      observedIn: ["2.2"],
    },
    {
      key: "C2-4",
      kind: "conocimiento",
      title: "Metodologías para el desarrollo de soluciones tecnológicas de IA, locales y servicios administrados en la Nube",
      level: "Conocimiento",
      detail: "",
      explain:
        "No hay una sola manera válida de construir: una solución puede vivir en equipos locales de la MiPyME o en servicios administrados en la nube, y cada ruta pide su propio método de trabajo, sus costos y sus cuidados. Conocer las metodologías aplicables a cada escenario permite elegir con criterio — y justificar la elección — según el tamaño, el presupuesto y la capacidad técnica de la organización.",
      observedIn: ["2.1", "2.2"],
    },
    {
      key: "C2-5",
      kind: "conocimiento",
      title: "Principios de IA ética y mitigación de sesgos",
      level: "Conocimiento",
      detail: "",
      explain:
        "Un modelo aprende de datos, y los datos traen los sesgos de quien los produjo: si no se revisan, la solución puede tratar distinto a distintos clientes sin que nadie lo note. Conocer los principios de IA ética es saber dónde mirar — datos de entrenamiento, respuestas del modelo, decisiones automatizadas — y qué hacer cuando aparece un trato injusto o una respuesta dañina.",
      observedIn: ["2.2"],
    },
    {
      key: "C2-6",
      kind: "conocimiento",
      title: "Pruebas de respaldo y de recuperación de la solución tecnológica",
      level: "Conocimiento",
      detail:
        "Definición · Cuáles son los tipos de fallas que deben simularse antes de operar la solución tecnológica · Elementos que debe incluir el registro de resultados de las pruebas",
      explain:
        "Respaldar no es lo mismo que poder recuperar: este conocimiento trata de comprobar, antes de operar, que la solución vuelve a la vida cuando algo falla. Incluye decidir qué fallas se van a simular — caída del servicio, datos corruptos, pérdida de acceso — y registrar cada prueba con su resultado, para que la recuperación sea un procedimiento probado y no una esperanza.",
      observedIn: ["2.2", "2.3"],
    },
    {
      key: "AHV2",
      kind: "ahv",
      title: "Responsabilidad",
      detail:
        "La manera en que la solución tecnológica de modernización digital con IA desarrollada y funcional cumple con los estándares de calidad requeridos: código funcional documentado y alineado a la propuesta autorizada por la MiPyME, cumpliendo con la normatividad de protección de datos personales aplicable.",
      explain:
        "Se reconoce en que lo entregado coincide con lo autorizado: la solución funciona, su código está documentado y cada diferencia respecto a la propuesta aprobada tiene explicación. También en el cuidado de los datos personales durante la construcción: cumplir la normatividad aplicable no es un trámite final, es una condición del trabajo bien hecho.",
      observedIn: ["2.2"],
    },
  ],
  3: [
    {
      key: "C3-1",
      kind: "conocimiento",
      title: "Componentes esenciales del Manual de Usuario de una solución tecnológica de modernización digital",
      level: "Conocimiento",
      detail: "",
      explain:
        "El manual de usuario es el puente entre la solución y las personas que la operarán todos los días, escrito en su lenguaje y con sus tareas reales. Conocer sus componentes esenciales es saber qué necesita alguien para empezar sin ayuda, resolver lo frecuente sin soporte y saber a quién acudir cuando algo se sale del guion.",
      observedIn: ["3.2", "3.3"],
    },
    {
      key: "C3-2",
      kind: "conocimiento",
      title: "Componentes indispensables de un Manual de Mantenimiento de una solución tecnológica de modernización digital",
      level: "Conocimiento",
      detail: "",
      explain:
        "Si el manual de usuario mira a la operación diaria, el de mantenimiento mira al futuro de la solución: cómo se actualiza, cómo se respalda, qué se revisa periódicamente y qué hacer ante cada falla conocida. Conocer sus componentes indispensables es lo que permite que la solución siga viva cuando el consultor ya no está.",
      observedIn: ["3.2"],
    },
    {
      key: "AHV3",
      kind: "ahv",
      title: "Tolerancia",
      detail:
        "La manera en que comprende y atiende las dudas, comentarios y sugerencias de los usuarios de la MiPyME durante su capacitación en el uso y operación de la solución tecnológica de modernización digital, adaptándose a su ritmo de aprendizaje y lenguaje sin mostrar frustración.",
      explain:
        "Se observa en la capacitación misma: explicar dos veces sin impaciencia, cambiar el ejemplo cuando el primero no aterriza, y tratar cada duda como información sobre dónde la solución o el material no están claros. El ritmo lo marca quien aprende, no quien enseña.",
      observedIn: ["D3.1", "3.3"],
    },
  ],
  4: [
    {
      key: "AHV4",
      kind: "ahv",
      title: "Iniciativa",
      detail:
        "La manera en que propone mejoras y optimizaciones pertinentes y adicionales a las solicitadas en el plan de mantenimiento con base en el análisis de los datos de rendimiento realizado y en las tendencias de IA del mercado.",
      explain:
        "Se reconoce cuando el cierre del proyecto no se limita a cumplir lo pedido: con los datos de rendimiento en la mano y lo que el mercado de IA está moviendo, aparecen propuestas que nadie solicitó pero que la evidencia respalda. Esas mejoras adicionales quedan documentadas en el plan de optimización, priorizadas como cualquier otra acción.",
      observedIn: ["4.3"],
    },
  ],
};

/** Total de renglones de la guía (12 conocimientos + 4 AHV = 16). */
export const GUIDE_TOTAL = Object.values(GUIDE_ITEMS).reduce(
  (acc, items) => acc + items.length,
  0,
);

// ——— Fichas de desempeño ———
//
// La ficha de guía de UN desempeño: su enunciado y sus criterios
// oficiales del estándar, una explicación práctica propia, los
// productos donde se observa y el texto de su campo de evidencia.
// Cada desempeño ya es un punto verificable (vive en el tablero
// como entrada con isPerformance), pero NO es un producto ni un
// documento: su vista es una guía de observación (criterios por
// marcar, estado y evidencia breve), sin editor ni PDF propio.

export interface PerformanceInfoDef {
  /** Título corto del desempeño (sin el prefijo «Desempeño —»). */
  shortTitle: string;
  /** Enunciado oficial del desempeño en el estándar. */
  statement: string;
  /** Criterios oficiales del desempeño, en orden. */
  criteria: string[];
  /** Explicación práctica redactada para este Space a partir del
      estándar (redacción propia). */
  explain: string;
  /** Productos del mismo elemento donde el desempeño se observa o
      que alimenta. */
  observedIn: string[];
  /** Texto de relleno heredado del antiguo editor de documento del
      desempeño. La vista actual ya no lo usa (un desempeño no tiene
      editor); se conserva en las fichas por compatibilidad. */
  textPlaceholder: string;
  /** Placeholder de su campo breve de Evidencia. */
  notePlaceholder: string;
}

// ——— El desempeño D3.1 según el estándar ———
//
// El único desempeño del EC1836, con su enunciado y sus cinco
// criterios oficiales tal como los trae el PDF del estándar (fuente
// versionada: workspace/ec1836-visor-plantilla/estandar/estandar.txt,
// sección DESEMPEÑOS del Elemento 3). D3.1 ya es uno de los 84 puntos
// y su vista es la guía de observación de los desempeños, no un
// editor de documento.

export const PERFORMANCE_INFO: PerformanceInfoDef = {
  shortTitle: "Capacitar al equipo en el uso de la solución tecnológica",
  statement:
    "Capacita al equipo de la MiPyME en el uso y operación de la solución tecnológica de modernización digital implementada:",
  criteria: [
    "Presentando las funcionalidades principales de la solución tecnológica y su propósito dentro de los procesos de la MiPyME",
    "Demostrando la operación de la solución tecnológica con casos de uso reales referentes al contexto de la MiPyME",
    "Explicando las instrucciones estandarizadas para interactuar con los componentes de IA de la solución tecnológica",
    "Indicando los procedimientos para reportar errores/solicitar soporte técnico, enfatizando que las fallas deben reportarse al momento de ser detectadas",
    "Mencionando al equipo de la MiPyME acerca de la importancia de validar resultados/procesos críticos a partir de la solución tecnológica de modernización digital implementada",
  ],
  explain:
    "A diferencia de los productos, el desempeño no se entrega: se demuestra en vivo, frente al evaluador, capacitando de verdad al equipo de la MiPyME. Por eso su evidencia no es un documento sino la sesión misma — y el reporte de capacitación (3.3) es donde esa sesión queda registrada. Lo acompaña la AHV Tolerancia de este mismo elemento: la manera de atender las dudas durante la capacitación también se observa.",
  observedIn: ["3.3"],
  textPlaceholder:
    "Tu capacitación: fecha, a quiénes, temas y evidencia que la respalda…",
  notePlaceholder:
    "Notas / evidencia: lista firmada, registro, observaciones del evaluador…",
};

// ——— Glosario oficial de cada elemento ———
//
// Los términos que el estándar define al cierre de cada elemento,
// transcritos del PDF oficial del CONOCER (fuente versionada:
// workspace/ec1836-visor-plantilla/estandar/estandar.txt, secciones
// GLOSARIO de los cuatro elementos). Es material de CONSULTA: no se
// evalúa y no suma a ningún avance. Como los demás criterios de la
// guía, cada término admite la capa personal del usuario (notas de
// estudio y estado) bajo su clave G<n>-<i>, sin contar en el avance
// de la guía ni en los puntos.

export interface GlossaryTermDef {
  key: string; // "G1-1"…
  term: string;
  definition: string;
}

export const GLOSSARIES: Record<1 | 2 | 3 | 4, GlossaryTermDef[]> = {
  1: [
    { key: "G1-1", term: "APIs", definition: "Se refiere a las siglas en inglés de las Interfaces de Programación de Aplicaciones, que en IA son conjuntos de reglas y protocolos que permiten a los desarrolladores conectar sus aplicaciones con modelos de IA pre-entrenados (como modelos de visión o voz) sin necesidad de construir la infraestructura compleja desde cero. Funcionan como intermediarios que facilitan el intercambio de datos y el acceso a funciones avanzadas de aprendizaje automático." },
    { key: "G1-2", term: "Brecha digital/tecnológica", definition: "Se refiere a la diferencia entre el estado tecnológico actual de una organización y el nivel deseado o necesario para alcanzar sus objetivos de modernización digital." },
    { key: "G1-3", term: "Ciberseguridad", definition: "Se refiere al conjunto de prácticas, medidas y controles destinados a proteger los sistemas, datos e información de la empresa frente a accesos no autorizados o amenazas digitales." },
    { key: "G1-4", term: "Diagrama de arquitectura", definition: "Se refiere a la representación gráfica de los componentes de una solución tecnológica y las relaciones entre ellos, incluyendo servidores, bases de datos, interfaces y servicios externos." },
    { key: "G1-5", term: "Infraestructura tecnológica", definition: "Se refiere al conjunto de hardware, software, redes, servidores y servicios digitales con los que cuenta una organización para soportar sus operaciones y procesos." },
    { key: "G1-6", term: "Inteligencia Artificial (IA)", definition: "Se refiere a los sistemas computacionales capaces de realizar tareas que normalmente requieren inteligencia humana." },
    { key: "G1-7", term: "LFPDPPP", definition: "Se refiere a la Ley Federal de Protección de Datos Personales en Posesión de los Particulares, también conocida como «Ley de Protección de Datos», que es el ordenamiento legal en México que tiene como objetivo principal regular el tratamiento legítimo, controlado e informado de los datos personales que manejan las empresas o personas físicas del sector privado, garantizando así la privacidad y el derecho a la autodeterminación informativa de los ciudadanos." },
    { key: "G1-8", term: "Madurez digital", definition: "Se refiere al nivel de adopción y uso de tecnologías digitales en los procesos, operaciones y toma de decisiones de una organización." },
    { key: "G1-9", term: "MiPyME", definition: "Se refiere a las siglas de Micro, Pequeña y Mediana Empresa; son unidades económicas que se dedican a actividades comerciales, industriales o de servicios, y que cumplen con los rangos de estratificación (personal y ventas) establecidos por la Secretaría de Economía." },
    { key: "G1-10", term: "Modelo de datos", definition: "Se refiere a la representación estructurada de la información que maneja la solución tecnológica que se está implementando en el desarrollo, especificando las entidades, sus atributos y las relaciones entre ellas." },
    { key: "G1-11", term: "Modernización digital", definition: "Se refiere al proceso de actualización, mejora e integración de tecnologías, sistemas y soluciones digitales en los procesos de una organización, orientado a incrementar su eficiencia, funcionalidad, interoperabilidad, escalabilidad y capacidad de respuesta ante las necesidades del negocio." },
    { key: "G1-12", term: "Requerimientos funcionales", definition: "Se refiere a las especificaciones que describen las funciones y comportamientos que debe realizar una solución tecnológica para satisfacer las necesidades del usuario." },
    { key: "G1-13", term: "Requerimientos no funcionales", definition: "Se refiere a las especificaciones que describen las características de calidad de una solución tecnológica, como rendimiento, seguridad, escalabilidad y usabilidad." },
  ],
  2: [
    { key: "G2-1", term: "Archivo README", definition: "Se refiere al documento incluido en un repositorio de código que proporciona información esencial sobre el proyecto, como su propósito, instrucciones de instalación, uso, dependencias, configuración y otros detalles relevantes para usuarios y desarrolladores." },
    { key: "G2-2", term: "Backend", definition: "Se refiere a la capa de una aplicación que contiene la lógica de negocio, el procesamiento de datos y la comunicación con bases de datos y servicios externos, no visible para el usuario final." },
    { key: "G2-3", term: "Cifrado de datos", definition: "Se refiere al proceso de transformar información legible en un formato codificado que solo puede ser descifrado por personas o sistemas autorizados, protegiendo la confidencialidad de los datos." },
    { key: "G2-4", term: "Control de acceso basado en roles", definition: "Se refiere al mecanismo de seguridad que restringe el acceso a los recursos del sistema según el rol asignado a cada usuario dentro de la organización." },
    { key: "G2-5", term: "Control de versiones", definition: "Se refiere al sistema que registra los cambios realizados al código fuente a lo largo del tiempo, permitiendo rastrear modificaciones, revertir errores y colaborar entre desarrolladores." },
    { key: "G2-6", term: "Dependencias externas", definition: "Se refiere al conjunto de librerías, frameworks, servicios/recursos desarrollados por terceros que una aplicación utiliza para funcionar correctamente, evitando desarrollar funcionalidades desde cero y facilitando la integración, el desarrollo y el mantenimiento del sistema." },
    { key: "G2-7", term: "Endpoint", definition: "Se refiere a la dirección/punto de acceso específico de una API a través del cual se realizan solicitudes y se reciben respuestas entre sistemas." },
    { key: "G2-8", term: "Endpoint de la API", definition: "Se refiere al punto de acceso específico dentro de una API que permite la comunicación entre sistemas, a través del cual se envían solicitudes y se reciben respuestas para consultar, crear, actualizar o eliminar datos dentro de una aplicación." },
    { key: "G2-9", term: "Framework", definition: "Se refiere a la estructura de software prediseñada que proporciona componentes reutilizables, convenciones y herramientas para acelerar el desarrollo de aplicaciones." },
    { key: "G2-10", term: "Frontend", definition: "Se refiere a la capa de una aplicación con la que el usuario interactúa directamente, incluyendo la interfaz gráfica, los elementos visuales y la experiencia de navegación." },
    { key: "G2-11", term: "Interfaz de usuarios", definition: "Se refiere al conjunto de elementos visuales e interactivos —como pantallas, botones, formularios, menús e iconos— mediante los cuales el usuario interactúa con una aplicación/sistema, facilitando la navegación, el uso de funcionalidades y la comunicación con el backend dentro de una solución digital." },
    { key: "G2-12", term: "Librería", definition: "Se refiere al conjunto de funciones, módulos o recursos de código reutilizable que pueden ser integrados en una aplicación para resolver tareas específicas sin necesidad de desarrollarlas desde cero, facilitando el desarrollo y promoviendo buenas prácticas." },
    { key: "G2-13", term: "Nube", definition: "Se refiere a los servidores a los que se accede a través de Internet, y al software y bases de datos que se ejecutan en los mismos." },
    { key: "G2-14", term: "Prompt", definition: "Se refiere a la instrucción o conjunto de instrucciones que se proporcionan a una herramienta de IA generativa para obtener un resultado específico." },
    { key: "G2-15", term: "Pruebas de integración", definition: "Se refiere a las verificaciones del correcto funcionamiento entre múltiples componentes/servicios que interactúan entre sí dentro de la solución tecnológica." },
    { key: "G2-16", term: "Pruebas unitarias", definition: "Se refiere a las verificaciones individuales de cada componente o función del código para confirmar que produce los resultados esperados de forma aislada." },
    { key: "G2-17", term: "Repositorio de código", definition: "Se refiere al sistema de almacenamiento y control de versiones que permite gestionar, rastrear y colaborar en el desarrollo del código fuente de una solución tecnológica." },
    { key: "G2-18", term: "Sanitización de datos de entrada", definition: "Se refiere al proceso de limpiar, filtrar y validar los datos ingresados por el usuario o sistemas externos para eliminar contenido malicioso/inválido, prevenir vulnerabilidades como inyección de código y garantizar la integridad, seguridad y correcto procesamiento de la información dentro de una aplicación." },
    { key: "G2-19", term: "Solución tecnológica de modernización digital", definition: "Se refiere al repositorio integrado y centralizado de tecnologías y componentes de software —como archivos, carpetas, ejecutables, configuraciones, bases de datos y servicios— organizados en un solo entorno digital que permite gestionar, automatizar e innovar procesos mediante la articulación de frontend, backend e integraciones, incorporando prácticas de desarrollo, seguridad y operación para mejorar la eficiencia, la toma de decisiones y la competitividad organizacional." },
    { key: "G2-20", term: "Stack tecnológico", definition: "Se refiere al conjunto de lenguajes de programación, frameworks, librerías, bases de datos y herramientas utilizadas para construir una solución de software." },
  ],
  3: [
    { key: "G3-1", term: "Acta de entrega", definition: "Se refiere al documento formal que registra la transferencia de la solución tecnológica y sus componentes al responsable de la MiPyME, incluyendo conformidad y firma de las partes." },
    { key: "G3-2", term: "Certificado de seguridad", definition: "Se refiere al protocolo que cifra la comunicación entre el navegador del usuario y el servidor de la aplicación, garantizando la confidencialidad de los datos transmitidos." },
    { key: "G3-3", term: "Credenciales de acceso", definition: "Se refiere al conjunto de datos de autenticación como usuarios, contraseñas, tokens/llaves que permiten ingresar y operar los diferentes componentes de la solución tecnológica." },
    { key: "G3-4", term: "Despliegue", definition: "Se refiere al proceso de transferir una solución tecnológica del entorno de desarrollo al entorno productivo, incluyendo la configuración de infraestructura, servicios y verificaciones necesarias." },
    { key: "G3-5", term: "Diagrama de infraestructura", definition: "Se refiere a la representación gráfica de los componentes técnicos del entorno productivo y las conexiones entre ellos, incluyendo servidores, bases de datos y servicios externos." },
    { key: "G3-6", term: "Entorno productivo", definition: "Se refiere al ambiente tecnológico donde la solución tecnológica opera de forma real y accesible para los usuarios de la MiPyME, diferenciado del entorno de desarrollo y pruebas." },
    { key: "G3-7", term: "Instrucciones estandarizadas para interactuar con IA", definition: "Se refiere al conjunto documentado de indicaciones optimizadas para obtener respuestas efectivas de los componentes de IA de la solución tecnológica." },
    { key: "G3-8", term: "Manual de usuario", definition: "Se refiere al documento con instrucciones paso a paso y capturas de pantalla que guían al personal de la MiPyME en la operación de las funcionalidades de la solución tecnológica." },
    { key: "G3-9", term: "Niveles de servicio", definition: "Se refiere a los compromisos formales de calidad del soporte técnico acordados entre el consultor y la MiPyME, incluyendo tiempos de respuesta, resolución y vigencia." },
    { key: "G3-10", term: "Procedimiento de restauración", definition: "Se refiere al conjunto de pasos documentados para recuperar la base de datos/la solución tecnológica a un estado anterior funcional en caso de falla." },
    { key: "G3-11", term: "Respaldo automatizado", definition: "Se refiere a la copia de seguridad programada y periódica de la base de datos y archivos del sistema, que permite restaurar la información en caso de pérdida o falla." },
    { key: "G3-12", term: "Token", definition: "Se refiere a la unidad mínima de texto que un modelo de IA procesa. Puede corresponder a una palabra completa, una parte de ella, un signo de puntuación o un espacio. Los modelos de lenguaje convierten el texto en secuencias de tokens antes de analizarlo/generar respuestas. El número de tokens determina el costo de procesamiento, los límites de contexto y la velocidad de respuesta del modelo." },
    { key: "G3-13", term: "Transferencia de conocimiento", definition: "Se refiere al proceso estructurado mediante el cual el consultor capacita al personal de la MiPyME para operar, mantener y resolver problemas básicos de la solución tecnológica de forma autónoma." },
  ],
  4: [
    { key: "G4-1", term: "Disponibilidad", definition: "Se refiere al porcentaje de tiempo en que una solución tecnológica se encuentra operativa y accesible para los usuarios, también conocido como uptime." },
    { key: "G4-2", term: "Escalamiento", definition: "Se refiere al proceso de expandir el alcance, capacidad o cobertura de una solución tecnológica validada para su implementación a mayor escala dentro de la organización o el mercado." },
    { key: "G4-3", term: "Indicador clave de rendimiento", definition: "Se refiere a la métrica cuantificable utilizada para evaluar el grado de cumplimiento de los objetivos de negocio/técnicos de una solución tecnológica implementada." },
    { key: "G4-4", term: "Latencia", definition: "Se refiere al tiempo que transcurre entre que un usuario realiza una acción en la solución tecnológica y recibe la respuesta del sistema, medido generalmente en milisegundos." },
    { key: "G4-5", term: "Mejora continua", definition: "Se refiere al enfoque sistemático de identificar, analizar e implementar ajustes incrementales en una solución tecnológica con base en datos de rendimiento y retroalimentación de usuarios." },
    { key: "G4-6", term: "Niveles de servicio", definition: "Se refiere al desempeño medible/calidad en el servicio brindado, a menudo expresado como un porcentaje que indica qué tan bien se cumple con una expectativa/obligaciones contractuales." },
    { key: "G4-7", term: "Optimización", definition: "Se refiere al proceso de mejorar el rendimiento, la eficiencia/la calidad de una solución tecnológica a partir del análisis de su desempeño en operación." },
    { key: "G4-8", term: "Optimización de prompts", definition: "Se refiere al proceso de ajustar y mejorar las instrucciones enviadas a los modelos de IA para obtener respuestas más precisas, relevantes y eficientes." },
    { key: "G4-9", term: "Tasa de error", definition: "Se refiere al porcentaje de solicitudes/transacciones que no se completan exitosamente en un sistema, utilizado como indicador de estabilidad y calidad del servicio." },
  ],
};

/** Total de términos del glosario en los cuatro elementos (55). */
export const GLOSSARY_TOTAL = Object.values(GLOSSARIES).reduce(
  (acc, terms) => acc + terms.length,
  0,
);

// ——— Registro de estándares ———
//
// La plantilla (elementos, productos, características) pertenece al
// ESTÁNDAR, no al proyecto: cada proyecto se crea bajo un estándar y usa
// su plantilla. Registro de los 4 estándares de FUNDES (nombres y
// niveles verificados en fuentes CONOCER/DOF el 2026-11-26): EC1830,
// EC1835, EC1836 y EC1848. Los cuatro tienen su plantilla cargada
// desde su PDF oficial del CONOCER (EC1830 y EC1848 se cargaron el
// 2026-12-05, con el mismo método y sin un solo criterio inventado).
// Los proyectos viven separados por estándar: nada se comparte ni se
// suma entre estándares. El ejemplo es una capa independiente y
// opcional por estándar: hoy solo el EC1836 tiene uno (el del ejemplo de referencia);
// los demás funcionan completos sin ejemplo, solo con Requerimientos.

export interface StandardDef {
  id: string;
  code: string;
  /** Etiqueta para el selector de estándar al crear un proyecto. */
  label: string;
  /** Nombre oficial completo del estándar (CONOCER). */
  title: string;
  /** Nivel del estándar según CONOCER. */
  level: number;
  /** «cargada» = su plantilla (elementos, productos, características)
      ya está en el catálogo y los proyectos pueden trabajarse;
      «pendiente» = el estándar está registrado pero su plantilla aún
      no se carga: NO tiene productos ni criterios inventados. */
  templateStatus: "cargada" | "pendiente";
  totalPoints: number;
  products: ProductDef[];
  /** Elementos oficiales del estándar (la agrupación del tablero). */
  elements: ElementDef[];
  /** Conocimientos y AHV por elemento (la guía de trabajo). */
  guideItems: Record<1 | 2 | 3 | 4, GuideItemDef[]>;
  /** Glosario oficial por elemento (solo consulta). */
  glossaries: Record<1 | 2 | 3 | 4, GlossaryTermDef[]>;
  /** Fichas de guía de los desempeños, por id de producto. */
  performances: Record<string, PerformanceInfoDef>;
  /** Requerimientos oficiales por característica (clave «1.1-a» o el
      id del desempeño), para la vista de Requerimientos. */
  requirements: Record<string, CharRequirement>;
  /** Si el estándar tiene una capa de EJEMPLO cargada (hoy solo el
      EC1836, con el del ejemplo de referencia en example-ref.ts). Sin ejemplo, la columna
      izquierda muestra solo Requerimientos, sin selector. */
  hasExample: boolean;
  /** Meta de acreditación del programa, en porcentaje, cuando el
      programa la define (el EC1836: 94%). Sin meta conocida, la
      barra de avance no dibuja marca ni texto de meta. */
  goalPct?: number;
}

export const EC1836_STANDARD: StandardDef = {
  id: "ec1836",
  code: "EC1836",
  label: "EC1836 — Creación de soluciones tecnológicas con IA en la modernización digital de la MiPyME · Nivel 4 · Plantilla cargada",
  title:
    "Creación de soluciones tecnológicas con Inteligencia Artificial en la modernización digital de la MiPyME",
  level: 4,
  templateStatus: "cargada",
  totalPoints: TOTAL_POINTS,
  products: PRODUCTS,
  elements: ELEMENTS,
  guideItems: GUIDE_ITEMS,
  glossaries: GLOSSARIES,
  performances: { [PERFORMANCE_KEY]: PERFORMANCE_INFO },
  requirements: CHAR_REQUIREMENTS,
  hasExample: false,
  goalPct: 94,
};

export const EC1830_STANDARD: StandardDef = {
  id: "ec1830",
  code: "EC1830",
  label: "EC1830 — Adopción de soluciones de inteligencia artificial en los procesos de la MiPyME · Nivel 3 · Plantilla cargada",
  title:
    "Adopción de soluciones de inteligencia artificial en los procesos de la MiPyME",
  level: 3,
  templateStatus: "cargada",
  totalPoints: TOTAL_POINTS_1830,
  products: PRODUCTS_1830,
  elements: [
    { number: 1, label: "Elemento 1 · Planear soluciones de IA alineadas a la MiPyME", name: "Planear soluciones de IA" },
    { number: 2, label: "Elemento 2 · Adoptar soluciones de IA en el entorno de la MiPyME", name: "Adoptar soluciones de IA" },
    { number: 3, label: "Elemento 3 · Evaluar resultados e impacto de la adopción de soluciones de IA", name: "Evaluar resultados e impacto" },
  ],
  guideItems: GUIDE_ITEMS_1830,
  glossaries: GLOSSARIES_1830,
  performances: PERFORMANCES_1830,
  requirements: CHAR_REQUIREMENTS_1830,
  hasExample: false,
};

export const EC1835_STANDARD: StandardDef = {
  id: "ec1835",
  code: "EC1835",
  label: "EC1835 — Creación de soluciones comerciales con Inteligencia Artificial en la MiPyME · Nivel 3 · Plantilla cargada",
  title:
    "Creación de soluciones comerciales con Inteligencia Artificial en la MiPyME",
  level: 3,
  templateStatus: "cargada",
  totalPoints: TOTAL_POINTS_1835,
  products: PRODUCTS_1835,
  elements: [
    { number: 1, label: "Elemento 1 · Identificar necesidades y oportunidades de mercado", name: "Identificar necesidades y oportunidades" },
    { number: 2, label: "Elemento 2 · Conceptualizar soluciones comerciales", name: "Conceptualizar soluciones" },
    { number: 3, label: "Elemento 3 · Desarrollar el prototipo de la solución comercial", name: "Desarrollar el prototipo" },
    { number: 4, label: "Elemento 4 · Validar el prototipo mediante usuarios", name: "Validar el prototipo" },
  ],
  guideItems: GUIDE_ITEMS_1835,
  glossaries: GLOSSARIES_1835,
  performances: PERFORMANCES_1835,
  requirements: CHAR_REQUIREMENTS_1835,
  hasExample: false,
};

export const EC1848_STANDARD: StandardDef = {
  id: "ec1848",
  code: "EC1848",
  label: "EC1848 — Prestación de servicios de consultoría en mercadotecnia digital con Inteligencia Artificial en la MiPyME · Nivel 3 · Plantilla cargada",
  title:
    "Prestación de servicios de consultoría en mercadotecnia digital con Inteligencia Artificial en la MiPyME",
  level: 3,
  templateStatus: "cargada",
  totalPoints: TOTAL_POINTS_1848,
  products: PRODUCTS_1848,
  elements: [
    { number: 1, label: "Elemento 1 · Planificar la estrategia de contenido de mercadotecnia digital con IA", name: "Planificar la estrategia de contenido" },
    { number: 2, label: "Elemento 2 · Generar contenido de mercadotecnia digital con IA", name: "Generar contenido con IA" },
    { number: 3, label: "Elemento 3 · Implementar la estrategia de contenido de mercadotecnia digital", name: "Implementar la estrategia" },
    { number: 4, label: "Elemento 4 · Optimizar el contenido de mercadotecnia digital con IA", name: "Optimizar el contenido" },
  ],
  guideItems: GUIDE_ITEMS_1848,
  glossaries: GLOSSARIES_1848,
  performances: PERFORMANCES_1848,
  requirements: CHAR_REQUIREMENTS_1848,
  hasExample: false,
};

export const STANDARDS: StandardDef[] = [
  EC1830_STANDARD,
  EC1835_STANDARD,
  EC1836_STANDARD,
  EC1848_STANDARD,
];

export function getStandard(id: string): StandardDef {
  return STANDARDS.find((s) => s.id === id) ?? EC1836_STANDARD;
}

export function isTemplateLoaded(std: StandardDef): boolean {
  return std.templateStatus === "cargada" && std.products.length > 0;
}
