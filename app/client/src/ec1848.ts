// Catálogo EC1848 — estructura del estándar según su PDF oficial del
// CONOCER (17 pp., versión 08, aprobado el 24-sep-2026), versionado en
// el workspace (~/workspace/ec1836-visor-plantilla/estandar-ec1848/
// estandar-ec1848.txt, extracción del PDF oficial; conteos cotejados
// en extraccion-fiel-ec1848.md de esa misma carpeta). De ese PDF salen
// TODO lo de este archivo: los 4 elementos (E5881–E5884), sus 10
// productos con los incisos oficiales convertidos en características,
// sus 8 desempeños (con sus criterios oficiales), los 10 conocimientos
// y las 8 AHV por elemento, y los glosarios oficiales por elemento.
//
// Modelo de puntos (el mismo del EC1835/EC1836, derivado de la propia
// plantilla): cada inciso oficial de un producto es una característica
// verificable (70 en total) y cada desempeño es un punto verificable
// (8 en total): 78 puntos.
//
// Características DE FORMA (el criterio aplicado en EC1835/EC1836):
// este estándar NO declara incisos de presentación en sus productos;
// se marcan de forma solo los incisos cuyo contenido es la evidencia
// del visto bueno/aprobación que cierra el documento, con el
// precedente del EC1836: 1.2-j y 4.2-h. El 2.1-e (redacción clara y
// con apego a la ortografía) NO es de forma: es un criterio de
// calidad del texto generado, que es el propio producto. El 1.1-i (el
// acuerdo de confidencialidad firmado como componente del
// expediente) tampoco, igual que en el EC1835.
//
// SIN capa de ejemplo: el EC1848 no tiene ejemplo cargado. La columna
// izquierda de cada característica muestra solo los Requerimientos
// (requirements1848.ts). SIN meta de acreditación: el PDF no la trae
// (vive en el instrumento de evaluación), así que el estándar no
// declara goalPct y la barra de avance no dibuja marca de meta.

import type {
GlossaryTermDef,
GuideItemDef,
PerformanceInfoDef,
ProductDef,
} from "./catalog";

const EL1 = "Elemento 1 · Planificar la estrategia de contenido de mercadotecnia digital con Inteligencia Artificial en la MiPyME";
const EL2 = "Elemento 2 · Generar contenido de mercadotecnia digital con Inteligencia Artificial en la MiPyME";
const EL3 = "Elemento 3 · Implementar la estrategia de contenido mercadotecnia digital en la MiPyME";
const EL4 = "Elemento 4 · Optimizar el contenido de mercadotecnia digital con Inteligencia Artificial en la MiPyME";

const SIN_DOC: [string, string][] = [];

export const PRODUCTS_1848: ProductDef[] = [
  // ——— Elemento 1 (E5881): Planificar la estrategia de contenido de
  // mercadotecnia digital con Inteligencia Artificial ———
  {
    id: "D1.1",
    elementNumber: 1,
    element: EL1,
    title: "Desempeño — Validar la estrategia de contenido de mercadotecnia digital en la MiPyME utilizando IA",
    isPerformance: true,
    chars: [],
    docFile: null,
    docMeta: SIN_DOC,
    startHint: "",
  },
  {
    id: "1.1",
    elementNumber: 1,
    element: EL1,
    title: "El expediente de información clave de la MiPyME, documentado",
    chars: [
      { letter: "a", text: "Perfil empresarial: nombre de la empresa/marca comercial, giro, misión, visión, valores y ubicación" },
      { letter: "b", text: "Datos de contacto de la persona responsable de la mercadotecnia digital: nombre, cargo, correo electrónico y teléfono" },
      { letter: "c", text: "Listado de productos/servicios a promover a través de la mercadotecnia digital" },
      { letter: "d", text: "Metas comerciales por un periodo de tiempo, considerando volumen de ventas y medio de captación de clientes" },
      { letter: "e", text: "Listado de plataformas digitales en los que tiene presencia actual la MiPyME" },
      { letter: "f", text: "Métricas de presencia digital con las que cuenta la MiPyME, descritas y organizadas por tipo" },
      { letter: "g", text: "Análisis del contenido existente: tipo, frecuencia y nivel de interacción por cada plataforma digital" },
      { letter: "h", text: "Perfil de la audiencia objetivo, con al menos tres variables de segmentación: características demográficas, intereses y comportamiento digital" },
      { letter: "i", text: "Acuerdo de confidencialidad firmado por la persona responsable de la información y el proveedor de servicios" },
    ],
    docFile: null,
    docMeta: SIN_DOC,
    startHint: "",
  },
  {
    id: "1.2",
    elementNumber: 1,
    element: EL1,
    title: "La estrategia de contenido de mercadotecnia digital de la MiPyME utilizando IA, diseñada",
    chars: [
      { letter: "a", text: "Definición de la voz y personalidad de marca para el contenido digital" },
      { letter: "b", text: "Lineamientos de tono y estilo por plataforma digital" },
      { letter: "c", text: "Tipos de contenido digital de texto/imagen/audio/video recomendados por etapa del embudo de ventas, de acuerdo con la información clave del levantamiento" },
      { letter: "d", text: "Tabla de análisis: justificación de las plataformas digitales a utilizar por audiencia, tipo de formato con especificaciones técnicas, herramientas/plataformas de IA recomendadas por tipo de contenido y frecuencia de publicación acorde a la capacidad operativa" },
      { letter: "e", text: "Horarios de publicación sugeridos por plataforma digital, conforme a las recomendaciones de la IA y a los hábitos del público objetivo" },
      { letter: "f", text: "Vinculación a las temporadas comerciales relevantes para el sector del negocio" },
      { letter: "g", text: "Distribución de los tipos de contenido digital a lo largo del periodo, con al menos cuatro semanas de planificación" },
      { letter: "h", text: "Al menos dos objetivos medibles vinculados al negocio y sus respectivas métricas de seguimiento" },
      { letter: "i", text: "Presupuesto/monto de inversión requerido de implementación, de acuerdo con las necesidades de la MiPyME" },
      { letter: "j", text: "Evidencia de aprobación de la estrategia de mercadotecnia digital por parte de la persona responsable de la mercadotecnia digital en la MiPyME", isForm: true },
    ],
    docFile: null,
    docMeta: SIN_DOC,
    startHint: "",
  },
  // ——— Elemento 2 (E5882): Generar contenido de mercadotecnia
  // digital con Inteligencia Artificial ———
  {
    id: "D2.1",
    elementNumber: 2,
    element: EL2,
    title: "Desempeño — Crear contenido de texto de mercadotecnia digital con herramientas/plataformas de IA",
    isPerformance: true,
    chars: [],
    docFile: null,
    docMeta: SIN_DOC,
    startHint: "",
  },
  {
    id: "D2.2",
    elementNumber: 2,
    element: EL2,
    title: "Desempeño — Crear contenido de video de mercadotecnia digital con herramientas/plataformas de IA",
    isPerformance: true,
    chars: [],
    docFile: null,
    docMeta: SIN_DOC,
    startHint: "",
  },
  {
    id: "D2.3",
    elementNumber: 2,
    element: EL2,
    title: "Desempeño — Crear contenido de imagen de mercadotecnia digital con herramientas/plataformas de IA",
    isPerformance: true,
    chars: [],
    docFile: null,
    docMeta: SIN_DOC,
    startHint: "",
  },
  {
    id: "D2.4",
    elementNumber: 2,
    element: EL2,
    title: "Desempeño — Crear contenido de audio de mercadotecnia digital con herramientas/plataformas de IA",
    isPerformance: true,
    chars: [],
    docFile: null,
    docMeta: SIN_DOC,
    startHint: "",
  },
  {
    id: "2.1",
    elementNumber: 2,
    element: EL2,
    title: "El contenido de texto del portafolio de mercadotecnia digital generado con IA, documentado",
    chars: [
      { letter: "a", text: "Herramienta de IA utilizada para la generación del contenido de texto y justificación de su elección" },
      { letter: "b", text: "Estructura del prompt/contenido de referencia para la generación de contenido de texto: rol, contexto, tarea, audiencia, formato, tono de comunicación y restricciones" },
      { letter: "c", text: "Versión final del texto generada con apoyo de la herramienta/plataforma de IA para las plataformas digitales de destino" },
      { letter: "d", text: "Criterios de calidad: coherencia con la marca y congruencia con la estrategia de mercadotecnia digital aprobada" },
      { letter: "e", text: "Redacción clara, precisa y con apego a reglas de redacción y ortografía" },
      { letter: "f", text: "Beneficios y llamados a la acción" },
      { letter: "g", text: "Adaptación al formato de las plataformas digitales de destino" },
    ],
    docFile: null,
    docMeta: SIN_DOC,
    startHint: "",
  },
  {
    id: "2.2",
    elementNumber: 2,
    element: EL2,
    title: "El contenido de imagen del portafolio de mercadotecnia digital generado con IA, documentado",
    chars: [
      { letter: "a", text: "Herramienta de IA utilizada para la generación del contenido de imagen y justificación de su elección" },
      { letter: "b", text: "Estructura del prompt/imagen de referencia para la generación de contenido de imagen" },
      { letter: "c", text: "Versión final de imagen generada con la herramienta/plataforma de IA para las plataformas digitales de destino" },
      { letter: "d", text: "Criterios de calidad: coherencia visual con la marca, coherencia anatómica y física" },
      { letter: "e", text: "Congruencia con el requerimiento y el contexto/realidad" },
      { letter: "f", text: "Relación de aspecto acorde con las plataformas digitales de destino" },
    ],
    docFile: null,
    docMeta: SIN_DOC,
    startHint: "",
  },
  {
    id: "2.3",
    elementNumber: 2,
    element: EL2,
    title: "El contenido de audio del portafolio de mercadotecnia digital generado con IA, documentado",
    chars: [
      { letter: "a", text: "Herramienta de IA utilizada para la generación del contenido de audio y justificación de su elección" },
      { letter: "b", text: "Prompt y parámetros de contenido de audio de narración por voz/música en la herramienta de IA elegida" },
      { letter: "c", text: "Versión final de audio generada con la herramienta/plataforma de IA para las plataformas digitales de destino" },
      { letter: "d", text: "Criterios de calidad: claridad de voz/sonido, dicción/ritmo y naturalidad de voz/sonido" },
      { letter: "e", text: "Coherencia con la marca" },
    ],
    docFile: null,
    docMeta: SIN_DOC,
    startHint: "",
  },
  {
    id: "2.4",
    elementNumber: 2,
    element: EL2,
    title: "El contenido de video del portafolio de mercadotecnia digital generado con IA, documentado",
    chars: [
      { letter: "a", text: "Herramienta de IA utilizada para la generación de contenido de video y justificación de su elección" },
      { letter: "b", text: "Estructura del prompt/video/imagen de referencia para la generación de contenido de video" },
      { letter: "c", text: "Versión final de video generada con la herramienta/plataforma de IA para las plataformas digitales de destino" },
      { letter: "d", text: "Coherencia narrativa con inicio, desarrollo y cierre definidos, claridad del mensaje e inclusión de llamado a la acción" },
      { letter: "e", text: "Consistencia visual y física de los elementos entre escenas y coherencia con la identidad de la marca" },
      { letter: "f", text: "Calidad técnica: resolución, formato y duración adecuados a la plataforma digital" },
      { letter: "g", text: "Calidad de audio: pronunciación/entonación/sonido(s) y claridad" },
      { letter: "h", text: "Criterios de calidad: originalidad y coherencia con la marca" },
    ],
    docFile: null,
    docMeta: SIN_DOC,
    startHint: "",
  },
  // ——— Elemento 3 (E5883): Implementar la estrategia de contenido
  // mercadotecnia digital en la MiPyME ———
  {
    id: "D3.1",
    elementNumber: 3,
    element: EL3,
    title: "Desempeño — Publicar el contenido de la campaña de mercadotecnia digital generado con IA",
    isPerformance: true,
    chars: [],
    docFile: null,
    docMeta: SIN_DOC,
    startHint: "",
  },
  {
    id: "D3.2",
    elementNumber: 3,
    element: EL3,
    title: "Desempeño — Habilitar a la persona responsable de la mercadotecnia digital en el proceso operativo de publicación y programación de contenido",
    isPerformance: true,
    chars: [],
    docFile: null,
    docMeta: SIN_DOC,
    startHint: "",
  },
  {
    id: "3.1",
    elementNumber: 3,
    element: EL3,
    title: "La bitácora de implementación del contenido de mercadotecnia digital en plataformas digitales, documentada",
    chars: [
      { letter: "a", text: "Listado de publicaciones realizadas con fecha, hora, plataforma(s) digital(es), tipo de contenido y estado de publicación: publicado/programado/rechazado" },
      { letter: "b", text: "Capturas de pantalla/enlaces de verificación de cada publicación realizada" },
      { letter: "c", text: "Descripción de las especificaciones técnicas de cada medio utilizado conforme a la estrategia de mercadotecnia digital" },
      { letter: "d", text: "Registro de incidencias técnicas/rechazos de plataforma(s) digital(es) y ajustes realizados durante la implementación" },
      { letter: "e", text: "Evidencia gráfica de las herramientas de medición y seguimiento en cada plataforma digital utilizada" },
    ],
    docFile: null,
    docMeta: SIN_DOC,
    startHint: "",
  },
  {
    id: "3.2",
    elementNumber: 3,
    element: EL3,
    title: "La guía operativa de publicación para la MiPyME, documentada",
    chars: [
      { letter: "a", text: "Procedimiento paso a paso de carga, programación y publicación de contenido por cada plataforma digital activa de la MiPyME" },
      { letter: "b", text: "Especificaciones técnicas de formato por cada plataforma digital activa de la MiPyME" },
      { letter: "c", text: "Horarios recomendados de publicación por cada plataforma digital activa de la MiPyME, conforme a la estrategia" },
      { letter: "d", text: "Restricciones y políticas de contenido de cada plataforma digital activa de la MiPyME, descritas" },
      { letter: "e", text: "Accesos y credenciales de las herramientas de programación y gestión de redes utilizadas" },
    ],
    docFile: null,
    docMeta: SIN_DOC,
    startHint: "",
  },
  // ——— Elemento 4 (E5884): Optimizar el contenido de mercadotecnia
  // digital con Inteligencia Artificial ———
  {
    id: "D4.1",
    elementNumber: 4,
    element: EL4,
    title: "Desempeño — Presentar el reporte de resultados y las recomendaciones de optimización del contenido de mercadotecnia digital con IA",
    isPerformance: true,
    chars: [],
    docFile: null,
    docMeta: SIN_DOC,
    startHint: "",
  },
  {
    id: "4.1",
    elementNumber: 4,
    element: EL4,
    title: "El reporte de desempeño del contenido publicado de mercadotecnia digital, documentado",
    chars: [
      { letter: "a", text: "Elaborado a partir de una campaña de mercadotecnia digital concluida" },
      { letter: "b", text: "Resumen ejecutivo con los principales resultados alcanzados en el periodo analizado y su relación con los objetivos de la estrategia" },
      { letter: "c", text: "Métricas de rendimiento por publicación, por tipo de contenido y por plataforma digital, y comparativo respecto a la línea base de la MiPyME/indicadores de referencia de mercado" },
      { letter: "d", text: "Comparativo de resultados contra los objetivos medibles establecidos en la estrategia aprobada" },
      { letter: "e", text: "Análisis de mayor y menor rendimiento de los contenidos por tipo, formato, horario y plataforma digital, con identificación de patrones de comportamiento y metas establecidas" },
      { letter: "f", text: "Capturas de pantalla/evidencias de los datos reportados por las herramientas de medición y seguimiento de las plataformas digitales" },
      { letter: "g", text: "Fecha del periodo de análisis, fuente de los datos presentados y frecuencia de medición" },
    ],
    docFile: null,
    docMeta: SIN_DOC,
    startHint: "",
  },
  {
    id: "4.2",
    elementNumber: 4,
    element: EL4,
    title: "El plan de optimización del contenido de mercadotecnia digital con IA para el siguiente periodo, documentado",
    chars: [
      { letter: "a", text: "Recomendaciones de continuidad/ajuste a los tipos de contenido/formatos/frecuencia de publicación por plataforma digital, con base en el análisis de resultados" },
      { letter: "b", text: "Propuesta(s) de pruebas de optimización a realizar, considerando la hipótesis a validar y la métrica de éxito" },
      { letter: "c", text: "Recomendación de continuidad/ajuste a horarios de publicación con base en los datos de rendimiento por plataforma digital y por tipo de contenido" },
      { letter: "d", text: "Recomendación de continuidad/modificación a la segmentación de audiencia y al presupuesto de promoción de acuerdo con los resultados obtenidos" },
      { letter: "e", text: "Propuesta de continuidad/ajuste a los prompts e instrucciones de generación de contenido con IA, considerando los resultados de la campaña que concluyó" },
      { letter: "f", text: "Calendario de publicación de contenidos para el siguiente periodo" },
      { letter: "g", text: "Nuevos objetivos y métricas de seguimiento para el siguiente periodo" },
      { letter: "h", text: "Evidencia de aprobación del plan de optimización por parte de la(s) persona(s) responsable(s) de la mercadotecnia digital en la MiPyME", isForm: true },
    ],
    docFile: null,
    docMeta: SIN_DOC,
    startHint: "",
  },
];

/** Puntos verificables del EC1848, calculados de la propia plantilla:
    70 características (incisos de productos) + 8 desempeños = 78. */
export const TOTAL_POINTS_1848 = PRODUCTS_1848.reduce(
  (acc, p) => acc + (p.isPerformance ? 1 : p.chars.length),
  0,
);

// ——— Los desempeños del EC1848 según el estándar ———
//
// Enunciado y criterios oficiales de cada desempeño, tal como los trae
// el PDF (secciones DESEMPEÑOS de los cuatro elementos). Cada
// desempeño ya es uno de los 78 puntos y su vista es la guía de
// observación de los desempeños (criterios por marcar, estado y
// evidencia breve), no un editor de documento ni un PDF propio.

export const PERFORMANCES_1848: Record<string, PerformanceInfoDef> = {
  "D1.1": {
    shortTitle: "Validar la estrategia de contenido de mercadotecnia digital en la MiPyME utilizando IA",
    statement:
      "Valida la estrategia de contenido de mercadotecnia digital en la MiPyME utilizando IA:",
    criteria: [
      "Presentando la estrategia diseñada ante la(s) persona(s) responsable(s) de la mercadotecnia digital en la MiPyME",
      "Utilizando un lenguaje claro y acorde a la audiencia que describa los tecnicismos de la especialidad",
      "Aclarando las dudas que se presenten/solicitando retroalimentación acerca de la propuesta presentada",
      "Obteniendo el visto bueno de validación verbal/por escrito por parte de la(s) persona(s) responsable(s) de la mercadotecnia digital en la MiPyME para iniciar la implementación",
    ],
    explain:
      "Este desempeño no se entrega en un documento: se demuestra presentando la estrategia, en vivo, frente al evaluador. Sin el visto bueno obtenido aquí no inicia la implementación; la estrategia presentada es la diseñada en el producto 1.2, construida sobre el expediente de información clave (1.1).",
    observedIn: ["1.2"],
    textPlaceholder:
      "Tu sesión de validación: fecha, asistentes, lo presentado y el visto bueno obtenido…",
    notePlaceholder:
      "Notas / evidencia: registro de la sesión, constancia del visto bueno (verbal o escrito)…",
  },
  "D2.1": {
    shortTitle: "Crear contenido de texto de mercadotecnia digital con herramientas/plataformas de IA",
    statement:
      "Crea contenido de texto de mercadotecnia digital con herramientas/plataformas de IA:",
    criteria: [
      "Justificando la selección de la(s) herramienta(s)/plataforma(s) de IA de acuerdo al contenido de texto por generar",
      "Escribiendo el prompt de contenido de texto que incluya al menos el rol, el contexto, la tarea, la audiencia, el formato, el tono de comunicación y las restricciones",
      "Realizando las pruebas de validación del contenido de texto generado y eliminación de sesgos",
      "Efectuando los ajustes al contenido de texto generado mediante al menos una iteración de prompts/las iteraciones requeridas hasta cumplir los criterios de calidad establecidos en la estrategia/a petición de la/s persona/s responsable/s de la mercadotecnia digital en la MiPyME",
      "Explicando cómo el contenido generado es coherente con la identidad de marca, los lineamientos de la estrategia aprobada y respeta los derechos de propiedad intelectual de terceros",
    ],
    explain:
      "El desempeño es el acto de crear: elegir la herramienta, escribir el prompt completo, validar, iterar y defender la coherencia del resultado. Lo que produce se documenta en el contenido de texto del portafolio (2.1), que conserva la herramienta, el prompt y la versión final.",
    observedIn: ["2.1"],
    textPlaceholder:
      "Tu creación de texto: herramienta elegida, prompt usado, iteraciones y validación realizada…",
    notePlaceholder:
      "Notas / evidencia: prompts, versiones iteradas, registro de la validación…",
  },
  "D2.2": {
    shortTitle: "Crear contenido de video de mercadotecnia digital con herramientas/plataformas de IA",
    statement:
      "Crea contenido de video de mercadotecnia digital con la(s) herramienta(s)/plataforma(s) de IA:",
    criteria: [
      "Seleccionando la(s) herramienta(s)/plataforma(s) de IA correspondiente(s) al tipo de contenido de video requerido por la estrategia",
      "Elaborando el prompt con instrucciones específicas que incluyan al menos la escena, el sujeto, el ambiente, el estilo visual, la iluminación, la duración, restricciones y el formato",
      "Realizando las pruebas de validación del contenido de video generado y eliminación de sesgos/errores/incoherencias",
      "Ajustando el contenido de video generado mediante al menos una iteración de prompts/las iteraciones requeridas hasta cumplir los criterios de calidad establecidos/a petición de la/s persona/s responsable/s de la mercadotecnia digital en la MiPyME",
      "Verificando que el contenido de video generado sea coherente con la identidad de marca, los lineamientos de la estrategia aprobada y respeta los derechos de propiedad intelectual de terceros",
    ],
    explain:
      "Crear video con IA es dirigir por escrito: el prompt describe escena, sujeto, ambiente, estilo, iluminación y duración, y cada iteración corrige lo que la validación encuentra. El resultado y su trazabilidad se documentan en el contenido de video del portafolio (2.4).",
    observedIn: ["2.4"],
    textPlaceholder:
      "Tu creación de video: herramienta elegida, prompt usado, iteraciones y validación realizada…",
    notePlaceholder:
      "Notas / evidencia: prompts, versiones iteradas, registro de la validación…",
  },
  "D2.3": {
    shortTitle: "Crear contenido de imagen de mercadotecnia digital con herramientas/plataformas de IA",
    statement:
      "Crea contenido de imagen de mercadotecnia digital con herramientas/plataformas de IA:",
    criteria: [
      "Justificando la selección de la(s) herramienta(s)/plataforma(s) de IA de acuerdo al tipo de contenido de imagen requerido por la estrategia",
      "Elaborando el prompt de contenido de imagen con los parámetros de sujeto, estilo, formato y restricciones",
      "Realizando las pruebas de validación del contenido de imagen generado y eliminación de sesgos/errores/incoherencias",
      "Ajustando el contenido de imagen generado mediante al menos una iteración de prompts/las iteraciones requeridas hasta cumplir los criterios de calidad establecidos en la estrategia/a petición de la/s persona/s responsable/s de la mercadotecnia digital en la MiPyME",
      "Verificando que el contenido de imagen generado sea coherente con la identidad de marca, los lineamientos de la estrategia aprobada y respeta los derechos de propiedad intelectual de terceros",
    ],
    explain:
      "La imagen generada se valida con ojos de marca y de física: coherencia anatómica, congruencia con el contexto y respeto a la propiedad intelectual, además de la relación de aspecto de la plataforma destino. El proceso y la versión final se documentan en el contenido de imagen del portafolio (2.2).",
    observedIn: ["2.2"],
    textPlaceholder:
      "Tu creación de imagen: herramienta elegida, prompt usado, iteraciones y validación realizada…",
    notePlaceholder:
      "Notas / evidencia: prompts, versiones iteradas, registro de la validación…",
  },
  "D2.4": {
    shortTitle: "Crear contenido de audio de mercadotecnia digital con herramientas/plataformas de IA",
    statement:
      "Crea contenido de audio de mercadotecnia digital con la(s) herramienta(s)/plataforma(s) de IA:",
    criteria: [
      "Seleccionando la(s) herramienta(s)/plataforma(s) de IA correspondiente(s) al tipo de contenido de audio para narración por voz/música de acuerdo con lo requerido por la estrategia",
      "Elaborando el prompt/Configurando en la herramienta de IA para narración por voz/música los parámetros de tipo/guión/género/tono/ritmo/emoción/letra/duración/restricciones/referencia de acuerdo con los requerimientos de la estrategia/a petición de la/s persona/s responsable/s de la mercadotecnia digital en la MiPyME",
      "Realizando las pruebas de validación del contenido de audio generado y eliminación de sesgos/errores/incoherencias",
      "Repitiendo el proceso de generación de audio hasta obtener el resultado que cumpla con los criterios de calidad establecidos en la estrategia",
      "Verificando que el contenido de audio generado sea coherente con la identidad de marca, los lineamientos de la estrategia aprobada y respeta los derechos de propiedad intelectual de terceros",
    ],
    explain:
      "En audio la iteración es el método: se genera, se escucha con criterio — dicción, ritmo, naturalidad — y se repite hasta cumplir la calidad de la estrategia. Los parámetros usados y la versión final quedan documentados en el contenido de audio del portafolio (2.3).",
    observedIn: ["2.3"],
    textPlaceholder:
      "Tu creación de audio: herramienta elegida, parámetros configurados, iteraciones y validación realizada…",
    notePlaceholder:
      "Notas / evidencia: parámetros, versiones generadas, registro de la validación…",
  },
  "D3.1": {
    shortTitle: "Publicar el contenido de la campaña de mercadotecnia digital generado con IA",
    statement:
      "Publica el contenido de la campaña de mercadotecnia digital generado con IA:",
    criteria: [
      "De acuerdo con los tipos de contenido digital de texto/imagen/audio/video aprobados en la estrategia",
      "Utilizando al menos dos plataforma(s) digital(es) con las que cuenta la MiPyME",
      "Verificando que la configuración de perfil(es) y cuenta(s) de la(s) plataforma(s) digital(es) corresponda con los lineamientos de identidad de marca establecidos en la estrategia",
      "Cargando los contenidos aprobados y los elementos complementarios en la(s) plataforma(s) digital(es) de acuerdo con las especificaciones técnicas de cada medio",
      "Configurando los elementos complementarios de cada publicación, conforme al contenido aprobado",
      "Programando las publicaciones conforme al calendario de contenidos, horarios y frecuencia definidos en la estrategia aprobada",
      "Configurando la segmentación de audiencia y el presupuesto de promoción en las publicaciones pagadas de acuerdo con la estrategia",
      "Comprobando que los enlaces, etiquetas y llamados a la acción incluidos en cada publicación sean visibles y funcionales en multidispositivos",
    ],
    explain:
      "Publicar es ejecutar la estrategia sin desviarse: perfiles conforme a la marca, especificaciones de cada medio, calendario y presupuesto tal como se aprobaron, y comprobación final en varios dispositivos. Cada publicación realizada se registra en la bitácora de implementación (3.1) con su evidencia.",
    observedIn: ["3.1"],
    textPlaceholder:
      "Tu publicación: plataformas usadas, calendario seguido y comprobaciones realizadas…",
    notePlaceholder:
      "Notas / evidencia: capturas o enlaces de las publicaciones, registro de la sesión…",
  },
  "D3.2": {
    shortTitle: "Habilitar a la persona responsable de la mercadotecnia digital en el proceso operativo de publicación y programación",
    statement:
      "Habilita a la(s) persona(s) responsable(s) de la mercadotecnia digital en la MiPyME en el proceso operativo de publicación y programación de contenido:",
    criteria: [
      "Explicando las configuraciones de segmentación de audiencia y presupuesto de promoción disponibles en la(s) plataforma(s) digital(es)",
      "Indicando los criterios de verificación previos a la publicación: formato, especificaciones técnicas y textos complementarios",
      "Explicando las restricciones y políticas de contenido de cada plataforma digital que pueden causar el rechazo de una publicación",
      "Describiendo el procedimiento para monitorear las métricas de cada publicación posterior a su lanzamiento",
      "Aclarando las dudas que se presenten/solicitando retroalimentación acerca del proceso operativo de publicación y programación de contenido por parte de la(s) persona(s) responsable(s) de marketing digital en la MiPyME",
      "Entregando la guía operativa de publicación a la(s) persona(s) responsable(s) de la mercadotecnia digital en la MiPyME",
    ],
    explain:
      "Habilitar es dejar a la MiPyME operando sin el consultor: la persona responsable entiende la segmentación, las verificaciones previas, las políticas que causan rechazos y el monitoreo posterior. La guía operativa de publicación (3.2) es el material que se entrega en esta habilitación.",
    observedIn: ["3.2"],
    textPlaceholder:
      "Tu habilitación: fecha, persona habilitada, temas cubiertos y entrega de la guía…",
    notePlaceholder:
      "Notas / evidencia: constancia de la entrega de la guía, registro de la sesión…",
  },
  "D4.1": {
    shortTitle: "Presentar el reporte de resultados y las recomendaciones de optimización del contenido",
    statement:
      "Presenta el reporte de resultados y las recomendaciones de optimización del contenido de mercadotecnia digital con IA a la(s) persona(s) responsable(s) en la MiPyME:",
    criteria: [
      "Exponiendo los resultados del reporte de desempeño de contenido de mercadotecnia digital publicado",
      "Mostrando el plan de optimización de contenido de mercadotecnia digital con IA para el siguiente periodo",
      "Aclarando las dudas que se presenten/solicitando retroalimentación acerca de los resultados y plan de optimización parte de la(s) persona(s) responsable(s) de marketing digital en la MiPyME",
      "Obteniendo la validación de las acciones de optimización y del calendario de publicación de contenidos para el siguiente periodo",
    ],
    explain:
      "El ciclo se cierra como abrió: con una validación. Se presentan los resultados del reporte de desempeño (4.1) y el plan de optimización (4.2), y la validación obtenida aquí es la evidencia de aprobación que el propio plan pide como su último inciso.",
    observedIn: ["4.1", "4.2"],
    textPlaceholder:
      "Tu presentación de resultados: fecha, lo expuesto y la validación obtenida…",
    notePlaceholder:
      "Notas / evidencia: registro de la sesión, constancia de la validación…",
  },
};

// ——— Conocimientos y AHV del EC1848 por elemento ———
//
// Los otros integrantes oficiales de cada elemento: título y nivel de
// cada conocimiento (con los temas que el estándar enumera) y nombre
// y definición oficial de cada AHV, transcritos del PDF oficial del
// CONOCER. La explicación práctica («explain») es redacción propia de
// este Space, no texto del PDF; «Se observa en» deriva de la
// estructura del propio estándar.

export const GUIDE_ITEMS_1848: Record<1 | 2 | 3 | 4, GuideItemDef[]> = {
  1: [
    {
      key: "C1-1",
      kind: "conocimiento",
      title: "Generalidades de la IA",
      level: "Comprensión",
      detail:
        "Uso de los grandes modelos de lenguaje (LLM) · Acuerdo de uso ético de la información",
      explain:
        "Antes de diseñar una estrategia con IA hay que saber qué es lo que la herramienta puede y no puede hacer: cómo trabajan los grandes modelos de lenguaje y bajo qué acuerdo ético se usa la información de la MiPyME y de sus clientes. Es la base sobre la que la estrategia (1.2) recomienda herramientas con criterio y no por moda.",
      observedIn: ["1.2", "D1.1"],
    },
    {
      key: "C1-2",
      kind: "conocimiento",
      title: "Conceptos básicos de mercadotecnia digital",
      level: "Comprensión",
      detail:
        "Alcance orgánico · Alcance pagado · Tasa de interacción · Embudo de conversión",
      explain:
        "Alcance orgánico y pagado, interacción y embudo de conversión son el vocabulario mínimo para leer la presencia digital de la MiPyME: sin ellos, las métricas del expediente (1.1) son números sin lectura y los objetivos medibles de la estrategia (1.2) no se pueden formular.",
      observedIn: ["1.1", "1.2"],
    },
    {
      key: "C1-3",
      kind: "conocimiento",
      title: "Características y formatos de las principales plataformas digitales",
      level: "Aplicación",
      detail:
        "Facebook · Instagram · WhatsApp Business · Telegram · Google My Business · TikTok",
      explain:
        "Cada plataforma pide su formato, su tono y su ritmo: aplicar este conocimiento es decidir, en la tabla de análisis de la estrategia (1.2), qué plataforma sirve a qué audiencia y con qué especificaciones — y después generar cada contenido (elemento 2) en el formato que su plataforma destino exige.",
      observedIn: ["1.2", "2.1", "2.2", "2.3", "2.4"],
    },
    {
      key: "C1-4",
      kind: "conocimiento",
      title: "Métricas de mercadotecnia digital",
      level: "Comprensión",
      detail:
        "Alcance · Impresiones · Tasa de interacción (engagement rate) · Tasa de clics (CTR) y tasa de conversión",
      explain:
        "Las métricas convierten la actividad en evidencia: alcance e impresiones dicen a cuántos se llegó; la interacción y el CTR, si el contenido movió a alguien; la conversión, si eso se volvió negocio. Se levantan en el expediente (1.1), se fijan como seguimiento en la estrategia (1.2) y son la materia del reporte de desempeño (4.1).",
      observedIn: ["1.1", "1.2", "4.1"],
    },
    {
      key: "AHV1",
      kind: "ahv",
      title: "Iniciativa",
      detail:
        "La manera en que presenta diversas alternativas de estrategias de contenido de mercadotecnia digital con uso de la IA de acuerdo al contexto de la MiPyME.",
      explain:
        "Se observa en la validación de la estrategia (D1.1): no se presenta una sola ruta, sino alternativas reales entre las que la MiPyME puede elegir según su contexto y su capacidad operativa — la estrategia diseñada (1.2) gana cuando llega con opciones fundamentadas.",
      observedIn: ["1.2", "D1.1"],
    },
    {
      key: "AHV2",
      kind: "ahv",
      title: "Amabilidad",
      detail:
        "La manera en que brinda un trato cordial y profesional en la interacción con la persona responsable de la mercadotecnia digital en la MiPyME.",
      explain:
        "La relación con la persona responsable atraviesa todo el encargo — levantamiento, validación, habilitación y cierre — y el trato cordial y profesional es lo que mantiene abierta la retroalimentación de la que dependen la estrategia (1.2) y su validación (D1.1).",
      observedIn: ["1.1", "D1.1"],
    },
  ],
  2: [
    {
      key: "C2-1",
      kind: "conocimiento",
      title: "Técnicas de redacción persuasiva para mercadotecnia digital",
      level: "Aplicación",
      detail:
        "Estructura AIDA · PAS · Storytelling · Llamados a la acción",
      explain:
        "La IA genera el borrador; la persuasión la pone el criterio: AIDA ordena la atención hacia la acción, PAS parte del problema, el storytelling da el relato y el llamado a la acción cierra. Aplicarlas es lo que distingue el contenido de texto del portafolio (2.1) de un texto genérico, y sus beneficios y llamados a la acción son un inciso expreso de ese producto.",
      observedIn: ["2.1"],
    },
    {
      key: "C2-2",
      kind: "conocimiento",
      title: "Especificaciones técnicas de contenido por plataforma digital",
      level: "Comprensión",
      detail:
        "Dimensiones de imagen · Duración de video · Formatos admitidos",
      explain:
        "Un contenido correcto en la plataforma equivocada se ve recortado, borroso o rechazado. Comprender dimensiones, duraciones y formatos admitidos sostiene la relación de aspecto de las imágenes (2.2), la calidad técnica de los videos (2.4) y las especificaciones que la guía operativa (3.2) deja escritas para la MiPyME.",
      observedIn: ["2.2", "2.4", "3.2"],
    },
    {
      key: "C2-3",
      kind: "conocimiento",
      title: "Consideraciones de propiedad intelectual en contenido generado por IA",
      level: "Comprensión",
      detail:
        "Limitaciones de uso comercial · Atribución · Originalidad · Derechos de autor aplicables",
      explain:
        "Lo que la IA genera no es automáticamente libre de usar: hay límites comerciales, deberes de atribución y derechos de terceros que el contenido puede infringir sin que se note. Los cuatro desempeños de creación de este elemento cierran verificando ese respeto, y la originalidad es criterio expreso del contenido de video (2.4).",
      observedIn: ["2.1", "2.2", "2.3", "2.4"],
    },
    {
      key: "AHV3",
      kind: "ahv",
      title: "Orden",
      detail:
        "La manera en que organiza los contenidos generados de acuerdo con la planificación establecida en la estrategia aprobada.",
      explain:
        "El portafolio no es una carpeta suelta: cada contenido corresponde a la planificación de la estrategia aprobada — su etapa del embudo, su plataforma y su momento — y así se documenta en los cuatro productos del elemento, listos para publicarse en el elemento 3.",
      observedIn: ["2.1", "2.2", "2.3", "2.4"],
    },
    {
      key: "AHV4",
      kind: "ahv",
      title: "Responsabilidad",
      detail:
        "La manera en que verifica la veracidad, pertinencia y originalidad del contenido generado por IA a presentar para su aprobación.",
      explain:
        "Generar rápido no exime de verificar: cada contenido que se presenta a aprobación pasó por validación de veracidad, pertinencia y originalidad, como los desempeños de creación exigen al cerrar cada formato. Es el filtro entre lo que la IA produjo y lo que lleva la marca de la MiPyME.",
      observedIn: ["2.1", "2.2", "2.3", "2.4"],
    },
  ],
  3: [
    {
      key: "C3-1",
      kind: "conocimiento",
      title: "Principios de experiencia de usuario en contenido digital",
      level: "Comprensión",
      detail:
        "Visualización responsiva · Tiempos de carga · Accesibilidad en dispositivos móviles",
      explain:
        "El contenido se consume en el teléfono del cliente, con su conexión y su pantalla: si no se ve bien, carga lento o no es accesible, la estrategia no llega. Comprenderlo sostiene la comprobación en multidispositivos que el desempeño de publicación (D3.1) exige al cerrar cada publicación.",
      observedIn: ["3.1", "D3.1"],
    },
    {
      key: "C3-2",
      kind: "conocimiento",
      title: "Plataformas digitales disponibles para la comercialización de productos/servicios",
      level: "Comprensión",
      detail:
        "Tipos de contenido · Audiencias",
      explain:
        "Implementar pide conocer el terreno completo: qué plataformas existen para comercializar, qué tipos de contenido admite cada una y a qué audiencias llega. Es el conocimiento detrás de publicar en al menos dos plataformas (D3.1) y de las especificaciones por plataforma que la guía operativa (3.2) documenta.",
      observedIn: ["3.1", "3.2", "D3.1"],
    },
    {
      key: "AHV5",
      kind: "ahv",
      title: "Cooperación",
      detail:
        "La manera en que involucra a la(s) persona(s) responsable(s) de la mercadotecnia digital de la MiPyME en el proceso de implementación, facilitando su participación activa en la publicación y gestión de los contenidos.",
      explain:
        "La implementación no se hace a espaldas de la MiPyME: su responsable participa en la publicación y la gestión, y esa participación es la que hace posible su habilitación (D3.2) — quien solo mira, no aprende a operar.",
      observedIn: ["3.1", "D3.2"],
    },
    {
      key: "AHV6",
      kind: "ahv",
      title: "Tolerancia",
      detail:
        "La manera en que muestra paciencia ante las dificultades que manifiestan la(s) persona(s) responsable(s) de la mercadotecnia digital de la MiPyME durante el proceso de implementación de la estrategia de contenido mercadotecnia digital.",
      explain:
        "Habilitar a alguien en un proceso nuevo produce fricción: errores, rechazos de plataforma, dudas repetidas. La paciencia ante esas dificultades — registrada en cómo se conduce la habilitación (D3.2) — es lo que separa una entrega de una adopción real.",
      observedIn: ["3.2", "D3.2"],
    },
  ],
  4: [
    {
      key: "C4-1",
      kind: "conocimiento",
      title: "Pruebas de optimización de mercadotecnia digital",
      level: "Conocimiento",
      detail:
        "Pruebas A/B · Pruebas multivariables",
      explain:
        "Optimizar sin probar es opinar: la prueba A/B compara dos variantes con una métrica de éxito declarada antes, y la multivariable mueve varias piezas a la vez. Conocerlas es lo que permite al plan de optimización (4.2) proponer pruebas con hipótesis y métrica, no ajustes a ciegas.",
      observedIn: ["4.2"],
    },
    {
      key: "AHV7",
      kind: "ahv",
      title: "Iniciativa",
      detail:
        "La manera en que propone alternativas de optimización fundamentadas en los datos de rendimiento del contenido de mercadotecnia digital.",
      explain:
        "En este elemento la iniciativa no es ocurrencia: cada alternativa de optimización se fundamenta en los datos del reporte de desempeño (4.1) y se presenta para validación en el desempeño de cierre (D4.1) junto con el plan (4.2).",
      observedIn: ["4.2", "D4.1"],
    },
    {
      key: "AHV8",
      kind: "ahv",
      title: "Tolerancia",
      detail:
        "La manera en que muestra profesionalismo al comunicar resultados y apertura para recibir comentarios favorables/desfavorables por parte de la(s) persona(s) responsable(s) de la mercadotecnia digital en la MiPyME.",
      explain:
        "Comunicar resultados incluye los que no favorecen: el profesionalismo está en exponerlos completos en la presentación de cierre (D4.1) y recibir los comentarios — favorables o no — como insumo del plan de optimización (4.2), no como una defensa.",
      observedIn: ["4.1", "D4.1"],
    },
  ],
};

// ——— Glosario oficial del EC1848 por elemento ———
//
// Los términos que el estándar define al cierre de cada elemento,
// transcritos del PDF oficial del CONOCER (secciones GLOSARIO de los
// cuatro elementos). Es material de CONSULTA: no se evalúa y no suma
// a ningún avance.

export const GLOSSARIES_1848: Record<1 | 2 | 3 | 4, GlossaryTermDef[]> = {
  1: [
    { key: "G1-1", term: "IA generativa", definition: "Se refiere a la tecnología de IA capaz de crear contenido nuevo (texto, imagen, video o, audio) a partir de instrucciones del usuario." },
    { key: "G1-2", term: "Acuerdo de confidencialidad", definition: "Se refiere al convenio legal mediante el cual las partes se comprometen a no divulgar ni utilizar indebidamente información privada o sensible compartida durante una relación profesional o comercial." },
    { key: "G1-3", term: "Embudo de ventas", definition: "Se refiere al modelo que estructura el proceso de adquisición y conversión de clientes en etapas progresivas —desde la generación de reconocimiento de marca hasta la compra y fidelización— integrando distintos canales y puntos de contacto, con el objetivo de analizar el comportamiento del usuario, optimizar la conversión en cada fase y maximizar el retorno de las estrategias comerciales y digitales." },
    { key: "G1-4", term: "Formato", definition: "Se refiere al tipo o estructura en la que se presenta la información dentro de una plataforma digital —como imagen, carrusel, video, audio, historia o texto— que define la manera en que el usuario consume e interactúa con el contenido digital, incluyendo características visuales como dimensiones, resolución y relación de aspecto." },
    { key: "G1-5", term: "Herramienta/plataforma de IA", definition: "Se refiere a las aplicaciones o sistemas tecnológicos que utilizan IA para generar, analizar y optimizar contenido de forma automatizada, a partir de datos y comandos del usuario, facilitando tareas como la creación de textos, imágenes, audio o video en mercadotecnia digital." },
    { key: "G1-6", term: "Inteligencia Artificial (IA)", definition: "Se refiere a los sistemas computacionales capaces de realizar tareas que normalmente requieren inteligencia humana." },
    { key: "G1-7", term: "Métricas", definition: "Se refiere a las medidas cuantitativas definidas para evaluar el desempeño, resultado o impacto de una prueba o solución tecnológica." },
    { key: "G1-8", term: "MiPyME", definition: "Se refiere a las siglas de Micro, Pequeña y Mediana Empresa; son unidades económicas que se dedican a actividades comerciales, industriales o de servicios, y que cumplen con los rangos de estratificación (personal y ventas) establecidos por la Secretaría de Economía." },
    { key: "G1-9", term: "Plataformas digitales", definition: "Se refiere al conjunto integrado de canales y medios digitales que permiten a una organización establecer presencia, comunicación, interacción y transacción con sus usuarios —incluyendo redes sociales, sitios web, correo electrónico, marketplaces, herramientas de mensajería y posicionamiento— como parte de la estrategia de mercadotecnia y transformación digital." },
    { key: "G1-10", term: "Variables de segmentación", definition: "Se refiere al conjunto de características utilizadas para clasificar a los usuarios o clientes en grupos específicos, incluyendo variables geográficas, demográficas, intereses y comportamiento digital —como el uso e interacción en canales como redes sociales, sitios web, correo electrónico, marketplaces y plataformas de mensajería— que permiten personalizar estrategias de comunicación, adquisición y conversión." },
  ],
  2: [
    { key: "G2-1", term: "Iteración de prompt", definition: "Se refiere al proceso de ajuste y refinamiento sucesivo de las instrucciones proporcionadas a la herramienta de IA para mejorar la calidad del contenido generado." },
    { key: "G2-2", term: "Prompt", definition: "Se refiere a la instrucción o conjunto de instrucciones que se proporcionan a una herramienta de IA generativa para obtener un resultado específico." },
    { key: "G2-3", term: "Relación de aspecto", definition: "Se refiere a la proporción matemática entre el ancho y el alto de una imagen, video o pantalla. Se representa con dos valores separados por dos puntos, como 16:9, 4:3 o 1:1, y define la forma visual del contenido sin indicar su tamaño en píxeles." },
    { key: "G2-4", term: "Sesgos", definition: "Se refiere a cualquier distorsión sistemática que hace que los resultados de un sistema sean menos justos, menos precisos o representativos para determinados grupos o contextos." },
  ],
  3: [
    { key: "G3-1", term: "Bitácora", definition: "Se refiere al registro cronológico y detallado de las actividades, observaciones e incidencias ocurridas durante la ejecución de pruebas o experimentos." },
    { key: "G3-2", term: "Elementos complementarios", definition: "Se refiere al conjunto de componentes que acompañan al contenido principal, tales como copy (texto publicitario), hashtags (etiquetas), enlaces, llamados a la acción, ubicación y otras referencias específicas, cuyo propósito es contextualizar, potenciar el alcance y orientar la interacción del usuario en la publicación." },
    { key: "G3-3", term: "Especificaciones técnicas de cada medio", definition: "Se refiere al conjunto de parámetros requeridos por cada plataforma digital para la correcta publicación del contenido, incluyendo dimensiones (resolución y relación de aspecto), formato de archivo, peso máximo permitido y duración (en el caso de audio o video), así como asegurando la compatibilidad, calidad visual y óptimo desempeño en cada medio." },
    { key: "G3-4", term: "Herramientas de medición y seguimiento", definition: "Se refiere al conjunto de mecanismos y configuraciones utilizados para recopilar, rastrear y analizar el desempeño del contenido digital, incluyendo píxeles de seguimiento, etiquetas de seguimiento de mercadotecnia digital (Urchin Tracking Module-UTM) y la vinculación con herramientas analíticas como Google Analytics, con el fin de medir resultados, comportamiento del usuario y efectividad de la estrategia." },
  ],
  4: [
    { key: "G4-1", term: "Patrones de comportamiento", definition: "Se refiere a la predisposición o tendencia de la persona a actuar con un determinado comportamiento ante una situación, objeto o persona con los que se relaciona, durante su desempeño." },
    { key: "G4-2", term: "Hipótesis", definition: "Se refiere a la afirmación verificable que propone una relación causal entre una variable y un resultado esperado, y que se valida mediante pruebas o experimentación con datos." },
  ],
};
