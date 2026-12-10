// Catálogo EC1830 — estructura del estándar según su PDF oficial del
// CONOCER (15 pp., versión 08, aprobado el 24-sep-2026), versionado en
// el workspace (~/workspace/ec1836-visor-plantilla/estandar-ec1830/
// estandar-ec1830.txt, extracción del PDF oficial; conteos cotejados
// en extraccion-fiel-ec1830.md de esa misma carpeta). De ese PDF salen
// TODO lo de este archivo: los 3 elementos (E5809–E5811), sus 12
// productos con los incisos oficiales convertidos en características,
// sus 4 desempeños (con sus criterios oficiales), los 14 conocimientos
// y las 5 AHV por elemento, y los glosarios oficiales por elemento.
//
// Modelo de puntos (el mismo del EC1835/EC1836, derivado de la propia
// plantilla): cada inciso oficial de un producto es una característica
// verificable (72 en total) y cada desempeño es un punto verificable
// (4 en total): 76 puntos.
//
// Características DE FORMA (el criterio aplicado en EC1835/EC1836):
// los incisos de presentación del documento («Se presenta en
// formato… sin errores ortográficos») y los de firma/VoBo que cierran
// el documento: 1.1-g, 1.7-f, 1.7-h, 2.2-i, 2.3-f, 3.1-e, 3.2-f y
// 3.2-g. El 1.7-g (el acuerdo de confidencialidad firmado como
// componente de la propuesta integrada) NO es de forma, igual que el
// 1.1-i del EC1835.
//
// SIN capa de ejemplo: el EC1830 no tiene ejemplo cargado. La columna
// izquierda de cada característica muestra solo los Requerimientos
// (requirements1830.ts). SIN meta de acreditación: el PDF no la trae
// (vive en el instrumento de evaluación), así que el estándar no
// declara goalPct y la barra de avance no dibuja marca de meta.

import type {
GlossaryTermDef,
GuideItemDef,
PerformanceInfoDef,
ProductDef,
} from "./catalog";

const EL1 = "Elemento 1 · Planear soluciones de Inteligencia Artificial alineadas a la MiPyME";
const EL2 = "Elemento 2 · Adoptar soluciones de Inteligencia Artificial en el entorno de la MiPyME";
const EL3 = "Elemento 3 · Evaluar resultados e impacto de la adopción de soluciones de Inteligencia Artificial en la MiPyME";

const SIN_DOC: [string, string][] = [];

export const PRODUCTS_1830: ProductDef[] = [
  // ——— Elemento 1 (E5809): Planear soluciones de Inteligencia
  // Artificial alineadas a la MiPyME ———
  {
    id: "D1.1",
    elementNumber: 1,
    element: EL1,
    title: "Desempeño — Presentar la propuesta final de adopción de soluciones de IA",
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
    title: "El reporte de evaluación inicial de la MiPyME, elaborado",
    chars: [
      { letter: "a", text: "Perfil empresarial: nombre comercial/razón social, giro y número de empleados" },
      { letter: "b", text: "Ubicación, correo electrónico, teléfono y nombre de la persona de contacto de la MiPyME" },
      { letter: "c", text: "Antecedentes y resultados de las acciones de mejora tecnológica aplicadas previamente por el cliente" },
      { letter: "d", text: "Áreas de mejora y problemas a resolver desde la perspectiva del representante de la MiPyME, y su antigüedad" },
      { letter: "e", text: "Objetivos, indicadores de impacto operativo y metas" },
      { letter: "f", text: "Recursos, tiempos y entregas esperadas de acuerdo con el alcance planteado" },
      { letter: "g", text: "Presentación en formato digital o físico, sin errores ortográficos", isForm: true },
    ],
    docFile: null,
    docMeta: SIN_DOC,
    startHint: "",
  },
  {
    id: "1.2",
    elementNumber: 1,
    element: EL1,
    title: "El informe de disponibilidad y calidad de los datos de la MiPyME, elaborado",
    chars: [
      { letter: "a", text: "Fuentes de información existentes en los procesos operativos" },
      { letter: "b", text: "Información requerida completa y disponible en tiempo y forma" },
      { letter: "c", text: "Necesidades de optimización y estructuración de los datos existentes previas a la adopción" },
      { letter: "d", text: "Hallazgos detectados en la disponibilidad y calidad de los datos" },
    ],
    docFile: null,
    docMeta: SIN_DOC,
    startHint: "",
  },
  {
    id: "1.3",
    elementNumber: 1,
    element: EL1,
    title: "El informe de diagnóstico de procesos, actividades y áreas de trabajo, acordado",
    chars: [
      { letter: "a", text: "Mapa de los procesos analizados" },
      { letter: "b", text: "Clasificación de los procesos por área funcional" },
      { letter: "c", text: "Cuellos de botella y principales puntos de dolor identificados" },
      { letter: "d", text: "Resistencias al cambio detectadas durante el diagnóstico" },
    ],
    docFile: null,
    docMeta: SIN_DOC,
    startHint: "",
  },
  {
    id: "1.4",
    elementNumber: 1,
    element: EL1,
    title: "El reporte de madurez digital y disposición al cambio, elaborado",
    chars: [
      { letter: "a", text: "Descripción de la metodología y las herramientas utilizadas" },
      { letter: "b", text: "Resultados del test de madurez digital y disposición al cambio aplicado" },
      { letter: "c", text: "Descripción del nivel de madurez digital por dimensión evaluada" },
      { letter: "d", text: "Comentarios sobre la disposición al cambio por parte del personal" },
      { letter: "e", text: "Soluciones de IA recomendadas con base en los resultados obtenidos" },
      { letter: "f", text: "Tablero base de indicadores para el seguimiento de la transformación digital" },
    ],
    docFile: null,
    docMeta: SIN_DOC,
    startHint: "",
  },
  {
    id: "1.5",
    elementNumber: 1,
    element: EL1,
    title: "La matriz de impacto, viabilidad y esfuerzo, propuesta",
    chars: [
      { letter: "a", text: "Listado de las soluciones de IA que mejor se interrelacionan respecto del impacto, la viabilidad y el esfuerzo en los procesos" },
      { letter: "b", text: "Priorización de las oportunidades de soluciones de IA" },
      { letter: "c", text: "Beneficios esperados para la MiPyME y viabilidad de la adopción" },
    ],
    docFile: null,
    docMeta: SIN_DOC,
    startHint: "",
  },
  {
    id: "1.6",
    elementNumber: 1,
    element: EL1,
    title: "La hoja de ruta de adopción de soluciones de IA, elaborada",
    chars: [
      { letter: "a", text: "Listado de las soluciones de IA seleccionadas para la MiPyME" },
      { letter: "b", text: "Mejoras en la operación de los procesos con la solución de IA, descritas" },
      { letter: "c", text: "Fases y etapas de adopción del proyecto" },
      { letter: "d", text: "Actividades y responsables de cada etapa" },
      { letter: "e", text: "Cronograma con las actividades de adopción para cada etapa del proyecto" },
      { letter: "f", text: "Recursos tecnológicos, humanos y financieros requeridos" },
      { letter: "g", text: "Indicadores de impacto operativo para evaluar el avance de la adopción y dar seguimiento al proyecto" },
    ],
    docFile: null,
    docMeta: SIN_DOC,
    startHint: "",
  },
  {
    id: "1.7",
    elementNumber: 1,
    element: EL1,
    title: "La propuesta final de adopción de soluciones de IA, integrada",
    chars: [
      { letter: "a", text: "Informe de diagnóstico de procesos, actividades y áreas de trabajo" },
      { letter: "b", text: "Reporte de madurez digital y disposición al cambio" },
      { letter: "c", text: "Matriz de impacto, viabilidad y esfuerzo" },
      { letter: "d", text: "Hoja de ruta de adopción de soluciones de IA, con cronograma, actividades y áreas de trabajo" },
      { letter: "e", text: "Propuesta económica de consultoría, con la aplicación del diagnóstico y del test de madurez digital y disposición al cambio" },
      { letter: "f", text: "Evidencia escrita o digital del visto bueno de la persona responsable de la MiPyME", isForm: true },
      { letter: "g", text: "Acuerdo de confidencialidad firmado por ambas partes" },
      { letter: "h", text: "Presentación en formato digital o físico, con redacción clara y sin errores ortográficos", isForm: true },
    ],
    docFile: null,
    docMeta: SIN_DOC,
    startHint: "",
  },
  // ——— Elemento 2 (E5810): Adoptar soluciones de Inteligencia
  // Artificial en el entorno de la MiPyME ———
  {
    id: "D2.1",
    elementNumber: 2,
    element: EL2,
    title: "Desempeño — Presentar las soluciones de IA implementadas al representante/responsable del proceso de la MiPyME",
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
    title: "Desempeño — Capacitar al personal de la MiPyME en el uso de las soluciones de IA",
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
    title: "Las soluciones de IA en la operación, implementadas",
    chars: [
      { letter: "a", text: "Configuradas en el entorno tecnológico de la MiPyME conforme al plan de adopción definido" },
      { letter: "b", text: "Operan en al menos un proceso administrativo, operativo o comercial del negocio" },
      { letter: "c", text: "Descripción del caso de uso para el cual fueron implementadas" },
      { letter: "d", text: "Evidencia de mejora en el funcionamiento, en condiciones reales de operación" },
      { letter: "e", text: "Herramientas y plataformas de IA utilizadas, especificadas" },
      { letter: "f", text: "Nombre del usuario responsable de la operación dentro de la MiPyME" },
    ],
    docFile: null,
    docMeta: SIN_DOC,
    startHint: "",
  },
  {
    id: "2.2",
    elementNumber: 2,
    element: EL2,
    title: "El informe técnico de configuración de las soluciones de IA, elaborado",
    chars: [
      { letter: "a", text: "Descripción de las herramientas y plataformas de IA configuradas y su propósito en los procesos de la MiPyME" },
      { letter: "b", text: "Parámetros de configuración aplicados en cada herramienta de IA" },
      { letter: "c", text: "Integraciones realizadas con los sistemas, plataformas o procesos existentes de la MiPyME" },
      { letter: "d", text: "Requisitos técnicos necesarios para el funcionamiento de las soluciones implementadas" },
      { letter: "e", text: "Elementos de ciberseguridad considerados para la operación, y leyes y normas aplicables" },
      { letter: "f", text: "Accesos y permisos configurados para los usuarios que operan las soluciones" },
      { letter: "g", text: "Resultados de las pruebas funcionales ejecutadas: funcionamiento, integración y uso en condiciones reales" },
      { letter: "h", text: "Indicadores de impacto operativo obtenidos durante la fase de pruebas" },
      { letter: "i", text: "Presentación en formato digital, con redacción clara y sin errores ortográficos", isForm: true },
    ],
    docFile: null,
    docMeta: SIN_DOC,
    startHint: "",
  },
  {
    id: "2.3",
    elementNumber: 2,
    element: EL2,
    title: "El material de capacitación para la adopción de soluciones de IA, elaborado",
    chars: [
      { letter: "a", text: "Instrucciones paso a paso para operar cada herramienta de IA implementada" },
      { letter: "b", text: "Ejemplos de uso aplicados al contexto específico de la MiPyME" },
      { letter: "c", text: "Prompts o instrucciones recomendadas para cada herramienta de IA" },
      { letter: "d", text: "Buenas prácticas de uso y acciones a realizar ante errores frecuentes en la operación" },
      { letter: "e", text: "Adaptado al nivel de alfabetización digital del personal capacitado" },
      { letter: "f", text: "Presentación en formato digital, accesible y comprensible para el personal de la MiPyME", isForm: true },
    ],
    docFile: null,
    docMeta: SIN_DOC,
    startHint: "",
  },
  // ——— Elemento 3 (E5811): Evaluar resultados e impacto de la
  // adopción de soluciones de Inteligencia Artificial ———
  {
    id: "D3.1",
    elementNumber: 3,
    element: EL3,
    title: "Desempeño — Presentar los resultados de la adopción de soluciones de IA ante el emprendedor/responsables del proceso",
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
    title: "El reporte de evaluación de resultados de la adopción de soluciones de IA, elaborado",
    chars: [
      { letter: "a", text: "Comparación de los indicadores de impacto operativo antes y después de la adopción, con la eficiencia lograda y el retorno de inversión" },
      { letter: "b", text: "Resultados y hallazgos cualitativos en los procesos intervenidos" },
      { letter: "c", text: "Registro de incidencias presentadas durante la operación y acciones correctivas aplicadas" },
      { letter: "d", text: "Nivel de adopción de las soluciones de IA por parte del personal de la MiPyME, descrito" },
      { letter: "e", text: "Presentación en formato digital o físico, con redacción clara y sin errores ortográficos", isForm: true },
    ],
    docFile: null,
    docMeta: SIN_DOC,
    startHint: "",
  },
  {
    id: "3.2",
    elementNumber: 3,
    element: EL3,
    title: "El acta de cierre del proyecto de adopción de soluciones de IA, documentada",
    chars: [
      { letter: "a", text: "Resumen ejecutivo del proyecto: alcance, objetivos y resultados obtenidos" },
      { letter: "b", text: "Listado de las soluciones de IA implementadas y su estado operativo al cierre" },
      { letter: "c", text: "Lecciones aprendidas durante el proyecto de adopción" },
      { letter: "d", text: "Compromisos pendientes y próximos pasos acordados entre ambas partes" },
      { letter: "e", text: "Datos de contacto — nombre, correo y teléfono — para el soporte técnico en incidencias futuras" },
      { letter: "f", text: "Nombre completo y firmas del consultor y del representante de la MiPyME", isForm: true },
      { letter: "g", text: "Presentación en formato digital o físico, sin errores ortográficos", isForm: true },
    ],
    docFile: null,
    docMeta: SIN_DOC,
    startHint: "",
  },
];

/** Puntos verificables del EC1830, calculados de la propia plantilla:
    72 características (incisos de productos) + 4 desempeños = 76. */
export const TOTAL_POINTS_1830 = PRODUCTS_1830.reduce(
  (acc, p) => acc + (p.isPerformance ? 1 : p.chars.length),
  0,
);

// ——— Los desempeños del EC1830 según el estándar ———
//
// Enunciado y criterios oficiales de cada desempeño, tal como los trae
// el PDF (secciones DESEMPEÑOS de los tres elementos). Cada desempeño
// ya es uno de los 76 puntos y su vista es la guía de observación de
// los desempeños (criterios por marcar, estado y evidencia breve), no
// un editor de documento ni un PDF propio.

export const PERFORMANCES_1830: Record<string, PerformanceInfoDef> = {
  "D1.1": {
    shortTitle: "Presentar la propuesta final de adopción de soluciones de IA",
    statement:
      "Presenta la propuesta final de adopción de soluciones de IA:",
    criteria: [
      "Exponiendo el contexto de la MiPyME y el resultado del diagnóstico, especificando la principal situación a resolver por medio de la adopción de la(s) solución(es) de IA",
      "Explicando las soluciones de IA recomendadas en función de la(s) área(s) de mejora identificadas con las partes involucradas",
      "Mostrando los pasos a seguir y la secuencia de las actividades por realizar, con base en la hoja de ruta de adopción propuesta",
      "Explicando los costos y beneficios de la propuesta económica del proyecto",
      "Atendiendo las dudas presentadas por el representante de la MiPyME acerca del alcance y tiempos de adopción",
    ],
    explain:
      "Este desempeño no se entrega en un documento: se demuestra presentando la propuesta, en vivo, frente al evaluador. La propuesta que se presenta es la integrada en el producto 1.7 — diagnóstico, madurez, matriz, hoja de ruta y propuesta económica — y su cierre natural es el visto bueno del responsable de la MiPyME que ese mismo producto pide como evidencia.",
    observedIn: ["1.7"],
    textPlaceholder:
      "Tu presentación de la propuesta: fecha, asistentes, lo expuesto y las dudas atendidas…",
    notePlaceholder:
      "Notas / evidencia: registro de la presentación, constancia del visto bueno…",
  },
  "D2.1": {
    shortTitle: "Presentar las soluciones de IA implementadas al representante/responsable del proceso",
    statement:
      "Presenta al representante/s/responsable/s del proceso de la MiPyME, las soluciones de IA implementadas:",
    criteria: [
      "Explicando el funcionamiento de las soluciones implementadas en los procesos de la MiPyME",
      "Describiendo los casos de uso y beneficios operativos de las soluciones implementadas",
      "Demostrando el funcionamiento de las soluciones en el entorno real de operación",
      "Explicando las recomendaciones para el uso adecuado y continuidad de las soluciones",
      "Preguntando si existen comentarios/solicitando retroalimentación al representante/responsables del proceso",
    ],
    explain:
      "La presentación se demuestra en el entorno real de operación, no con diapositivas: la solución funcionando en el proceso de la MiPyME. Lo presentado sale de las soluciones implementadas (2.1) y su detalle técnico vive en el informe de configuración (2.2); la retroalimentación recogida aquí ajusta la configuración antes de capacitar.",
    observedIn: ["2.1", "2.2"],
    textPlaceholder:
      "Tu presentación de las soluciones: fecha, lo demostrado en el entorno real y la retroalimentación recibida…",
    notePlaceholder:
      "Notas / evidencia: registro de la sesión, constancia de la demostración…",
  },
  "D2.2": {
    shortTitle: "Capacitar al personal de la MiPyME en el uso de las soluciones de IA",
    statement:
      "Capacita al personal de la MiPyME en el uso de la(s) solución(es) de IA:",
    criteria: [
      "Presentando las herramientas/plataformas de IA implementadas y su relación con los procesos de la MiPyME",
      "Explicando la utilidad de cada herramienta en el contexto operativo de la MiPyME con ejercicios prácticos/casos de uso aplicados",
      "Sensibilizando al personal acerca de los beneficios, alcance y buenas prácticas de uso de la IA en las actividades del negocio de la MiPyME",
      "Solicitándole que ejecute de manera autónoma el proceso con la/s herramientas/plataformas de IA",
      "Resolviendo dudas del personal acerca del uso de las herramientas/plataformas de IA",
      "Confirmando la comprensión del personal de la MiPyME al aplicar los ejercicios prácticos",
    ],
    explain:
      "Capacitar no es mostrar la herramienta: es lograr que el personal ejecute el proceso de manera autónoma y confirmar su comprensión con ejercicios prácticos. El material de capacitación (2.3) es el soporte de esta sesión: instrucciones paso a paso, ejemplos del propio negocio y los prompts recomendados.",
    observedIn: ["2.3"],
    textPlaceholder:
      "Tu capacitación: fecha, asistentes, ejercicios aplicados y cómo confirmaste la comprensión…",
    notePlaceholder:
      "Notas / evidencia: lista de asistencia, ejercicios aplicados, constancia de la sesión…",
  },
  "D3.1": {
    shortTitle: "Presentar los resultados de la adopción de soluciones de IA",
    statement:
      "Presenta los resultados de la adopción de soluciones de IA ante el emprendedor/responsables del proceso de la MiPyME:",
    criteria: [
      "Mostrando la comparación de los indicadores de impacto operativo antes y después de la adopción de las soluciones de IA",
      "Explicando los resultados obtenidos con relación a los objetivos definidos en la hoja de ruta de adopción",
      "Describiendo el retorno de inversión estimado de las soluciones implementadas",
      "Exponiendo las mejoras operativas logradas en los procesos donde se implementaron las soluciones",
      "Señalando las incidencias presentadas durante la operación y las acciones correctivas aplicadas",
      "Proponiendo las recomendaciones de mejora continua y optimización de las soluciones implementadas",
      "Obteniendo la retroalimentación del emprendedor/responsables del proceso acerca de los resultados obtenidos",
      "Obteniendo de manera verbal/escrita la conformidad del emprendedor respecto a los resultados de la adopción",
    ],
    explain:
      "Es el cierre del ciclo: los resultados se presentan contra lo prometido en la hoja de ruta (1.6), con la comparación de indicadores del reporte de evaluación (3.1). La conformidad del emprendedor que aquí se obtiene es la que el acta de cierre (3.2) documenta con firmas.",
    observedIn: ["3.1", "3.2"],
    textPlaceholder:
      "Tu presentación de resultados: fecha, indicadores comparados y la conformidad obtenida…",
    notePlaceholder:
      "Notas / evidencia: registro de la sesión, constancia de la conformidad…",
  },
};

// ——— Conocimientos y AHV del EC1830 por elemento ———
//
// Los otros integrantes oficiales de cada elemento: título y nivel de
// cada conocimiento (con los temas que el estándar enumera, cuando los
// trae) y nombre y definición oficial de cada AHV, transcritos del PDF
// oficial del CONOCER. La explicación práctica («explain») es
// redacción propia de este Space, no texto del PDF; «Se observa en»
// deriva de la estructura del propio estándar.

export const GUIDE_ITEMS_1830: Record<1 | 2 | 3 | 4, GuideItemDef[]> = {
  1: [
    {
      key: "C1-1",
      kind: "conocimiento",
      title: "Principios de cambio organizacional en la transformación digital",
      level: "Comprensión",
      detail: "",
      explain:
        "Adoptar IA no es instalar herramientas: es mover hábitos, roles y rutinas de personas que ya trabajan de otra manera. Comprender los principios del cambio organizacional es lo que permite leer las resistencias que el diagnóstico (1.3) debe detectar y anticipar, desde la planeación, cómo se acompaña a la MiPyME para que la adopción no se quede en el papel.",
      observedIn: ["1.3", "1.4"],
    },
    {
      key: "C1-2",
      kind: "conocimiento",
      title: "Formulación de indicadores",
      level: "Aplicación",
      detail: "",
      explain:
        "Un indicador bien formulado dice qué se mide, contra qué base y para decidir qué. Aplicarlo es construir los indicadores de impacto operativo que nacen en la evaluación inicial (1.1), se ordenan en el tablero base (1.4), viajan en la hoja de ruta (1.6) y al final permiten comparar el antes y el después (3.1): si el indicador está mal formulado al inicio, la evaluación del cierre no tiene contra qué comparar.",
      observedIn: ["1.1", "1.4", "1.6", "3.1"],
    },
    {
      key: "C1-3",
      kind: "conocimiento",
      title: "Ingeniería de prompts",
      level: "Aplicación",
      detail:
        "Técnicas de Prompt estructurado (Few-shot, Chain-of-thought) · Roles y contextos en la interacción con LLMs · Optimización de instrucciones para resultados empresariales",
      explain:
        "La calidad de lo que una herramienta de IA entrega depende de cómo se le pide: estructura, rol, contexto y ejemplos cambian el resultado. Aplicar ingeniería de prompts es lo que el consultor hace al trabajar con la MiPyME y lo que después le transfiere en el material de capacitación (2.3), donde los prompts recomendados quedan escritos para que el personal los reuse sin depender del consultor.",
      observedIn: ["2.3"],
    },
    {
      key: "C1-4",
      kind: "conocimiento",
      title: "Herramientas/plataformas de IA disponibles",
      level: "Aplicación",
      detail:
        "Aplicaciones en procesos empresariales · Modelos LLM locales/pago",
      explain:
        "Recomendar una solución exige conocer el abanico real: qué herramientas existen, qué procesos empresariales cubren y cuándo conviene un modelo local frente a uno de pago. Ese conocimiento alimenta la matriz de impacto, viabilidad y esfuerzo (1.5) y se concreta en las soluciones que el elemento 2 implementa y configura.",
      observedIn: ["1.5", "2.1", "2.2"],
    },
    {
      key: "C1-5",
      kind: "conocimiento",
      title: "Principios de ética y uso responsable de IA",
      level: "Comprensión",
      detail:
        "Sesgos algorítmicos, transparencia en la toma de decisiones automatizadas e impacto social · Anonimización de datos sensibles",
      explain:
        "Una solución puede funcionar y aun así dañar: reproducir sesgos, decidir sin transparencia o exponer datos sensibles. Comprender estos principios es el filtro con el que se evalúa cada solución recomendada, y se vuelve operativo en la anonimización de datos y en los elementos de ciberseguridad que el informe de configuración (2.2) debe declarar.",
      observedIn: ["1.7", "2.2"],
    },
    {
      key: "C1-6",
      kind: "conocimiento",
      title: "Protección de datos personales en soluciones de IA para MiPyMEs",
      level: "Comprensión",
      detail:
        "Clasificación de datos en el contexto de IA: personales, sensibles y no personales · Transferencia de datos a terceros mediante herramientas de IA generativa: identificación y condiciones · Compatibilidad del aviso de privacidad de la MiPyME con soluciones de IA propuestas · Obligaciones legales de la MiPyME derivadas del uso de herramientas de IA generativa conforme a la LFPDPPP · Controles de acceso y autenticación en plataformas de IA",
      explain:
        "Cada dato de la MiPyME que entra a una herramienta de IA es una transferencia con consecuencias legales. Comprender la clasificación de datos, las condiciones de transferencia y las obligaciones de la LFPDPPP es lo que sostiene el acuerdo de confidencialidad de la propuesta (1.7), los accesos configurados (2.2) y la revisión de disponibilidad y calidad de datos (1.2) antes de adoptar nada.",
      observedIn: ["1.2", "1.7", "2.2"],
    },
    {
      key: "C1-7",
      kind: "conocimiento",
      title: "Limitaciones y riesgos de la IA aplicada a MiPyMEs",
      level: "Comprensión",
      detail:
        "Alucinaciones en IA generativa, dependencia tecnológica, costos recurrentes y necesidad de supervisión humana",
      explain:
        "La IA generativa puede afirmar con seguridad algo falso, crear dependencia de un proveedor y generar costos que se repiten cada mes. Comprender esos límites es lo que hace honesta la propuesta: la viabilidad de la matriz (1.5) y la propuesta económica (1.7) solo son creíbles si cuentan los riesgos y dejan la supervisión humana donde corresponde.",
      observedIn: ["1.5", "1.7"],
    },
    {
      key: "AHV1",
      kind: "ahv",
      title: "Orden",
      detail:
        "La manera en que organiza la información obtenida y los resultados de forma clara y estructurada durante la presentación de la propuesta.",
      explain:
        "Se observa en la presentación de la propuesta final (D1.1): el contexto, el diagnóstico, las soluciones y la economía del proyecto llegan en una secuencia que el representante de la MiPyME puede seguir y contra la que puede decidir. Sin orden, la propuesta integrada (1.7) sería un paquete de documentos sueltos.",
      observedIn: ["1.7", "D1.1"],
    },
  ],
  2: [
    {
      key: "C2-1",
      kind: "conocimiento",
      title: "Implementación de soluciones de IA",
      level: "Aplicación",
      detail:
        "Configuración de herramientas/plataformas de IA en entornos empresariales · Integración de soluciones de IA con procesos operativos existentes",
      explain:
        "Implementar es configurar la herramienta dentro del entorno real de la MiPyME e integrarla con lo que ya opera, no dejarla instalada en abstracto. Aplicarlo se ve en las soluciones operando en al menos un proceso (2.1) y en los parámetros e integraciones que el informe técnico (2.2) documenta.",
      observedIn: ["2.1", "2.2"],
    },
    {
      key: "C2-2",
      kind: "conocimiento",
      title: "Metodologías de capacitación tecnológica",
      level: "Aplicación",
      detail:
        "Diseño de materiales de capacitación adaptados al nivel del usuario · Técnicas de enseñanza práctica para adopción de herramientas digitales · Adaptación de lenguaje técnico",
      explain:
        "Capacitar a personal con niveles distintos de alfabetización digital pide método: materiales a su nivel, enseñanza práctica con ejercicios del propio negocio y lenguaje técnico traducido. Es lo que hace posible el desempeño de capacitación (D2.2) y lo que el material elaborado (2.3) debe sostener cuando el consultor ya no esté.",
      observedIn: ["2.3", "D2.2"],
    },
    {
      key: "C2-3",
      kind: "conocimiento",
      title: "Verificación del funcionamiento de soluciones tecnológicas",
      level: "Comprensión",
      detail:
        "Criterios básicos para validar que una solución tecnológica funciona correctamente dentro de los procesos de la MiPyME · Identificación de errores o fallas comunes durante la operación de herramientas tecnológicas · Registro y documentación de resultados obtenidos durante las pruebas de funcionamiento",
      explain:
        "Verificar no es «se ve que funciona»: es comparar el comportamiento contra criterios, en funcionamiento, en integración y en condiciones reales de uso. Comprenderlo sostiene las pruebas que el informe de configuración (2.2) reporta y la evidencia de mejora que las soluciones implementadas (2.1) deben mostrar.",
      observedIn: ["2.1", "2.2"],
    },
    {
      key: "C2-4",
      kind: "conocimiento",
      title: "Ciberseguridad básica aplicada a soluciones de IA",
      level: "Comprensión",
      detail:
        "Protección de datos, accesos y permisos en herramientas/plataformas de IA · Evaluación del impacto ético en procesos que involucren decisiones acerca de personas; criterios de transparencia en el uso de IA ante clientes finales · Marco legal aplicable al tratamiento de datos personales con herramientas de IA: Principios de tratamiento conforme a la LFPDPPP vigente (Arts. 5 a 12), consentimiento y aviso de privacidad (Arts. 7, 8, 14), transferencias a terceros y transferencias internacionales (Arts. 36 y 37), derechos ARCO (Arts. 22 a 34), y régimen de sanciones (Arts. 63 a 68)",
      explain:
        "Configurar una solución de IA es también decidir quién accede a qué datos y bajo qué reglas. Comprender la ciberseguridad básica y el marco de la LFPDPPP — principios, consentimiento, transferencias, derechos ARCO y sanciones — es lo que el informe de configuración (2.2) declara en sus elementos de ciberseguridad, accesos y permisos.",
      observedIn: ["2.2"],
    },
    {
      key: "AHV2",
      kind: "ahv",
      title: "Cooperación",
      detail:
        "La manera en que interactúa con el personal operativo de la MiPyME para adaptar la solución de IA a sus necesidades reales, mostrando apertura para ajustar la configuración según la retroalimentación recibida durante el proceso.",
      explain:
        "Se observa cuando la retroalimentación del personal cambia la configuración: la solución se adapta a cómo trabaja la MiPyME, no al revés. La presentación de las soluciones implementadas (D2.1) y la capacitación (D2.2) son los momentos donde esa apertura se demuestra o se pierde.",
      observedIn: ["2.1", "D2.1", "D2.2"],
    },
    {
      key: "AHV3",
      kind: "ahv",
      title: "Responsabilidad",
      detail:
        "La manera en que cumple con los compromisos de adopción acordados con el cliente, asegurando que las soluciones de IA se configuren, prueben y entreguen conforme al plan establecido.",
      explain:
        "El plan contra el que se mide es la hoja de ruta aprobada (1.6): configurar, probar y entregar lo acordado, en las etapas acordadas. Se reconoce en que las soluciones implementadas (2.1) corresponden al plan de adopción definido y su informe (2.2) da cuenta completa de lo configurado.",
      observedIn: ["2.1", "2.2"],
    },
  ],
  3: [
    {
      key: "C3-1",
      kind: "conocimiento",
      title: "Metodologías de mejora continua",
      level: "Comprensión",
      detail:
        "Concepto de ciclo de mejora (planificar, ejecutar, verificar, actuar) · Identificación de oportunidades de optimización en soluciones tecnológicas",
      explain:
        "La adopción no termina en la entrega: el ciclo planificar–ejecutar–verificar–actuar convierte los resultados en la siguiente mejora. Comprenderlo sostiene las recomendaciones de mejora continua que la presentación de resultados (D3.1) propone y las incidencias que el reporte de evaluación (3.1) registra con sus acciones correctivas.",
      observedIn: ["3.1", "D3.1"],
    },
    {
      key: "C3-2",
      kind: "conocimiento",
      title: "Indicadores de adopción tecnológica",
      level: "Comprensión",
      detail:
        "Medición del nivel de uso y aceptación de herramientas/plataformas de IA por parte del personal · Factores que influyen en la adopción o rechazo de nuevas tecnologías",
      explain:
        "Una solución instalada que el personal no usa no fue adoptada. Comprender cómo se mide el nivel de uso y aceptación — y qué factores empujan al rechazo — es lo que permite al reporte de evaluación (3.1) describir el nivel de adopción con evidencia y no con impresiones.",
      observedIn: ["3.1"],
    },
    {
      key: "C3-3",
      kind: "conocimiento",
      title: "Gestión de proyectos tecnológicos",
      level: "Comprensión",
      detail:
        "Documentación de cierre y lecciones aprendidas · Acuerdos de seguimiento y transferencia de conocimiento",
      explain:
        "Cerrar un proyecto es dejar constancia ordenada de lo logrado, lo aprendido y lo que sigue, y transferir el conocimiento para que la MiPyME opere sin el consultor. Es exactamente lo que el acta de cierre (3.2) documenta: resumen ejecutivo, lecciones aprendidas, compromisos pendientes y contacto de soporte.",
      observedIn: ["3.2"],
    },
    {
      key: "AHV4",
      kind: "ahv",
      title: "Perseverancia",
      detail:
        "La manera en que da seguimiento continuo a las incidencias y acciones correctivas hasta verificar que las soluciones de IA operen de acuerdo con los resultados esperados.",
      explain:
        "Se reconoce en el registro de incidencias del reporte de evaluación (3.1): cada incidencia tiene su acción correctiva y su seguimiento hasta verificar la operación esperada — no se cierra en el primer intento ni se abandona cuando la solución falla en producción.",
      observedIn: ["3.1", "D3.1"],
    },
    {
      key: "AHV5",
      kind: "ahv",
      title: "Tolerancia",
      detail:
        "La manera en que escucha y atiende la retroalimentación del emprendedor/responsables de la MiPyME respecto a las dificultades presentadas durante la operación de las soluciones implementadas.",
      explain:
        "La retroalimentación del cierre puede ser incómoda: dificultades reales de operación contadas por quien las sufrió. Se observa en la presentación de resultados (D3.1), que obtiene esa retroalimentación y la conformidad del emprendedor sin discutirla ni minimizarla.",
      observedIn: ["3.1", "D3.1"],
    },
  ],
  4: [],
};

// ——— Glosario oficial del EC1830 por elemento ———
//
// Los términos que el estándar define al cierre de cada elemento,
// transcritos del PDF oficial del CONOCER (secciones GLOSARIO de los
// tres elementos). Es material de CONSULTA: no se evalúa y no suma a
// ningún avance. El EC1830 tiene 3 elementos: el elemento 4 no existe
// en este estándar y su lista va vacía.

export const GLOSSARIES_1830: Record<1 | 2 | 3 | 4, GlossaryTermDef[]> = {
  1: [
    { key: "G1-1", term: "Acuerdo de confidencialidad", definition: "Se refiere al convenio legal mediante el cual las partes se comprometen a no divulgar ni utilizar indebidamente información privada o sensible compartida durante una relación profesional o comercial." },
    { key: "G1-2", term: "Disposición al cambio", definition: "Se refiere a la actitud y capacidad de las personas y la organización para adoptar nuevas formas de trabajo." },
    { key: "G1-3", term: "Inteligencia Artificial IA", definition: "Se refiere a los sistemas computacionales capaces de realizar tareas que normalmente requieren inteligencia humana." },
    { key: "G1-4", term: "Indicadores", definition: "Se refiere a la medida cuantitativa o cualitativa que permite evaluar el desempeño de un proceso, actividad u organización en relación con un objetivo previamente establecido." },
    { key: "G1-5", term: "Indicadores de impacto operativo", definition: "Se refiere a las métricas cuantificables y cualificables utilizadas para medir los efectos que la adopción de soluciones de Inteligencia Artificial genera en los procesos de la MiPyME, tales como reducción de tiempos de procesamiento, disminución de errores, ahorro en costos operativos e incremento en la productividad." },
    { key: "G1-6", term: "Madurez digital", definition: "Se refiere al nivel de adopción y uso de tecnologías digitales en los procesos, operaciones y toma de decisiones de una organización." },
    { key: "G1-7", term: "MiPyME", definition: "Se refiere a las siglas de Micro, Pequeña y Mediana Empresa; son unidades económicas, que se dedican a actividades comerciales, industriales o de servicios, y que cumplen con los rangos de estratificación (personal y ventas) establecidos por la Secretaría de Economía." },
    { key: "G1-8", term: "Prompt", definition: "Se refiere a la instrucción o conjunto de instrucciones que se proporcionan a una herramienta de IA generativa para obtener un resultado específico." },
  ],
  2: [
    { key: "G2-1", term: "Alfabetización digital", definition: "Se refiere al conjunto de conocimientos y habilidades que permiten a las personas usar herramientas digitales y tecnologías de forma efectiva." },
    { key: "G2-2", term: "Ciberseguridad", definition: "Se refiere al conjunto de prácticas, medidas y controles destinados a proteger los sistemas, datos e información de la empresa frente a accesos no autorizados o amenazas digitales." },
    { key: "G2-3", term: "Parámetros de configuración", definition: "Se refiere a los valores y ajustes específicos aplicados a una herramienta de IA para que funcione de acuerdo con las necesidades y procesos de la empresa." },
  ],
  3: [
    { key: "G3-1", term: "Acta de cierre", definition: "Se refiere al documento formal que registra la conclusión del proyecto de adopción, incluyendo resultados, compromisos y conformidad de las partes." },
    { key: "G3-2", term: "Impacto operativo", definition: "Se refiere al efecto medible que una solución de IA genera en los procesos de la empresa, expresado en reducción de tiempos, costos, errores u otros factores de eficiencia." },
    { key: "G3-3", term: "Incidencia", definition: "Se refiere al evento no planificado que afecta el funcionamiento de una solución de IA implementada, requiriendo intervención correctiva." },
    { key: "G3-4", term: "Lecciones aprendidas", definition: "Se refiere a los conocimientos adquiridos durante el proyecto de adopción que pueden aplicarse para mejorar futuros proyectos." },
    { key: "G3-5", term: "Mejora continua", definition: "Se refiere al enfoque sistemático de identificar, analizar e implementar ajustes incrementales en una solución con base en datos de rendimiento y retroalimentación de usuarios." },
    { key: "G3-6", term: "Nivel de adopción", definition: "Se refiere al grado en que el personal de la MiPyME utiliza efectivamente las soluciones de IA en sus actividades diarias." },
    { key: "G3-7", term: "Optimización", definition: "Se refiere al proceso de ajuste y mejora de las soluciones de IA implementadas para incrementar su rendimiento y efectividad." },
    { key: "G3-8", term: "Retorno de inversión (ROI)", definition: "Se refiere a la relación entre los beneficios obtenidos y el costo de la inversión realizada, expresada como porcentaje, que permite evaluar la rentabilidad de una solución implementada." },
    { key: "G3-9", term: "Tablero de indicadores", definition: "Se refiere a la herramienta visual que presenta de forma consolidada los indicadores de desempeño/impacto operativo de los procesos intervenidos, permitiendo el seguimiento y la toma de decisiones basada en datos." },
  ],
  4: [],
};
