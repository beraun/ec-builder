// Catálogo EC1835 — estructura del estándar según su PDF oficial del
// CONOCER (21 pp., versión 08, aprobado el 24-sep-2026), versionado en
// el workspace (~/workspace/ec1836-visor-plantilla/estandar-ec1835/
// estandar-ec1835.txt, extracción del PDF oficial). De ese PDF salen
// TODO lo de este archivo: los 4 elementos (E5825–E5828), sus 14
// productos con los incisos oficiales convertidos en características,
// sus 5 desempeños (con sus criterios oficiales), los 15 conocimientos
// y las 5 AHV por elemento, y los glosarios oficiales por elemento.
//
// Modelo de puntos (el mismo del EC1836, derivado de la propia
// plantilla): cada inciso oficial de un producto es una característica
// verificable (101 en total) y cada desempeño es un punto verificable
// (5 en total): 106 puntos. Cotejo independiente: la matriz de
// cobertura del caso EC1835-CASO-001 contó exactamente 101 incisos de
// productos + 33 de desempeños = 134 ítems verificables, 15
// conocimientos y 5 AHV — coincide con esta extracción del PDF.
//
// SIN capa de ejemplo: el EC1835 no tiene ejemplo cargado. La columna
// izquierda de cada característica muestra solo los Requerimientos
// (requirements1835.ts); el selector Requerimientos | Ejemplo solo
// aparecerá si un ejemplo se carga en el futuro, como capa
// independiente, igual que el del ejemplo de referencia en el EC1836.

import type {
GlossaryTermDef,
GuideItemDef,
PerformanceInfoDef,
ProductDef,
} from "./catalog";

const EL1 = "Elemento 1 · Identificar necesidades y oportunidades de mercado";
const EL2 = "Elemento 2 · Conceptualizar soluciones comerciales";
const EL3 = "Elemento 3 · Desarrollar el prototipo de la solución comercial";
const EL4 = "Elemento 4 · Validar el prototipo mediante usuarios";

const SIN_DOC: [string, string][] = [];

export const PRODUCTS_1835: ProductDef[] = [
  // ——— Elemento 1 (E5825): Identificar necesidades del usuario y
  // oportunidades de mercado mediante IA ———
  {
    id: "1.1",
    elementNumber: 1,
    element: EL1,
    title: "El reporte inicial del levantamiento de información con el cliente, documentado",
    chars: [
      { letter: "a", text: "Resumen de la sesión inicial y contexto empresarial y tecnológico actual de la empresa" },
      { letter: "b", text: "Perfil empresarial: nombre, ubicación, giro, número de empleados y contacto del responsable" },
      { letter: "c", text: "Problemas, necesidades y oportunidades de mejora desde la perspectiva del cliente" },
      { letter: "d", text: "Procesos, actividades y áreas donde se identifican oportunidades de mejora o innovación" },
      { letter: "e", text: "Alcance preliminar del proyecto" },
      { letter: "f", text: "Sentencia del problema u oportunidad en un párrafo" },
      { letter: "g", text: "Fuentes de información consultadas: nombre, autoría, fecha, origen y tipo de datos" },
      { letter: "h", text: "Metodología de recolección aplicada" },
      { letter: "i", text: "Declaración bajo protesta del acuerdo de confidencialidad y protección de datos personales" },
      { letter: "j", text: "Presentación en formato digital o físico, clara, estructurada y sin errores ortográficos", isForm: true },
    ],
    docFile: null,
    docMeta: SIN_DOC,
    startHint: "",
  },
  {
    id: "1.2",
    elementNumber: 1,
    element: EL1,
    title: "El análisis de mercado de la MiPyME, elaborado",
    chars: [
      { letter: "a", text: "Análisis del macroentorno y tendencias del mercado del sector de la MiPyME" },
      { letter: "b", text: "Comparativo de competidores directos e indirectos" },
      { letter: "c", text: "Oportunidades de diferenciación mediante el uso de IA" },
      { letter: "d", text: "Información del entorno para orientar las entrevistas con usuarios y partes interesadas" },
      { letter: "e", text: "Listado de herramientas y prompts de análisis con IA utilizados" },
      { letter: "f", text: "Fuentes de información consultadas: reportes sectoriales, estudios, bases de datos y plataformas" },
      { letter: "g", text: "Presentación en formato digital o físico, clara, estructurada y sin errores ortográficos", isForm: true },
    ],
    docFile: null,
    docMeta: SIN_DOC,
    startHint: "",
  },
  {
    id: "1.3",
    elementNumber: 1,
    element: EL1,
    title: "El reporte de entrevistas de necesidades del usuario, elaborado",
    chars: [
      { letter: "a", text: "Registro de las entrevistas: objetivo, perfil del entrevistado y medio utilizado" },
      { letter: "b", text: "Herramientas y plataformas de IA de apoyo a la investigación cualitativa, con propósito y prompts" },
      { letter: "c", text: "Problemas, necesidades, experiencias y contexto de uso del usuario" },
      { letter: "d", text: "Perfil del usuario: necesidades, emociones, perspectiva, acciones y resultados esperados" },
      { letter: "e", text: "Análisis del propósito de uso: cronología del proceso, cuatro fuerzas del progreso y narrativa de necesidad" },
      { letter: "f", text: "Hallazgos: patrones de comportamiento y necesidades prioritarias" },
      { letter: "g", text: "Problemas actuales del usuario y su impacto en el proceso o servicio" },
      { letter: "h", text: "Análisis de causa raíz mediante árbol de problema o causa-efecto" },
      { letter: "i", text: "Oportunidades de mejora y de mercado mediante el uso de IA en la MiPyME" },
      { letter: "j", text: "Listado de herramientas y prompts de análisis con IA utilizados" },
      { letter: "k", text: "Presentación en formato digital o físico, clara, estructurada y sin errores ortográficos", isForm: true },
    ],
    docFile: null,
    docMeta: SIN_DOC,
    startHint: "",
  },
  {
    id: "1.4",
    elementNumber: 1,
    element: EL1,
    title: "La matriz de priorización de oportunidades, elaborada",
    chars: [
      { letter: "a", text: "Criterios de evaluación de viabilidad comercial, impacto y recursos" },
      { letter: "b", text: "Oportunidades clasificadas y ordenadas por prioridad" },
      { letter: "c", text: "Recomendación de oportunidades seleccionadas para desarrollo" },
      { letter: "d", text: "Presentación en formato digital o físico, clara, con estructura profesional y sin errores ortográficos", isForm: true },
    ],
    docFile: null,
    docMeta: SIN_DOC,
    startHint: "",
  },
  // ——— Elemento 2 (E5826): Conceptualizar soluciones comerciales ———
  {
    id: "D2.1",
    elementNumber: 2,
    element: EL2,
    title: "Desempeño — Facilitar la sesión de ideación de soluciones comerciales con el cliente/usuario mediante el uso de la IA",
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
    title: "Desempeño — Facilitar la sesión de presentación de propuesta del prototipo con el cliente/usuario",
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
    title: "El informe del proceso de ideación de soluciones con el cliente/usuario, documentado",
    chars: [
      { letter: "a", text: "Preguntas generadoras de ideas formuladas a partir del problema priorizado" },
      { letter: "b", text: "Preguntas sobre oportunidades de mejora o innovación en soluciones comerciales" },
      { letter: "c", text: "Pregunta(s) detonadora(s) seleccionada(s) para la generación de ideas" },
      { letter: "d", text: "Técnicas de ideación utilizadas" },
      { letter: "e", text: "Ideas obtenidas a partir de las preguntas generadoras" },
      { letter: "f", text: "Reformulación de las ideas que facilitan o impulsan la generación de soluciones" },
      { letter: "g", text: "Herramientas y prompts utilizados en la sesión de ideación" },
      { letter: "h", text: "Presentación en formato digital o físico, clara y sin errores ortográficos", isForm: true },
    ],
    docFile: null,
    docMeta: SIN_DOC,
    startHint: "",
  },
  {
    id: "2.2",
    elementNumber: 2,
    element: EL2,
    title: "La matriz de ideas de solución, validada por el cliente/usuario",
    chars: [
      { letter: "a", text: "Listado de ideas generadas durante el proceso de ideación" },
      { letter: "b", text: "Descripción breve de cada idea de bienes o servicios propuestos" },
      { letter: "c", text: "Clasificación preliminar de las ideas por novedad, utilidad y factibilidad" },
      { letter: "d", text: "Oportunidades de implementación de tecnologías digitales e IA validadas por el cliente/usuario" },
      { letter: "e", text: "Idea(s) seleccionada(s) por el cliente" },
      { letter: "f", text: "Presentación en formato de matriz o tabla de análisis, digital o físico, clara y sin errores ortográficos", isForm: true },
    ],
    docFile: null,
    docMeta: SIN_DOC,
    startHint: "",
  },
  {
    id: "2.3",
    elementNumber: 2,
    element: EL2,
    title: "El modelo de negocio, documentado",
    chars: [
      { letter: "a", text: "Valor diferencial de la idea respecto a soluciones convencionales" },
      { letter: "b", text: "Propuesta de valor comercial de la MiPyME, en una frase" },
      { letter: "c", text: "Segmentos de clientes descritos" },
      { letter: "d", text: "Formas de relación con el cliente y canales de comunicación y distribución" },
      { letter: "e", text: "Recursos y actividades clave para la operación" },
      { letter: "f", text: "Fuentes de ingresos asociadas al bien o servicio" },
      { letter: "g", text: "Costos de desarrollo, operación y mantenimiento" },
      { letter: "h", text: "Alianzas clave para la operación y desarrollo del bien o servicio" },
      { letter: "i", text: "Presentación en formato digital o físico, clara y sin errores ortográficos", isForm: true },
    ],
    docFile: null,
    docMeta: SIN_DOC,
    startHint: "",
  },
  {
    id: "2.4",
    elementNumber: 2,
    element: EL2,
    title: "El diseño del modelo de funcionamiento del prototipo de la solución con IA, documentado",
    chars: [
      { letter: "a", text: "Funcionalidades clave del prototipo de la solución propuesta" },
      { letter: "b", text: "Datos de entrada requeridos y resultados esperados del componente de IA" },
      { letter: "c", text: "Herramientas y plataformas de IA aplicables al desarrollo del prototipo" },
      { letter: "d", text: "Justificación de la selección de herramientas y plataformas de IA según las necesidades y recursos de la MiPyME" },
      { letter: "e", text: "Flujos de interacción del usuario con el prototipo de la solución" },
      { letter: "f", text: "Arquitectura del prototipo de la solución" },
      { letter: "g", text: "Representación visual y requerimientos de diseño gráfico" },
      { letter: "h", text: "Costos de desarrollo y operación del prototipo de la solución" },
      { letter: "i", text: "Requerimientos técnicos mínimos del prototipo para su operación en la MiPyME" },
      { letter: "j", text: "Consideraciones de protección de datos personales y uso ético de la IA" },
      { letter: "k", text: "Consideraciones de propiedad intelectual aplicables al bien o servicio" },
      { letter: "l", text: "Términos de servicio de las herramientas de IA utilizadas y legislación mexicana de derecho de autor" },
      { letter: "m", text: "Presentación en formato digital o físico, clara y sin errores ortográficos", isForm: true },
    ],
    docFile: null,
    docMeta: SIN_DOC,
    startHint: "",
  },
  // ——— Elemento 3 (E5827): Desarrollar el prototipo ———
  {
    id: "D3.1",
    elementNumber: 3,
    element: EL3,
    title: "Desempeño — Realizar la presentación del prototipo al cliente",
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
    title: "Desempeño — Realizar una prueba funcional del prototipo con un caso de uso con el cliente/usuario",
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
    title: "La documentación del prototipo funcional, desarrollado",
    chars: [
      { letter: "a", text: "Alcances y restricciones del prototipo funcional" },
      { letter: "b", text: "Descripción de la operación del prototipo: datos de entrada y parámetros de uso" },
      { letter: "c", text: "Prompts y ajustes en las herramientas utilizadas para construir el prototipo" },
      { letter: "d", text: "Descripción de los casos de uso del prototipo funcional" },
      { letter: "e", text: "Resultado de las pruebas funcionales y retroalimentación de los casos de uso" },
      { letter: "f", text: "Manual de usuario con las instrucciones de operación del prototipo" },
      { letter: "g", text: "Presentación en formato digital o físico, clara, con estructura profesional y sin errores ortográficos", isForm: true },
    ],
    docFile: null,
    docMeta: SIN_DOC,
    startHint: "",
  },
  {
    id: "3.2",
    elementNumber: 3,
    element: EL3,
    title: "El plan de experimentación, documentado",
    chars: [
      { letter: "a", text: "Al menos tres hipótesis por categoría (adaptabilidad, deseabilidad, factibilidad y viabilidad), seleccionadas por el cliente" },
      { letter: "b", text: "Diseño de las pruebas priorizadas: hipótesis, métricas, criterios de éxito, criticidad, confianza, costo, tiempo, nombre, responsable y duración" },
      { letter: "c", text: "Perfil de los usuarios participantes en las pruebas" },
      { letter: "d", text: "Plan de ejecución de las pruebas: actividad, responsable y temporalidad" },
      { letter: "e", text: "Presentación en formato digital o físico, clara y sin errores ortográficos", isForm: true },
    ],
    docFile: null,
    docMeta: SIN_DOC,
    startHint: "",
  },
  // ——— Elemento 4 (E5828): Validar el prototipo mediante usuarios ———
  {
    id: "D4.1",
    elementNumber: 4,
    element: EL4,
    title: "Desempeño — Presentar los resultados de la validación de las hipótesis priorizadas ante el cliente",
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
    title: "La bitácora de ejecución de pruebas del plan de experimentación, elaborada",
    chars: [
      { letter: "a", text: "Registro cronológico de cada experimento: fecha, duración, perfil del usuario participante y condiciones de prueba" },
      { letter: "b", text: "Hipótesis evaluadas en cada sesión y datos recopilados conforme a las métricas del plan de experimentación" },
      { letter: "c", text: "Observaciones, incidencias técnicas y ajustes realizados durante cada prueba" },
      { letter: "d", text: "Retroalimentación cualitativa del usuario por cada caso de uso probado" },
      { letter: "e", text: "Evidencia documental de las pruebas: capturas de pantalla, registros de interacción, grabaciones o transcripciones" },
      { letter: "f", text: "Presentación en formato digital o físico, clara, con estructura cronológica y sin errores ortográficos", isForm: true },
    ],
    docFile: null,
    docMeta: SIN_DOC,
    startHint: "",
  },
  {
    id: "4.2",
    elementNumber: 4,
    element: EL4,
    title: "El reporte de resultados de validación de las pruebas, elaborado",
    chars: [
      { letter: "a", text: "Perfil de los participantes en las pruebas de validación de las hipótesis" },
      { letter: "b", text: "Resultados obtenidos por cada hipótesis evaluada" },
      { letter: "c", text: "Comparativo de resultados contra los criterios de éxito del plan de experimentación" },
      { letter: "d", text: "Hallazgos de usabilidad, funcionalidad y aceptación del usuario derivados de la bitácora" },
      { letter: "e", text: "Análisis de patrones y tendencias identificados en los datos recopilados" },
      { letter: "f", text: "Presentación en formato digital o físico, clara y sin errores ortográficos", isForm: true },
    ],
    docFile: null,
    docMeta: SIN_DOC,
    startHint: "",
  },
  {
    id: "4.3",
    elementNumber: 4,
    element: EL4,
    title: "La descripción de los resultados obtenidos por cada hipótesis, documentada",
    chars: [
      { letter: "a", text: "Metodología utilizada en la realización de la prueba" },
      { letter: "b", text: "Contexto de la realización de la prueba" },
      { letter: "c", text: "Condiciones de aplicación de las pruebas conforme al plan de experimentación" },
      { letter: "d", text: "Presentación en formato digital o físico, clara, con estructura profesional y sin errores ortográficos", isForm: true },
    ],
    docFile: null,
    docMeta: SIN_DOC,
    startHint: "",
  },
  {
    id: "4.4",
    elementNumber: 4,
    element: EL4,
    title: "El documento de recomendaciones al prototipo/pruebas, elaborado",
    chars: [
      { letter: "a", text: "Recomendaciones de ajuste al prototipo basadas en los hallazgos de validación" },
      { letter: "b", text: "Decisión documentada y justificada de pivoteo, iteración o escalamiento del bien o servicio" },
      { letter: "c", text: "Hoja de ruta: siguientes pasos, responsables y tiempos estimados para la siguiente fase" },
      { letter: "d", text: "Requerimientos técnicos y de recursos para la implementación o escalamiento" },
      { letter: "e", text: "Presentación en formato digital o físico, clara y sin errores ortográficos", isForm: true },
    ],
    docFile: null,
    docMeta: SIN_DOC,
    startHint: "",
  },
];

/** Puntos verificables del EC1835, calculados de la propia plantilla:
    101 características (incisos de productos) + 5 desempeños = 106. */
export const TOTAL_POINTS_1835 = PRODUCTS_1835.reduce(
  (acc, p) => acc + (p.isPerformance ? 1 : p.chars.length),
  0,
);

// ——— Los desempeños del EC1835 según el estándar ———
//
// Enunciado y criterios oficiales de cada desempeño, tal como los
// trae el PDF (secciones DESEMPEÑOS de los elementos 2, 3 y 4; el
// elemento 1 no trae desempeños). Cada desempeño ya es uno de los 106
// puntos y su vista es la guía de observación de los desempeños
// (criterios por marcar, estado y evidencia breve), no un editor de
// documento ni un PDF propio.

export const PERFORMANCES_1835: Record<string, PerformanceInfoDef> = {
  "D2.1": {
    shortTitle: "Facilitar la sesión de ideación de soluciones comerciales con el cliente/usuario",
    statement:
      "Facilita la sesión de ideación de soluciones comerciales de bienes/servicios con el cliente/usuario mediante el uso de la IA:",
    criteria: [
      "Presentándose ante el cliente/usuario al mencionar su nombre completo y su rol como consultor/asesor/desarrollador de soluciones comerciales de bienes y servicios con IA",
      "Presentando el objetivo de la sesión",
      "Presentando al cliente la metodología a utilizar para la ideación de soluciones comerciales de bienes y servicios con IA",
      "Exponiendo los problemas u oportunidades detectadas durante el diagnóstico",
      "Realizando preguntas abiertas que faciliten la generación de ideas",
      "Utilizando las herramientas/plataformas/aplicaciones/prompts para ideación de preguntas",
      "Acordando con los asistentes una pregunta generadora orientada a resolver la necesidad o satisfacer la oportunidad del cliente",
      "Construyendo con los asistentes las primeras ideas orientadas a satisfacer/resolver la necesidad del cliente/usuario al utilizar IA",
      "Ampliando el alcance de la ideación de soluciones mediante el uso de herramientas/plataformas/aplicaciones/prompts",
      "Clasificando verbalmente/por escrito las ideas en categorías de resultados",
      "Seleccionando las ideas que favorezcan una solución orientada a satisfacer la necesidad o resolver el problema del cliente",
    ],
    explain:
      "Este desempeño no se entrega en un documento: se demuestra facilitando la sesión, en vivo, frente al evaluador. Lo que ocurre en ella alimenta dos productos del mismo elemento: el informe del proceso de ideación (2.1) documenta preguntas, técnicas, ideas y herramientas, y la matriz de ideas (2.2) conserva la selección hecha con el cliente.",
    observedIn: ["2.1", "2.2"],
    textPlaceholder:
      "Tu sesión de ideación: fecha, asistentes, pregunta generadora acordada, ideas construidas y evidencia que la respalda…",
    notePlaceholder:
      "Notas / evidencia: registro de la sesión, guion, constancia de la selección de ideas…",
  },
  "D2.2": {
    shortTitle: "Facilitar la sesión de presentación de propuesta del prototipo con el cliente/usuario",
    statement:
      "Facilita la sesión de presentación de propuesta del prototipo con el cliente/usuario:",
    criteria: [
      "Presentando el objetivo de la sesión",
      "Exponiendo las características técnicas y funcionales de la propuesta del prototipo",
      "Validando la propuesta económica del prototipo con el cliente",
      "Solicitando retroalimentación y visto bueno verbal/por escrito por parte del cliente para el desarrollo del prototipo",
    ],
    explain:
      "Es la puerta de paso al desarrollo: sin el visto bueno del cliente en esta sesión no se construye el prototipo. La propuesta que se presenta sale del modelo de negocio (2.3) y del diseño del modelo de funcionamiento (2.4), cuyos costos alimentan la validación económica que aquí se acuerda.",
    observedIn: ["2.3", "2.4"],
    textPlaceholder:
      "Tu sesión de presentación: fecha, propuesta expuesta, validación económica y el visto bueno del cliente…",
    notePlaceholder:
      "Notas / evidencia: constancia del visto bueno (verbal o escrito), registro de la sesión…",
  },
  "D3.1": {
    shortTitle: "Realizar la presentación del prototipo al cliente",
    statement: "Realiza la presentación del prototipo al cliente:",
    criteria: [
      "Describiendo la problemática identificada, la solución propuesta mediante IA y el alcance de la misma",
      "Exponiendo la operación técnica del prototipo y su lógica operativa",
      "Explicando los requerimientos técnicos, herramientas/plataformas de IA utilizadas y condiciones de uso",
      "Presentando los casos de uso dentro del contexto operativo de la MiPyME",
      "Explicando los términos técnicos necesarios para la comprensión del prototipo en lenguaje accesible para el cliente",
      "Planteando preguntas detonadoras respecto al prototipo presentado y respondiendo las dudas que se presenten al solicitar la retroalimentación",
      "Validando la comprensión y el acuerdo del cliente respecto al plan de experimentación, mediante el parafraseo de lo expresado por el cliente y la confirmación verbal de su aceptación",
    ],
    explain:
      "La presentación se demuestra en vivo: el cliente tiene que entender qué se construyó, cómo opera y qué sigue. Su cierre — el acuerdo sobre el plan de experimentación, confirmado por parafraseo — es la puerta de paso a la validación del elemento 4, y la retroalimentación recogida aquí alimenta la documentación del prototipo (3.1).",
    observedIn: ["3.1", "3.2"],
    textPlaceholder:
      "Tu presentación del prototipo: fecha, lo expuesto, dudas del cliente y su aceptación del plan de experimentación…",
    notePlaceholder:
      "Notas / evidencia: registro de la sesión, constancia de la aceptación verbal del plan…",
  },
  "D3.2": {
    shortTitle: "Realizar una prueba funcional del prototipo con un caso de uso con el cliente/usuario",
    statement:
      "Realiza una prueba funcional del prototipo con un caso de uso con el cliente/usuario:",
    criteria: [
      "Aplicando el caso de uso del prototipo de acuerdo con los requerimientos y alcances establecidos en el diseño del modelo de funcionamiento",
      "Registrando los datos de entrada utilizados y los resultados obtenidos en cada prueba",
      "Mencionando el resultado de la comparación de los datos obtenidos con los datos del diseño",
      "Registrando fallas/limitaciones/desviaciones/hallazgos detectados durante las pruebas",
      "Acordando con el cliente los ajustes necesarios al prototipo con base en los hallazgos de la prueba realizada",
    ],
    explain:
      "La prueba se ejecuta contra el diseño del modelo de funcionamiento (2.4): lo que el prototipo hace se compara con lo que el diseño prometió. Sus registros — datos de entrada, resultados, fallas y ajustes acordados — se incorporan a la documentación del prototipo (3.1) como resultados de las pruebas funcionales.",
    observedIn: ["3.1"],
    textPlaceholder:
      "Tu prueba funcional: caso de uso aplicado, datos de entrada, resultados, comparación con el diseño y ajustes acordados…",
    notePlaceholder:
      "Notas / evidencia: registro de la prueba, fallas y hallazgos, acuerdo de ajustes…",
  },
  "D4.1": {
    shortTitle: "Presentar los resultados de la validación de las hipótesis priorizadas ante el cliente",
    statement:
      "Presenta los resultados de la validación de las hipótesis priorizadas ante el cliente:",
    criteria: [
      "Exponiendo el contexto y desarrollo de las pruebas realizadas de acuerdo con el plan de experimentación",
      "Exponiendo los hallazgos de las pruebas realizadas de acuerdo con el plan de experimentación",
      "Presentando las métricas de éxito y su comparación con los criterios definidos en el plan de experimentación",
      "Mostrando la retroalimentación cualitativa y cuantitativa recopilada de los usuarios",
      "Proponiendo los ajustes y mejoras derivados de la validación, priorizados por impacto y factibilidad",
      "Acordando con el cliente/usuario los siguientes pasos para la implementación, iteración/descarte del prototipo",
    ],
    explain:
      "Es el cierre del ciclo: con la evidencia de la bitácora (4.1) y del reporte de resultados (4.2) se decide, junto con el cliente, si el prototipo se implementa, se itera o se descarta. Esa decisión y sus siguientes pasos quedan documentados en el documento de recomendaciones (4.4).",
    observedIn: ["4.2", "4.4"],
    textPlaceholder:
      "Tu presentación de resultados: fecha, hallazgos expuestos, métricas contra criterios y los siguientes pasos acordados…",
    notePlaceholder:
      "Notas / evidencia: registro de la sesión, decisión acordada con el cliente…",
  },
};

// ——— Conocimientos y AHV del EC1835 por elemento ———
//
// Los otros integrantes oficiales de cada elemento, extraídos del
// PDF oficial: Elemento 1: 5 conocimientos + Orden; Elemento 2: 2 +
// Cooperación e Iniciativa; Elemento 3: 4 + Responsabilidad;
// Elemento 4: 4 + Perseverancia. Total: 15 conocimientos y 5 AHV.
// Como en el EC1836, son una GUÍA DE TRABAJO: su avance se cuenta
// APARTE y NO se suma a los 106 puntos oficiales.

export const GUIDE_ITEMS_1835: Record<1 | 2 | 3 | 4, GuideItemDef[]> = {
  1: [
    {
      key: "C1-1",
      kind: "conocimiento",
      title: "Ingeniería de prompts para exploración de oportunidades de negocio",
      level: "Comprensión",
      detail:
        "Componentes estructurales de un prompt efectivo: rol, contexto, instrucción, formato de salida y restricciones · Tipos de prompts según propósito: consulta abierta, análisis comparativo y generación de alternativas · Técnicas de iteración de prompts: refinamiento progresivo, cadena de pensamiento y few-shot con ejemplos sectoriales · Criterios de evaluación de respuestas de IA: pertinencia, factibilidad, coherencia y ausencia de información fabricada",
      explain:
        "Es la herramienta de trabajo de todo el diagnóstico: con prompts bien construidos se explora el mercado, se sintetizan entrevistas y se generan alternativas. Comprenderlo es saber armar el prompt completo — rol, contexto, instrucción, formato y restricciones —, iterarlo con criterio y, sobre todo, evaluar lo que la IA devuelve: una respuesta pertinente y coherente no es lo mismo que una con información fabricada, y distinguirlas es parte del criterio.",
      observedIn: ["1.2", "1.3"],
    },
    {
      key: "C1-2",
      kind: "conocimiento",
      title: "Metodologías de investigación de usuario",
      level: "Comprensión",
      detail:
        "Metodología Jobs To Be Done (JTBD): identificación del trabajo que el usuario intenta resolver mediante un bien o servicio · Técnicas de levantamiento de información: entrevistas estructuradas, observación directa, cuestionarios",
      explain:
        "Investigar al usuario no es preguntarle qué quiere: es descubrir qué trabajo intenta resolver cuando contrata un bien o servicio. La metodología Jobs To Be Done ordena esa mirada — cronología del proceso, fuerzas que empujan y frenan el cambio, narrativa de la necesidad — y las técnicas de levantamiento (entrevista, observación, cuestionario) son las vías para obtenerla de primera mano.",
      observedIn: ["1.1", "1.3"],
    },
    {
      key: "C1-3",
      kind: "conocimiento",
      title: "Protección de datos personales en soluciones de IA para MiPyMEs",
      level: "Comprensión",
      detail:
        "Clasificación de datos en el contexto de la IA: datos sensibles, personales, confidenciales y públicos · Transferencia de datos a terceros mediante herramientas/plataformas de IA generativa: identificación y condiciones · Compatibilidad del aviso de privacidad de la MiPyME con soluciones de IA propuestas · Obligaciones legales de la MiPyME derivadas del uso de herramientas/plataformas de IA generativa conforme a la Ley Federal de Protección de Datos Personales en Posesión de los Particulares (LFPDPPP) · Controles de acceso y autenticación en plataformas de IA",
      explain:
        "Antes de proponer cualquier solución con IA hay que saber qué datos de la MiPyME y de sus clientes van a tocar las herramientas: cuáles son personales o sensibles, cuándo subirlos a una plataforma equivale a transferirlos a un tercero y qué exige la LFPDPPP. En la práctica se traduce en revisar el aviso de privacidad, compartir solo lo necesario y controlar quién accede a cada plataforma y con qué autenticación.",
      observedIn: ["1.1"],
    },
    {
      key: "C1-4",
      kind: "conocimiento",
      title: "Importancia del consentimiento informado para el uso de la información de la empresa",
      level: "Comprensión",
      detail: "",
      explain:
        "Es lo que legitima el levantamiento de información: la empresa comparte sus datos — procesos, cifras, información de su gente — porque entiende para qué se usarán, quién los verá y con qué límites. Comprenderlo es saber explicar ese alcance antes de pedir acceso a nada y dejar constancia del acuerdo, como hace la declaración bajo protesta del reporte inicial.",
      observedIn: ["1.1"],
    },
    {
      key: "C1-5",
      kind: "conocimiento",
      title: "Conocimientos generales de contratación",
      level: "Comprensión",
      detail:
        "Relación de encargo en relación con la información · Responsables de la información de la empresa",
      explain:
        "Toda consultoría descansa en una relación de encargo: alguien encomienda el trabajo y alguien responde por la información que se le confía. Conocer lo general de esa contratación es saber identificar quién es el responsable de la información de la empresa y qué compromisos nacen al recibirla, empezando por el acuerdo de confidencialidad.",
      observedIn: ["1.1"],
    },
    {
      key: "AHV1",
      kind: "ahv",
      title: "Orden",
      detail:
        "La manera en que presenta la información del diagnóstico de forma lógica y comprensible para el usuario.",
      explain:
        "Se reconoce en un diagnóstico que se puede seguir sin esfuerzo: primero la sesión y el contexto, luego el mercado, después las entrevistas y al final la priorización — cada documento en su lugar y cada conclusión apoyada en el documento anterior. Un expediente ordenado es también el que un tercero puede reconstruir sin pedir explicaciones.",
      observedIn: ["1.1", "1.2", "1.3", "1.4"],
    },
  ],
  2: [
    {
      key: "C2-1",
      kind: "conocimiento",
      title: "Metodologías/Técnicas de ideación",
      level: "Comprensión",
      detail: "",
      explain:
        "Idear no es esperar la ocurrencia: hay técnicas estructuradas para generar ideas a partir de un problema priorizado — preguntas generadoras, reformulación, ampliación con apoyo de IA — y para ordenarlas después en categorías de resultados. Comprenderlas es saber elegir la técnica según el momento de la sesión y conducirla con el cliente, no en su lugar.",
      observedIn: ["D2.1", "2.1"],
    },
    {
      key: "C2-2",
      kind: "conocimiento",
      title: "Modelo de negocio: Business Model Canvas, Lean Canvas, propuesta de valor",
      level: "Comprensión",
      detail: "",
      explain:
        "Una idea solo es solución comercial si alguien puede explicar cómo crea, entrega y captura valor: qué propone, a qué segmentos, por qué canales, con qué recursos y actividades, a qué costos y con qué ingresos. El Business Model Canvas y el Lean Canvas son los lienzos para pensarlo completo, y la propuesta de valor — en una frase — es su centro.",
      observedIn: ["2.3"],
    },
    {
      key: "AHV2",
      kind: "ahv",
      title: "Cooperación",
      detail:
        "La manera en que integra las propuestas y retroalimentación del cliente durante el desarrollo de las ideas, el modelo de negocio y el diseño del prototipo.",
      explain:
        "Se observa en que las ideas del cliente no se escuchan por cortesía: entran a la matriz, modifican el modelo de negocio y ajustan el diseño del prototipo, y esa trazabilidad se puede ver. La sesión de presentación de la propuesta — con su retroalimentación y su visto bueno — es donde la cooperación se vuelve decisión.",
      observedIn: ["2.1", "2.2", "2.3", "2.4"],
    },
    {
      key: "AHV3",
      kind: "ahv",
      title: "Iniciativa",
      detail:
        "La manera en que propone alternativas de solución y herramientas adecuadas al cliente y al contexto de la MiPyME.",
      explain:
        "Se reconoce cuando el consultor no se limita a la primera idea ni a la herramienta de moda: propone alternativas, amplía la ideación con la IA y justifica cada herramienta contra las necesidades y los recursos reales de la MiPyME — que es justo lo que el diseño del modelo de funcionamiento exige documentar.",
      observedIn: ["2.1", "2.4"],
    },
  ],
  3: [
    {
      key: "C3-1",
      kind: "conocimiento",
      title: "Concepto y ejemplos: adaptabilidad, deseabilidad, factibilidad y viabilidad",
      level: "Conocimiento",
      detail: "",
      explain:
        "Son las cuatro preguntas que todo experimento debe responder: ¿el usuario se adapta a la solución?, ¿la desea?, ¿podemos construirla? y ¿el negocio se sostiene con ella? Conocer los conceptos — con ejemplos — es lo que permite formular hipótesis en las cuatro categorías, como exige el plan de experimentación, en vez de probar solo lo técnico.",
      observedIn: ["3.2"],
    },
    {
      key: "C3-2",
      kind: "conocimiento",
      title: "Diseño de experimentos de innovación",
      level: "Comprensión",
      detail: "",
      explain:
        "Un experimento de innovación no es «probar a ver qué pasa»: parte de una hipótesis, define métricas y criterios de éxito antes de ejecutar, y pondera criticidad, confianza, costo y tiempo para priorizar qué se prueba primero. Comprender su diseño es lo que separa una validación con evidencia de una demostración con aplausos.",
      observedIn: ["3.2"],
    },
    {
      key: "C3-3",
      kind: "conocimiento",
      title: "Pruebas y verificación del funcionamiento de soluciones tecnológicas",
      level: "Comprensión",
      detail:
        "Tipos de pruebas para verificar el funcionamiento de una solución tecnológica: pruebas de funcionamiento, pruebas de integración y pruebas de uso en condiciones reales",
      explain:
        "Verificar un prototipo tiene niveles: que cada función responda (funcionamiento), que las piezas trabajen juntas (integración) y que todo opere con usuarios y datos del contexto real (uso en condiciones reales). Comprender los tipos es saber qué puede afirmar cada uno — y qué no — cuando se comparan los resultados contra el diseño.",
      observedIn: ["3.1", "D3.2"],
    },
    {
      key: "C3-4",
      kind: "conocimiento",
      title: "Protección de datos en el desarrollo y prueba de prototipos con IA",
      level: "Comprensión",
      detail:
        "Uso de datos anonimizados y sintéticos · Consentimiento informado para pruebas con usuarios y riesgos de fuga de datos en herramientas/plataformas de IA",
      explain:
        "Probar con usuarios no autoriza a exponer sus datos: el prototipo se prueba con datos anonimizados o sintéticos siempre que se pueda, con consentimiento informado cuando participan personas, y con los ojos abiertos al riesgo de fuga cuando los datos entran a herramientas de IA de terceros.",
      observedIn: ["3.1"],
    },
    {
      key: "AHV4",
      kind: "ahv",
      title: "Responsabilidad",
      detail:
        "La manera en que presenta el prototipo funcional y cumple íntegramente con los requisitos de calidad descritos en el diseño del prototipo.",
      explain:
        "Se reconoce en que lo presentado coincide con lo diseñado: el prototipo cumple los requisitos de calidad del modelo de funcionamiento, y cada desviación detectada en las pruebas queda registrada — no escondida — con su ajuste acordado con el cliente.",
      observedIn: ["3.1", "D3.1"],
    },
  ],
  4: [
    {
      key: "C4-1",
      kind: "conocimiento",
      title: "Metodologías de validación de prototipos: pruebas de usabilidad, pruebas A/B, entrevistas de validación, pruebas de conceptos",
      level: "Comprensión",
      detail: "",
      explain:
        "Cada metodología responde una pregunta distinta: la prueba de usabilidad, si el usuario puede operar la solución; la A/B, qué variante funciona mejor; la entrevista de validación, qué significan los resultados para el usuario; la prueba de concepto, si la idea misma se sostiene. Comprenderlas es elegir la que corresponde a cada hipótesis del plan de experimentación.",
      observedIn: ["4.1", "4.2"],
    },
    {
      key: "C4-2",
      kind: "conocimiento",
      title: "Toma de decisiones en experimentación de negocios: iterar, pivotar, perseverar y abandonar",
      level: "Comprensión",
      detail: "",
      explain:
        "Validar no termina en medir: termina en decidir. Iterar ajusta, pivotar cambia el enfoque, perseverar sostiene la ruta y abandonar corta a tiempo — las cuatro son decisiones legítimas si la evidencia las respalda. Comprenderlas es saber qué umbral de evidencia pide cada una y documentar la elegida con su justificación.",
      observedIn: ["4.4"],
    },
    {
      key: "C4-3",
      kind: "conocimiento",
      title: "Métricas de validación: satisfacción del usuario, tasa de adopción, eficiencia operativa, NPS (Net Promoter Score)",
      level: "Comprensión",
      detail: "",
      explain:
        "Son los números con los que una hipótesis se declara validada o no: qué tan satisfecho está el usuario, cuántos adoptan la solución, cuánto mejora la operación y cuántos la recomendarían (NPS). Comprenderlas es definirlas desde el plan de experimentación y compararlas contra los criterios de éxito fijados — no elegir después las que salieron bonitas.",
      observedIn: ["4.2"],
    },
    {
      key: "C4-4",
      kind: "conocimiento",
      title: "Manejo ético y legal de datos de usuarios en experimentación",
      level: "Comprensión",
      detail:
        "Consentimiento informado · Almacenamiento seguro de evidencia · Periodo de retención y eliminación conforme a la LFPDPPP",
      explain:
        "La evidencia de la validación — grabaciones, transcripciones, registros — contiene datos de personas reales: se recaba con consentimiento informado, se almacena de forma segura y se conserva solo el periodo que corresponde, con su eliminación conforme a la LFPDPPP. Experimentar con usuarios no suspende sus derechos.",
      observedIn: ["4.1"],
    },
    {
      key: "AHV5",
      kind: "ahv",
      title: "Perseverancia",
      detail:
        "La manera en que presenta evidencia de los experimentos y el proceso de iteración ante resultados iniciales desfavorables hasta obtener evidencia suficiente para la toma de decisiones.",
      explain:
        "Se reconoce cuando un primer resultado desfavorable no cierra el caso ni se maquilla: se itera, se vuelve a probar y se sigue hasta tener evidencia suficiente para decidir con fundamento — perseverar en la búsqueda de evidencia, no en la idea original.",
      observedIn: ["4.1", "4.2", "4.4"],
    },
  ],
};

// ——— Glosario oficial del EC1835 por elemento ———
//
// Los términos que el estándar define al cierre de cada elemento,
// transcritos del PDF oficial del CONOCER (secciones GLOSARIO de los
// cuatro elementos). Es material de CONSULTA: no se evalúa y no suma
// a ningún avance.

export const GLOSSARIES_1835: Record<1 | 2 | 3 | 4, GlossaryTermDef[]> = {
  1: [
    { key: "G1-1", term: "Análisis de causa raíz", definition: "Se refiere al método de análisis que busca identificar las causas fundamentales de un problema, evitando enfocarse solo en sus efectos." },
    { key: "G1-2", term: "Árbol de problema o causa-efecto", definition: "Se refiere a la herramienta visual que organiza problema central, causas y efectos, permitiendo comprender la relación entre los factores que originan una situación." },
    { key: "G1-3", term: "Contexto de aparición", definition: "Se refiere a las condiciones específicas en las que surge un problema u oportunidad, incluyendo el momento, el lugar y las circunstancias que lo provocan o lo hacen evidente." },
    { key: "G1-4", term: "Cronología del proceso", definition: "Se refiere a la secuencia de etapas que describe cómo el usuario identifica, decide, ejecuta y evalúa la solución de un problema o necesidad." },
    { key: "G1-5", term: "Cuatro fuerzas del progreso", definition: "Se refiere a las fuerzas que influyen en la decisión: Push (insatisfacción con la situación actual), Pull (atracción hacia una nueva solución), Anxiety (miedos o incertidumbre ante el cambio) y Habit (inercia o hábitos que mantienen la solución actual)." },
    { key: "G1-6", term: "Entrevista a usuario", definition: "Se refiere a una técnica cualitativa de investigación que consiste en conversar de forma estructurada o semiestructurada con usuarios, clientes o partes interesadas para comprender sus necesidades, experiencias, problemas y comportamientos en relación con un bien, servicio o proceso." },
    { key: "G1-7", term: "Hallazgos", definition: "Se refiere a las conclusiones relevantes obtenidas del análisis de entrevistas y datos de usuarios que revelan patrones de comportamiento, necesidades o problemas importantes. También conocidos como Insights." },
    { key: "G1-8", term: "Herramientas de análisis con IA", definition: "Se refiere a las aplicaciones o sistemas que utilizan algoritmos de IA para analizar, interpretar o sintetizar información, apoyando la identificación de patrones, hallazgos o hipótesis a partir de datos cualitativos o cuantitativos. Por ejemplo: síntesis automática de entrevistas, moderadores de IA o usuarios sintéticos para la exploración de hipótesis. Entendiendo que los usuarios sintéticos son perfiles simulados generados mediante IA que replican comportamientos, preferencias o respuestas de usuarios reales para explorar hipótesis o escenarios de investigación." },
    { key: "G1-9", term: "Hipótesis", definition: "Se refiere a la afirmación verificable que propone una relación causal entre una variable y un resultado esperado, y que se valida mediante pruebas o experimentación con datos." },
    { key: "G1-10", term: "Inteligencia Artificial (IA)", definition: "Se refiere a sistemas computacionales capaces de realizar tareas que normalmente requieren inteligencia humana." },
    { key: "G1-11", term: "Macroentorno", definition: "Se refiere al conjunto de factores externos (económicos, tecnológicos, sociales, regulatorios y culturales) que influyen en el mercado y en el desempeño de una empresa." },
    { key: "G1-12", term: "MiPyME", definition: "Siglas de Micro, Pequeña y Mediana Empresa; son unidades económicas que se dedican a actividades comerciales, industriales o de servicios, y que cumplen con los rangos de estratificación (personal y ventas) establecidos por la Secretaría de Economía." },
    { key: "G1-13", term: "Narrativa de necesidad", definition: "Se refiere a la descripción del contexto en el que surge una necesidad del usuario, se utilizan técnicas como Job Story en donde utiliza la estructura: Cuando… quiero… para poder…, permitiendo comprender la motivación detrás de su comportamiento." },
    { key: "G1-14", term: "Prompt", definition: "Se refiere a la instrucción o conjunto de instrucciones que se proporcionan a una herramienta de IA generativa para obtener un resultado específico." },
    { key: "G1-15", term: "Propósito de uso", definition: "Se refiere al enfoque de innovación que busca identificar el trabajo o progreso que una persona intenta lograr al utilizar un bien o servicio, centrado en el resultado esperado más que en sus características. Se utiliza en enfoques como el Jobs To Be Done framework." },
    { key: "G1-16", term: "Sentencia del problema", definition: "Se refiere a la formulación sintética que describe el origen de un problema u oportunidad, el perfil del afectado, el contexto en que aparece y el mecanismo de resolución vigente." },
    { key: "G1-17", term: "Usuario/Persona", definition: "Se refiere a la representación del tipo de usuario objetivo basada en información real de entrevistas o investigación, que describe características, contexto, motivaciones, objetivos y problemas del usuario." },
    { key: "G1-18", term: "Usuarios sintéticos", definition: "Se refiere a los perfiles simulados generados mediante IA que replican comportamientos, preferencias o respuestas de usuarios reales para explorar hipótesis o escenarios de investigación." },
  ],
  2: [
    { key: "G2-1", term: "Arquitectura del prototipo", definition: "Se refiere a la estructura técnica que describe los componentes, flujos de datos, integraciones y lógica de funcionamiento de una solución tecnológica propuesta." },
    { key: "G2-2", term: "Flujo de interacción", definition: "Se refiere a la secuencia de pasos que describe cómo el usuario interactúa con el prototipo o solución, desde el inicio hasta la obtención del resultado esperado." },
    { key: "G2-3", term: "Ideación", definition: "Se refiere al proceso creativo y estructurado de generación de ideas orientadas a resolver un problema o aprovechar una oportunidad identificada." },
    { key: "G2-4", term: "Modelo de negocio", definition: "Se refiere a la representación de cómo una empresa crea, entrega y captura valor, incluyendo su propuesta de valor, segmentos de clientes, canales, fuentes de ingresos, recursos y actividades clave." },
    { key: "G2-5", term: "Pregunta generadora", definition: "Se refiere a la formulación de preguntas abiertas diseñadas para estimular la generación de ideas y explorar posibles soluciones a un problema o necesidad identificada." },
    { key: "G2-6", term: "Propuesta de valor", definition: "Se refiere a la descripción del beneficio diferenciado que un bien o servicio ofrece al cliente, explicando por qué debería elegirlo sobre las alternativas." },
    { key: "G2-7", term: "Prototipo", definition: "Se refiere a la versión preliminar de un bien o servicio que permite visualizar, probar y validar una solución antes de su desarrollo completo o lanzamiento al mercado." },
  ],
  3: [
    { key: "G3-1", term: "Anonimizados", definition: "Se refiere a los datos personales que han sido sometidos a un proceso irreversible mediante el cual no pueden asociarse a una persona identificada o identificable, ni permiten su re-identificación." },
    { key: "G3-2", term: "Caso de uso", definition: "Se refiere al escenario específico que describe cómo un usuario interactúa con una solución tecnológica para cumplir un objetivo dentro del contexto operativo de la empresa." },
    { key: "G3-3", term: "Lógica operativa", definition: "Se refiere a la secuencia de reglas, condiciones y procesos que determinan cómo funciona internamente un prototipo o solución tecnológica para producir los resultados esperados." },
    { key: "G3-4", term: "Manual de usuario", definition: "Se refiere al documento que contiene las instrucciones de operación de una herramienta o solución, describiendo paso a paso cómo utilizarla correctamente." },
    { key: "G3-5", term: "Métricas", definition: "Se refiere a las medidas cuantitativas definidas para evaluar el desempeño, resultado o impacto de una prueba o solución tecnológica." },
    { key: "G3-6", term: "Plan de experimentación", definition: "Se refiere al documento que define las hipótesis a validar, las pruebas a realizar, las métricas de éxito, los perfiles de usuarios participantes y el cronograma de ejecución." },
    { key: "G3-7", term: "Prototipo funcional", definition: "Se refiere a la versión operativa de una solución que permite demostrar su funcionamiento en condiciones reales o simuladas, incluyendo datos de entrada, procesamiento y resultados." },
    { key: "G3-8", term: "Prueba funcional", definition: "Se refiere a la verificación controlada del correcto funcionamiento de un prototipo o solución tecnológica, comparando los resultados obtenidos con los resultados esperados según su diseño." },
  ],
  4: [
    { key: "G4-1", term: "Bitácora", definition: "Se refiere al registro cronológico y detallado de las actividades, observaciones e incidencias ocurridas durante la ejecución de pruebas o experimentos." },
    { key: "G4-2", term: "Escalamiento", definition: "Se refiere al proceso de expandir el alcance, capacidad o cobertura de una solución validada para su implementación a mayor escala dentro de la organización o el mercado." },
    { key: "G4-3", term: "Hoja de ruta", definition: "Se refiere al plan que define las etapas, actividades, responsables y tiempos estimados para la siguiente fase de desarrollo, implementación o escalamiento de una solución." },
    { key: "G4-4", term: "Iterar", definition: "Se refiere al proceso de realizar ajustes y mejoras sucesivas a un prototipo o solución con base en los resultados obtenidos en pruebas de validación." },
    { key: "G4-5", term: "Pivotar", definition: "Se refiere a la decisión estratégica de cambiar significativamente el enfoque, modelo o funcionalidad de un bien o servicio cuando los resultados de validación indican que la propuesta original no cumple con los criterios de éxito." },
    { key: "G4-6", term: "Usabilidad", definition: "Se refiere al grado en que un bien o solución puede ser utilizado por los usuarios de manera efectiva, eficiente y satisfactoria en su contexto de uso." },
    { key: "G4-7", term: "Validación", definition: "Se refiere al proceso de comprobar que una solución cumple con las necesidades del usuario y los criterios de éxito definidos, mediante pruebas con usuarios reales." },
  ],
};
