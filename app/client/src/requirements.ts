// Requerimientos del estándar EC1836 POR CARACTERÍSTICA.
//
// Fuente ÚNICA: el PDF oficial del EC1836 del CONOCER, versionado en el
// workspace (~/workspace/ec1836-visor-plantilla/estandar/estandar.txt,
// extracción del PDF oficial). De ahí salen los incisos (criterios) de
// cada PRODUCTO del estándar. Este archivo mapea esos incisos a las
// características del visor (la subdivisión por sección que trae el
// ejemplo del ejemplo de referencia):
//
// - origin "inciso": la característica corresponde a un inciso oficial
//   del criterio del producto; el enunciado es ese inciso y la lista
//   son los datos/componentes que el inciso enumera. Nada más: lo que
//   el ejemplo agregue por su cuenta NO aparece como requerido.
// - origin "derivado": la correspondencia inciso↔característica es
//   interpretativa (el estándar no desglosa el producto con los mismos
//   títulos que el ejemplo); la vista lo declara como «derivado del
//   criterio del producto».
// - origin "sin-inciso": el estándar no trae un inciso específico
//   para esta sección en este producto: es un agregado del ejemplo.
//
// `extra` es solo contraste: lo que el ejemplo incluye además de lo
// requerido, para que el usuario distinga de un vistazo qué le sobra si
// sigue el ejemplo al pie de la letra.

export type ReqOrigin = "inciso" | "derivado" | "sin-inciso";

export interface CharRequirement {
  /** Enunciado del criterio para esta característica (el inciso
      oficial, o la declaración de su origen cuando no hay inciso). */
  statement: string;
  /** Datos/componentes requeridos, como lista de verificación. */
  required: string[];
  origin: ReqOrigin;
  /** Título oficial del producto en el estándar. */
  productCriterion: string;
  /** Contraste opcional: lo que el ejemplo incluye además. */
  extra?: string;
}

const PC: Record<string, string> = {
  "1.1": "El diagnóstico de oportunidades de modernización digital de la MiPyME documentado",
  "1.2": "El diagnóstico de madurez digital y disposición al cambio de la MiPyME elaborado",
  "1.3": "El documento de propuesta de modernización digital para la MiPyME elaborado",
  "1.4": "La propuesta de modernización digital para la MiPyME autorizada",
  "2.1": "El entorno de desarrollo de la solución tecnológica de modernización digital configurado",
  "2.2": "La solución tecnológica de modernización digital con IA desarrollada",
  "2.3": "El reporte de pruebas técnicas de la solución tecnológica de modernización digital elaborado",
  "2.4": "La documentación técnica de la solución tecnológica de modernización digital elaborada",
  "3.1": "La solución tecnológica de modernización digital desplegada en el entorno productivo de la MiPyME",
  "3.2": "La documentación técnica de implementación elaborada",
  "3.3": "El reporte de capacitación/transferencia de conocimiento al personal de la MiPyME elaborado",
  "3.4": "El acta final de la solución tecnológica de modernización digital elaborada",
  "4.1": "El reporte de rendimiento técnico de la solución tecnológica de modernización digital elaborado",
  "4.2": "El reporte de retroalimentación de usuarios de la MiPyME elaborado",
  "4.3": "El plan de optimización de la solución tecnológica de modernización digital elaborado",
  "4.4": "El reporte final de cierre del proyecto de modernización digital elaborado",
  "D3.1": "Desempeño: capacita al equipo de la MiPyME en el uso y operación de la solución tecnológica de modernización digital implementada",
};

export const REQ_ORIGIN_LABEL: Record<ReqOrigin, string> = {
  inciso: "Inciso oficial del estándar",
  derivado: "Derivado del criterio del producto",
  "sin-inciso": "Sin inciso específico en el estándar",
};

export const REQ_ORIGIN_NOTE: Record<ReqOrigin, string> = {
  inciso:
    "Corresponde a un inciso oficial del criterio de este producto en el estándar EC1836.",
  derivado:
    "Correspondencia derivada del criterio del producto: el estándar no desglosa este punto en un inciso propio con este título, así que este requerimiento se deriva de los incisos oficiales del producto.",
  "sin-inciso":
    "El estándar no trae un inciso específico para esta sección en este producto: es un agregado del ejemplo, no un dato requerido para acreditar.",
};

/** La nota de origen con el código del estándar que corresponda: las
    notas base dicen «EC1836» porque nacieron con ese estándar; para
    otro estándar se sustituye el código, sin tocar el texto. */
export function reqOriginNote(origin: ReqOrigin, standardCode: string): string {
  return REQ_ORIGIN_NOTE[origin].split("EC1836").join(standardCode);
};

export const CHAR_REQUIREMENTS: Record<string, CharRequirement> = {
  // ——— Producto 1.1 (5 incisos ↔ 5 características) ———
  "1.1-a": {
    statement:
      "Contiene el perfil de la MiPyME, especificando su tamaño, giro, colaboradores, ubicación, nombre y correo electrónico de la persona de contacto.",
    required: [
      "Tamaño de la MiPyME",
      "Giro",
      "Colaboradores",
      "Ubicación",
      "Nombre de la persona de contacto",
      "Correo electrónico de la persona de contacto",
    ],
    origin: "inciso",
    productCriterion: PC["1.1"] ?? "",
    extra:
      "El ejemplo incluye además la razón social y los públicos que atiende; el inciso no los pide en esta sección.",
  },
  "1.1-b": {
    statement:
      "Incluye el resumen de la sesión sostenida con el responsable de la MiPyME, especificando día, hora, lugar, asistentes y acuerdos tomados en la reunión.",
    required: ["Día de la sesión", "Hora", "Lugar", "Asistentes", "Acuerdos tomados en la reunión"],
    origin: "inciso",
    productCriterion: PC["1.1"] ?? "",
    extra:
      "El ejemplo agrega el objetivo de la sesión y la lista de temas tratados; el inciso solo enumera día, hora, lugar, asistentes y acuerdos.",
  },
  "1.1-c": {
    statement:
      "Tiene las necesidades de modernización digital detectadas correspondientes con lo expresado por los representantes de la MiPyME.",
    required: [
      "Necesidades de modernización digital detectadas",
      "Correspondencia con lo expresado por los representantes de la MiPyME",
    ],
    origin: "inciso",
    productCriterion: PC["1.1"] ?? "",
    extra:
      "El ejemplo las desarrolla con la frase textual de quien la expresó, quién lo dijo, la lectura del consultor, el proceso y la prioridad: esos campos son desarrollo del ejemplo, no del inciso.",
  },
  "1.1-d": {
    statement:
      "Proporciona el análisis de infraestructura tecnológica existente, especificando el hardware, software y conectividad con la que cuenta la MiPyME.",
    required: [
      "Análisis de la infraestructura tecnológica existente",
      "Hardware",
      "Software",
      "Conectividad",
    ],
    origin: "inciso",
    productCriterion: PC["1.1"] ?? "",
  },
  "1.1-e": {
    statement:
      "Refiere las experiencias en implementación de soluciones de modernización digital con las que cuenta la MiPyME.",
    required: [
      "Experiencias previas de la MiPyME en implementación de soluciones de modernización digital",
    ],
    origin: "inciso",
    productCriterion: PC["1.1"] ?? "",
  },

  // ——— Producto 1.2 (6 incisos; el ejemplo los evidencia a su manera) ———
  "1.2-a": {
    statement: "Contiene el estado digital/tecnológico actual de la MiPyME.",
    required: ["Estado digital/tecnológico actual de la MiPyME"],
    origin: "inciso",
    productCriterion: PC["1.2"] ?? "",
    extra:
      "El ejemplo lo evidencia con un cuestionario de madurez de 30 reactivos y resultados por seis dimensiones; ni el instrumento ni las dimensiones los fija el estándar.",
  },
  "1.2-b": {
    statement:
      "Establece el estado de los activos de información y su grado de estructuración.",
    required: [
      "Estado de los activos de información",
      "Grado de estructuración de cada activo",
    ],
    origin: "inciso",
    productCriterion: PC["1.2"] ?? "",
    extra:
      "El ejemplo lo organiza por dimensión y por grupo de interés; el inciso pide el estado de los activos y su grado de estructuración.",
  },
  "1.2-c": {
    statement: "Tiene el estatus de disposición al cambio de la MiPyME.",
    required: ["Estatus de disposición al cambio de la MiPyME"],
    origin: "inciso",
    productCriterion: PC["1.2"] ?? "",
  },
  "1.2-d": {
    statement:
      "Indica las brechas digitales/tecnológicas existentes entre el estado actual de la MiPyME y la expectativa de modernización digital.",
    required: [
      "Brechas digitales/tecnológicas existentes",
      "Estado actual de la MiPyME",
      "Expectativa de modernización digital",
    ],
    origin: "inciso",
    productCriterion: PC["1.2"] ?? "",
  },
  "1.2-e": {
    statement:
      "Incluye la información disponible de la MiPyME con relación al tema de modernización digital.",
    required: ["Información disponible de la MiPyME sobre modernización digital"],
    origin: "inciso",
    productCriterion: PC["1.2"] ?? "",
  },
  "1.2-f": {
    statement:
      "Menciona la fecha del diagnóstico, el nombre de la MiPyME, a quién va dirigido y el nombre de la empresa consultora/consultor que lo realizó.",
    required: [
      "Fecha del diagnóstico",
      "Nombre de la MiPyME",
      "A quién va dirigido",
      "Nombre de la empresa consultora o del consultor que lo realizó",
    ],
    origin: "inciso",
    productCriterion: PC["1.2"] ?? "",
    extra:
      "La «recomendación de modernización» del título de esta sección es del ejemplo: el inciso pide los datos de identificación del diagnóstico, no una recomendación.",
  },

  // ——— Producto 1.3 (7 incisos ↔ 7 características) ———
  "1.3-a": {
    statement:
      "Contiene las propuestas de modernización digital correspondientes con las necesidades detectadas en la MiPyME, por orden de prioridad de atención.",
    required: [
      "Propuestas de modernización digital",
      "Correspondencia con las necesidades detectadas",
      "Orden de prioridad de atención",
    ],
    origin: "inciso",
    productCriterion: PC["1.3"] ?? "",
  },
  "1.3-b": {
    statement:
      "Tiene los requerimientos funcionales y no funcionales para la implementación de la modernización digital de acuerdo con los diagnósticos realizados.",
    required: [
      "Requerimientos funcionales",
      "Requerimientos no funcionales",
      "Derivados de los diagnósticos realizados",
    ],
    origin: "inciso",
    productCriterion: PC["1.3"] ?? "",
  },
  "1.3-c": {
    statement:
      "Muestra información sobre las tecnologías, APIs y servicios de IA seleccionados con su justificación técnica.",
    required: [
      "Tecnologías seleccionadas",
      "APIs seleccionadas",
      "Servicios de IA seleccionados",
      "Justificación técnica de la selección",
    ],
    origin: "inciso",
    productCriterion: PC["1.3"] ?? "",
  },
  "1.3-d": {
    statement: "Incluye el diagrama de arquitectura del sistema propuesto con sus componentes.",
    required: ["Diagrama de arquitectura del sistema propuesto", "Componentes del sistema"],
    origin: "inciso",
    productCriterion: PC["1.3"] ?? "",
    extra:
      "El ejemplo justifica componente por componente con su alternativa descartada; el estándar pide la justificación técnica de la selección, sin ese formato de tabla.",
  },
  "1.3-e": {
    statement:
      "Refiere el modelo de datos y flujo de información entre componentes de la propuesta de solución tecnológica.",
    required: ["Modelo de datos", "Flujo de información entre componentes"],
    origin: "inciso",
    productCriterion: PC["1.3"] ?? "",
  },
  "1.3-f": {
    statement:
      "Cumple con los aspectos de ciberseguridad, manejo de información confidencial y normativas aplicables.",
    required: [
      "Aspectos de ciberseguridad",
      "Manejo de información confidencial",
      "Normativas aplicables",
    ],
    origin: "inciso",
    productCriterion: PC["1.3"] ?? "",
  },
  "1.3-g": {
    statement:
      "Establece el presupuesto y calendarización para la implementación de la propuesta.",
    required: ["Presupuesto de la propuesta", "Calendarización de la implementación"],
    origin: "inciso",
    productCriterion: PC["1.3"] ?? "",
  },

  // ——— Producto 1.4 (2 incisos ↔ 2 características) ———
  "1.4-a": {
    statement: "Contiene las modificaciones al documento original presentado.",
    required: ["Modificaciones al documento original, incorporadas en la propuesta"],
    origin: "inciso",
    productCriterion: PC["1.4"] ?? "",
  },
  "1.4-b": {
    statement: "Incluye el VoBo de la persona responsable por parte de la MiPyME.",
    required: ["VoBo de la persona responsable por parte de la MiPyME"],
    origin: "inciso",
    productCriterion: PC["1.4"] ?? "",
  },

  // ——— Producto 2.1 (6 incisos; el ejemplo los reparte en 6 secciones) ———
  "2.1-a": {
    statement:
      "Contiene el repositorio de la solución tecnológica de modernización digital con la estructura de carpetas organizada según el stack tecnológico seleccionado.",
    required: [
      "Repositorio de la solución tecnológica",
      "Estructura de carpetas organizada según el stack tecnológico seleccionado",
    ],
    origin: "inciso",
    productCriterion: PC["2.1"] ?? "",
  },
  "2.1-b": {
    statement:
      "Incluye el archivo de dependencias con las versiones especificadas de cada librería y framework utilizado.",
    required: [
      "Archivo de dependencias",
      "Versiones especificadas de cada librería y framework utilizado",
    ],
    origin: "inciso",
    productCriterion: PC["2.1"] ?? "",
    extra:
      "El ejemplo presenta esta sección como las herramientas instaladas y configuradas, con las versiones fijadas de cada componente; el inciso pide el archivo de dependencias con sus versiones.",
  },
  "2.1-c": {
    statement:
      "Tiene las instrucciones de instalación, configuración y ejecución del proyecto en el archivo README.",
    required: [
      "Archivo README del proyecto",
      "Instrucciones de instalación",
      "Instrucciones de configuración",
      "Instrucciones de ejecución",
    ],
    origin: "inciso",
    productCriterion: PC["2.1"] ?? "",
    extra:
      "El ejemplo titula esta sección «dependencias instaladas y entorno verificado»; el contenido que trae es el README con los pasos de instalación y verificación.",
  },
  "2.1-d": {
    statement:
      "Contiene la evidencia de la configuración de variables de entorno y credenciales de APIs de IA de forma segura, separadas de la solución tecnológica, manteniendo la confidencialidad y seguridad de la información.",
    required: [
      "Evidencia de la configuración de variables de entorno y credenciales de APIs de IA",
      "Credenciales separadas de la solución tecnológica",
      "Confidencialidad y seguridad de la información",
    ],
    origin: "inciso",
    productCriterion: PC["2.1"] ?? "",
  },
  "2.1-e": {
    statement:
      "Refiere el stack tecnológico seleccionado correspondiente con la arquitectura definida en la propuesta autorizada.",
    required: [
      "Stack tecnológico seleccionado",
      "Correspondencia con la arquitectura de la propuesta autorizada",
    ],
    origin: "inciso",
    productCriterion: PC["2.1"] ?? "",
  },
  "2.1-f": {
    statement: "Describe el historial de cambios documentado.",
    required: ["Historial de cambios documentado"],
    origin: "inciso",
    productCriterion: PC["2.1"] ?? "",
  },

  // ——— Producto 2.2 (7 incisos ↔ 7 características) ———
  "2.2-a": {
    statement:
      "Contiene el backend operativo con la lógica de negocio implementada según los requerimientos funcionales de la propuesta autorizada, e incluye la integración con los modelos/servicios de IA seleccionados.",
    required: [
      "Backend operativo",
      "Lógica de negocio según los requerimientos funcionales de la propuesta autorizada",
      "Integración con los modelos/servicios de IA seleccionados",
    ],
    origin: "derivado",
    productCriterion: PC["2.2"] ?? "",
  },
  "2.2-b": {
    statement:
      "Incluye la integración con los modelos/servicios de IA seleccionados, funcionando con manejo de errores y respuestas de respaldo.",
    required: [
      "Integración con los modelos/servicios de IA funcionando",
      "Manejo de errores",
      "Respuestas de respaldo",
    ],
    origin: "inciso",
    productCriterion: PC["2.2"] ?? "",
  },
  "2.2-c": {
    statement:
      "Tiene la interfaz de usuario de manera funcional, responsiva, accesible y conectada al backend.",
    required: [
      "Interfaz de usuario funcional",
      "Responsiva",
      "Accesible",
      "Conectada al backend",
    ],
    origin: "inciso",
    productCriterion: PC["2.2"] ?? "",
  },
  "2.2-d": {
    statement:
      "Indica el esquema de base de datos implementado con procedimientos de respaldo automatizado configurados.",
    required: [
      "Esquema de base de datos implementado",
      "Procedimientos de respaldo automatizado configurados",
    ],
    origin: "inciso",
    productCriterion: PC["2.2"] ?? "",
  },
  "2.2-e": {
    statement:
      "Establece las medidas de seguridad aplicadas sobre validación y sanitización de datos de entrada, autenticación de usuarios, cifrado de datos sensibles y control de acceso basado en roles.",
    required: [
      "Validación y sanitización de datos de entrada",
      "Autenticación de usuarios",
      "Cifrado de datos sensibles",
      "Control de acceso basado en roles",
    ],
    origin: "inciso",
    productCriterion: PC["2.2"] ?? "",
  },
  "2.2-f": {
    statement:
      "Refiere la manera en que se protegen los datos personales en el desarrollo de la solución tecnológica.",
    required: ["Protección de datos personales en el desarrollo"],
    origin: "inciso",
    productCriterion: PC["2.2"] ?? "",
  },
  "2.2-g": {
    statement:
      "Incluye su documentación, nomenclatura consistente y la separación de responsabilidades específicas de las funciones de cada componente del sistema.",
    required: [
      "Documentación del código",
      "Nomenclatura consistente",
      "Separación de responsabilidades por componente",
    ],
    origin: "inciso",
    productCriterion: PC["2.2"] ?? "",
    extra:
      "La sección de «solución entregada» del ejemplo es su forma de cerrar el producto; no es un dato que el estándar pida aquí.",
  },

  // ——— Producto 2.3 (7 incisos; el ejemplo trae secciones propias) ———
  "2.3-a": {
    statement:
      "Contiene los casos de prueba definidos para cada componente de la solución tecnológica con datos de entrada y resultados esperados.",
    required: [
      "Casos de prueba definidos para cada componente",
      "Datos de entrada de cada caso",
      "Resultados esperados de cada caso",
    ],
    origin: "inciso",
    productCriterion: PC["2.3"] ?? "",
  },
  "2.3-b": {
    statement:
      "Incluye los resultados de las pruebas unitarias, las de integración y las funcionales ejecutadas.",
    required: [
      "Resultados de las pruebas unitarias",
      "Resultados de las pruebas de integración",
      "Resultados de las pruebas funcionales ejecutadas",
    ],
    origin: "inciso",
    productCriterion: PC["2.3"] ?? "",
  },
  "2.3-c": {
    statement:
      "Apunta las vulnerabilidades de seguridad identificadas, así como el estatus de corrección de las que son solucionables.",
    required: [
      "Vulnerabilidades de seguridad identificadas",
      "Estatus de corrección de las solucionables",
    ],
    origin: "inciso",
    productCriterion: PC["2.3"] ?? "",
  },
  "2.3-d": {
    statement:
      "Tiene la información sobre la verificación realizada del correcto funcionamiento de las integraciones con los modelos/servicios de IA.",
    required: ["Verificación del funcionamiento de las integraciones con los modelos/servicios de IA"],
    origin: "inciso",
    productCriterion: PC["2.3"] ?? "",
    extra:
      "Las pruebas de accesibilidad que trae el ejemplo son un agregado suyo: útiles, pero no un inciso de este producto.",
  },
  "2.3-e": {
    statement:
      "Describe el plan de contingencia ante la interrupción/saturación del servicio de la solución tecnológica.",
    required: ["Plan de contingencia ante la interrupción/saturación del servicio"],
    origin: "inciso",
    productCriterion: PC["2.3"] ?? "",
  },
  "2.3-f": {
    statement:
      "Refiere la validación realizada sobre la calidad y relevancia de las respuestas generadas por los componentes de IA.",
    required: [
      "Validación de la calidad y relevancia de las respuestas generadas por los componentes de IA",
    ],
    origin: "inciso",
    productCriterion: PC["2.3"] ?? "",
    extra:
      "El ejemplo presenta esta sección como la verificación de criterios de aceptación; los incisos oficiales que la respaldan son el plan de contingencia y la validación de respuestas de IA.",
  },
  "2.3-g": {
    statement:
      "Señala la fecha de las pruebas realizadas, el nombre del responsable de aplicarlas y la versión de la solución tecnológica evaluada.",
    required: [
      "Fecha de las pruebas realizadas",
      "Nombre del responsable de aplicarlas",
      "Versión de la solución tecnológica evaluada",
    ],
    origin: "derivado",
    productCriterion: PC["2.3"] ?? "",
    extra:
      "El «informe de pruebas» del ejemplo es el documento que reúne estos datos; el inciso pide fecha, responsable y versión.",
  },

  // ——— Producto 2.4 (6 incisos ↔ 6 características) ———
  "2.4-a": {
    statement:
      "Contiene la descripción de la arquitectura implementada con diagrama actualizado de componentes y flujos de datos.",
    required: [
      "Descripción de la arquitectura implementada",
      "Diagrama actualizado de componentes",
      "Flujos de datos",
    ],
    origin: "inciso",
    productCriterion: PC["2.4"] ?? "",
  },
  "2.4-b": {
    statement:
      "Incluye la referencia de los endpoints de la API con sus parámetros, respuestas esperadas y códigos de error.",
    required: [
      "Referencia de los endpoints de la API",
      "Parámetros de cada endpoint",
      "Respuestas esperadas",
      "Códigos de error",
    ],
    origin: "inciso",
    productCriterion: PC["2.4"] ?? "",
  },
  "2.4-c": {
    statement:
      "Tiene las instrucciones para mantenimiento, actualización y modificación futura.",
    required: ["Instrucciones de mantenimiento, actualización y modificación futura"],
    origin: "inciso",
    productCriterion: PC["2.4"] ?? "",
  },
  "2.4-d": {
    statement:
      "Incluye las decisiones técnicas tomadas durante el desarrollo con su justificación.",
    required: ["Decisiones técnicas del desarrollo", "Justificación de cada decisión"],
    origin: "inciso",
    productCriterion: PC["2.4"] ?? "",
  },
  "2.4-e": {
    statement:
      "Refiere la configuración de los componentes de IA, los modelos utilizados, los prompts implementados con sus parámetros y criterios de selección.",
    required: [
      "Configuración de los componentes de IA",
      "Modelos utilizados",
      "Prompts implementados con sus parámetros",
      "Criterios de selección",
    ],
    origin: "inciso",
    productCriterion: PC["2.4"] ?? "",
  },
  "2.4-f": {
    statement:
      "Considera las dependencias externas con sus versiones, licencias y procedimiento de actualización.",
    required: [
      "Dependencias externas",
      "Versión de cada dependencia",
      "Licencia de cada dependencia",
      "Procedimiento de actualización",
    ],
    origin: "inciso",
    productCriterion: PC["2.4"] ?? "",
  },

  // ——— Producto 3.1 (5 incisos ↔ 5 características) ———
  "3.1-a": {
    statement:
      "Contiene la solución tecnológica instalada y operativa en la infraestructura de la MiPyME conforme a la arquitectura autorizada.",
    required: [
      "Solución instalada y operativa en la infraestructura de la MiPyME",
      "Conformidad con la arquitectura autorizada",
    ],
    origin: "inciso",
    productCriterion: PC["3.1"] ?? "",
  },
  "3.1-b": {
    statement:
      "Incluye los modelos/servicios de IA conectados y respondiendo en el entorno productivo de la MiPyME.",
    required: ["Modelos/servicios de IA conectados y respondiendo en el entorno productivo"],
    origin: "inciso",
    productCriterion: PC["3.1"] ?? "",
    extra:
      "El ejemplo presenta esta sección como la verificación general de la solución en producción; el inciso pide específicamente los modelos/servicios de IA conectados y respondiendo.",
  },
  "3.1-c": {
    statement:
      "Tiene la base de datos final de producción con los respaldos automatizados configurados.",
    required: [
      "Base de datos final de producción",
      "Respaldos automatizados configurados",
    ],
    origin: "inciso",
    productCriterion: PC["3.1"] ?? "",
    extra:
      "La «migración de datos» del título del ejemplo no la nombra el inciso: pide la base de datos final de producción con sus respaldos automatizados.",
  },
  "3.1-d": {
    statement:
      "Refiere el procedimiento para monitorear el consumo de tokens/créditos de las APIs de IA.",
    required: ["Procedimiento para monitorear el consumo de tokens/créditos de las APIs de IA"],
    origin: "inciso",
    productCriterion: PC["3.1"] ?? "",
    extra:
      "El ejemplo presenta esta sección como los costos de operación estimados; el inciso pide el procedimiento de monitoreo del consumo, no una estimación de costos.",
  },
  "3.1-e": {
    statement:
      "Describe las medidas de seguridad implementadas en el entorno productivo conforme a la propuesta de modernización digital autorizada.",
    required: [
      "Medidas de seguridad implementadas en el entorno productivo",
      "Conformidad con la propuesta autorizada",
    ],
    origin: "inciso",
    productCriterion: PC["3.1"] ?? "",
  },

  // ——— Producto 3.2 (5 incisos ↔ 5 características) ———
  "3.2-a": {
    statement:
      "Contiene el diagrama de infraestructura del entorno de producción con sus componentes y conexiones.",
    required: [
      "Diagrama de infraestructura del entorno de producción",
      "Componentes del diagrama",
      "Conexiones entre componentes",
    ],
    origin: "inciso",
    productCriterion: PC["3.2"] ?? "",
  },
  "3.2-b": {
    statement:
      "Incluye la asignación de roles con permisos y registro de credenciales y accesos a la solución tecnológica, manteniendo la confidencialidad y seguridad de la información.",
    required: [
      "Asignación de roles con permisos",
      "Registro de credenciales y accesos",
      "Confidencialidad y seguridad de la información",
    ],
    origin: "inciso",
    productCriterion: PC["3.2"] ?? "",
    extra:
      "Este producto trae además el inciso de asignación de roles con permisos y registro de credenciales y accesos, también con confidencialidad y seguridad de la información.",
  },
  "3.2-c": {
    statement:
      "Tiene la configuración del dominio, certificado de seguridad y redirecciones aplicadas, manteniendo la confidencialidad y seguridad de la información.",
    required: [
      "Configuración del dominio",
      "Certificado de seguridad",
      "Redirecciones aplicadas",
      "Confidencialidad y seguridad de la información",
    ],
    origin: "inciso",
    productCriterion: PC["3.2"] ?? "",
  },
  "3.2-d": {
    statement:
      "Enlista los pasos ejecutados durante el despliegue con los resultados obtenidos y sus evidencias.",
    required: ["Pasos ejecutados durante el despliegue", "Resultados obtenidos", "Evidencias"],
    origin: "inciso",
    productCriterion: PC["3.2"] ?? "",
  },
  "3.2-e": {
    statement:
      "Señala el procedimiento de respaldo y restauración de la base de datos a realizar en caso necesario.",
    required: [
      "Procedimiento de respaldo de la base de datos",
      "Procedimiento de restauración de la base de datos",
    ],
    origin: "inciso",
    productCriterion: PC["3.2"] ?? "",
  },

  // ——— Producto 3.3 (4 incisos ↔ 4 características) ———
  "3.3-a": {
    statement:
      "Contiene los temas cubiertos correspondientes con las funcionalidades de la solución tecnológica de modernización digital implementada.",
    required: [
      "Temas cubiertos en la capacitación",
      "Correspondencia con las funcionalidades de la solución implementada",
    ],
    origin: "inciso",
    productCriterion: PC["3.3"] ?? "",
    extra:
      "El ejemplo abre con un plan de capacitación como documento; el inciso pide los temas cubiertos y su correspondencia con las funcionalidades.",
  },
  "3.3-b": {
    statement:
      "Incluye los manuales de usuario y de mantenimiento de la solución tecnológica con capturas de pantalla y procedimientos paso a paso.",
    required: [
      "Manual de usuario",
      "Manual de mantenimiento",
      "Capturas de pantalla",
      "Procedimientos paso a paso",
    ],
    origin: "inciso",
    productCriterion: PC["3.3"] ?? "",
  },
  "3.3-c": {
    statement:
      "Tiene los procedimientos de resolución de problemas frecuentes que el personal de la MiPyME puede ejecutar de manera autónoma.",
    required: [
      "Procedimientos de resolución de problemas frecuentes",
      "Ejecución autónoma por el personal de la MiPyME",
    ],
    origin: "inciso",
    productCriterion: PC["3.3"] ?? "",
  },
  "3.3-d": {
    statement:
      "Detalla la información sobre los asistentes, fecha, duración y materiales entregados en la sesión de capacitación.",
    required: ["Asistentes a la sesión", "Fecha de la sesión", "Duración", "Materiales entregados"],
    origin: "inciso",
    productCriterion: PC["3.3"] ?? "",
    extra:
      "La evaluación de la capacitación que trae el ejemplo es un agregado suyo; puede ayudar, pero no es un inciso de este producto.",
  },

  // ——— Producto 3.4 (4 incisos ↔ 4 características) ———
  "3.4-a": {
    statement:
      "Contiene la descripción de los entregables transferidos a la MiPyME con su estatus de funcionamiento.",
    required: [
      "Descripción de los entregables transferidos a la MiPyME",
      "Estatus de funcionamiento de cada entregable",
    ],
    origin: "inciso",
    productCriterion: PC["3.4"] ?? "",
  },
  "3.4-b": {
    statement:
      "Incluye el acuse de entrega de credenciales de acceso y la documentación de la solución tecnológica al responsable de la MiPyME.",
    required: [
      "Acuse de entrega de credenciales de acceso",
      "Acuse de entrega de la documentación de la solución",
      "Entregados al responsable de la MiPyME",
    ],
    origin: "inciso",
    productCriterion: PC["3.4"] ?? "",
    extra:
      "El ejemplo presenta esta sección como la aceptación de la solución documentada; el inciso pide el acuse de entrega de credenciales y de la documentación.",
  },
  "3.4-c": {
    statement:
      "Tiene los compromisos de mantenimiento y niveles de servicio acordados con la MiPyME, incluyendo vigencia, alcance y límites de responsabilidad del desarrollador.",
    required: [
      "Compromisos de mantenimiento y niveles de servicio acordados",
      "Vigencia",
      "Alcance",
      "Límites de responsabilidad del desarrollador",
    ],
    origin: "inciso",
    productCriterion: PC["3.4"] ?? "",
  },
  "3.4-d": {
    statement:
      "Cuenta con la firma de conformidad del responsable de la MiPyME y del consultor.",
    required: [
      "Firma de conformidad del responsable de la MiPyME",
      "Firma del consultor",
    ],
    origin: "inciso",
    productCriterion: PC["3.4"] ?? "",
  },

  // ——— Producto 4.1 (4 incisos ↔ 4 características) ———
  "4.1-a": {
    statement:
      "Contiene las métricas de rendimiento de la solución tecnológica recolectadas: disponibilidad, latencia, tasa de error y consumo de recursos.",
    required: [
      "Métricas de rendimiento recolectadas",
      "Disponibilidad",
      "Latencia",
      "Tasa de error",
      "Consumo de recursos",
    ],
    origin: "inciso",
    productCriterion: PC["4.1"] ?? "",
    extra:
      "El ejemplo abre definiendo los indicadores; el inciso pide las métricas ya recolectadas, con esos cuatro rubros.",
  },
  "4.1-b": {
    statement:
      "Incluye la comparación de los indicadores técnicos contra los umbrales definidos en los requerimientos de la propuesta, sobre las métricas recolectadas en producción.",
    required: [
      "Indicadores técnicos medidos en producción",
      "Comparación contra los umbrales definidos en los requerimientos de la propuesta",
    ],
    origin: "inciso",
    productCriterion: PC["4.1"] ?? "",
  },
  "4.1-c": {
    statement:
      "Tiene el análisis de rendimiento de los componentes de IA: calidad de respuestas, ejemplos representativos, tiempos de procesamiento y costos por consulta.",
    required: [
      "Análisis de rendimiento de los componentes de IA",
      "Calidad de respuestas",
      "Ejemplos representativos",
      "Tiempos de procesamiento",
      "Costos por consulta",
    ],
    origin: "inciso",
    productCriterion: PC["4.1"] ?? "",
  },
  "4.1-d": {
    statement:
      "Proporciona información sobre el periodo de medición, las herramientas utilizadas y el nombre del responsable del reporte.",
    required: [
      "Periodo de medición",
      "Herramientas utilizadas",
      "Nombre del responsable del reporte",
    ],
    origin: "inciso",
    productCriterion: PC["4.1"] ?? "",
    extra:
      "Las «acciones de mejora propuestas» que titulan esta sección en el ejemplo no son un inciso de este reporte: las acciones de optimización se acreditan en el plan de optimización (producto 4.3).",
  },

  // ——— Producto 4.2 (4 incisos ↔ 4 características) ———
  "4.2-a": {
    statement:
      "Contiene los resultados de los instrumentos de medición de satisfacción aplicados a los usuarios de la MiPyME.",
    required: ["Resultados de los instrumentos de medición de satisfacción aplicados a los usuarios"],
    origin: "inciso",
    productCriterion: PC["4.2"] ?? "",
  },
  "4.2-b": {
    statement:
      "Detalla la información sobre las áreas de mejora identificadas a partir de los resultados del monitoreo, priorizadas según su impacto en la operación de la MiPyME.",
    required: [
      "Áreas de mejora identificadas a partir del monitoreo",
      "Priorizadas según su impacto en la operación de la MiPyME",
    ],
    origin: "inciso",
    productCriterion: PC["4.2"] ?? "",
  },
  "4.2-c": {
    statement:
      "Indica las recomendaciones de ajuste priorizadas por impacto en la experiencia del usuario y en los objetivos de negocio de la MiPyME.",
    required: [
      "Recomendaciones de ajuste",
      "Priorizadas por impacto en la experiencia del usuario",
      "Priorizadas por impacto en los objetivos de negocio",
    ],
    origin: "inciso",
    productCriterion: PC["4.2"] ?? "",
  },
  "4.2-d": {
    statement:
      "Tiene la cantidad de usuarios participantes en el proceso de retroalimentación, la fecha de aplicación y los instrumentos utilizados.",
    required: [
      "Cantidad de usuarios participantes",
      "Fecha de aplicación",
      "Instrumentos utilizados",
    ],
    origin: "inciso",
    productCriterion: PC["4.2"] ?? "",
    extra:
      "El ejemplo cierra con el reporte ya elaborado como documento; el inciso pide los datos de la aplicación: participantes, fecha e instrumentos.",
  },

  // ——— Producto 4.3 (5 incisos ↔ 5 características) ———
  "4.3-a": {
    statement:
      "Incluye las acciones de optimización propuestas para cada área de mejora con su estimación de esfuerzo y beneficio esperado.",
    required: [
      "Acciones de optimización propuestas para cada área de mejora",
      "Estimación de esfuerzo de cada acción",
      "Beneficio esperado de cada acción",
    ],
    origin: "inciso",
    productCriterion: PC["4.3"] ?? "",
  },
  "4.3-b": {
    statement:
      "Especifica los ajustes a los componentes de IA recomendados, incluyendo calibración de modelos, ajustes de prompts/cambio de proveedores de servicio.",
    required: [
      "Ajustes a los componentes de IA recomendados",
      "Calibración de modelos",
      "Ajustes de prompts / cambio de proveedores de servicio",
    ],
    origin: "inciso",
    productCriterion: PC["4.3"] ?? "",
  },
  "4.3-c": {
    statement:
      "Tiene las lecciones aprendidas y recomendaciones para escalamiento futuro de la solución tecnológica de modernización digital.",
    required: [
      "Lecciones aprendidas",
      "Recomendaciones para escalamiento futuro de la solución",
    ],
    origin: "inciso",
    productCriterion: PC["4.3"] ?? "",
  },
  "4.3-d": {
    statement:
      "Propone mejoras y optimizaciones pertinentes y adicionales a las solicitadas en el plan de mantenimiento, con base en el análisis de los datos de rendimiento realizado y en las tendencias de IA del mercado.",
    required: [
      "Mejoras y optimizaciones adicionales a las solicitadas en el plan de mantenimiento",
      "Con base en el análisis de los datos de rendimiento",
      "Con base en las tendencias de IA del mercado",
    ],
    origin: "inciso",
    productCriterion: PC["4.3"] ?? "",
  },
  "4.3-e": {
    statement:
      "Define la estrategia de actualización ante cambios en los modelos de IA, tecnologías utilizadas/normatividad aplicable.",
    required: [
      "Estrategia de actualización ante cambios en los modelos de IA",
      "Ante cambios en las tecnologías utilizadas",
      "Ante cambios en la normatividad aplicable",
    ],
    origin: "inciso",
    productCriterion: PC["4.3"] ?? "",
  },

  // ——— Producto 4.4 (6 incisos ↔ 6 características) ———
  "4.4-a": {
    statement:
      "Contiene el resumen ejecutivo del proyecto, incluyendo objetivos, alcance logrado y resultados obtenidos.",
    required: [
      "Resumen ejecutivo del proyecto",
      "Objetivos",
      "Alcance logrado",
      "Resultados obtenidos",
    ],
    origin: "inciso",
    productCriterion: PC["4.4"] ?? "",
  },
  "4.4-b": {
    statement:
      "Establece la descripción de los entregables transferidos a la MiPyME con su estatus de funcionamiento.",
    required: [
      "Descripción de los entregables transferidos a la MiPyME",
      "Estatus de funcionamiento de cada entregable",
    ],
    origin: "inciso",
    productCriterion: PC["4.4"] ?? "",
  },
  "4.4-c": {
    statement:
      "Adjunta el acuse de entrega de la actualización de las credenciales de acceso y de la documentación al responsable de la MiPyME.",
    required: [
      "Acuse de entrega de la actualización de las credenciales de acceso",
      "Acuse de entrega de la documentación",
      "Al responsable de la MiPyME",
    ],
    origin: "inciso",
    productCriterion: PC["4.4"] ?? "",
  },
  "4.4-d": {
    statement:
      "Tiene los compromisos de mantenimiento y niveles de servicio acordados y actualizados con la MiPyME, incluyendo vigencia y alcance.",
    required: [
      "Compromisos de mantenimiento y niveles de servicio acordados y actualizados",
      "Vigencia",
      "Alcance",
    ],
    origin: "inciso",
    productCriterion: PC["4.4"] ?? "",
    extra:
      "Los «cambios realizados durante el proyecto» que titulan esta sección en el ejemplo no son un inciso de este producto; el inciso pide los compromisos actualizados con su vigencia y alcance.",
  },
  "4.4-e": {
    statement:
      "Enlista las recomendaciones para la continuidad y evolución de la solución tecnológica implementada en la MiPyME.",
    required: ["Recomendaciones para la continuidad y evolución de la solución implementada"],
    origin: "inciso",
    productCriterion: PC["4.4"] ?? "",
  },
  "4.4-f": {
    statement:
      "Incluye la firma de conformidad del responsable de la MiPyME sobre el cierre del proyecto.",
    required: ["Firma de conformidad del responsable de la MiPyME sobre el cierre del proyecto"],
    origin: "inciso",
    productCriterion: PC["4.4"] ?? "",
    extra:
      "El ejemplo presenta esta sección como la declaración de cierre; el inciso pide la firma de conformidad del responsable sobre el cierre.",
  },

  // ——— Desempeño D3.1 (sus 5 criterios oficiales) ———
  "D3.1": {
    statement:
      "Capacita al equipo de la MiPyME en el uso y operación de la solución tecnológica de modernización digital implementada.",
    required: [
      "Presentar las funcionalidades principales de la solución y su propósito dentro de los procesos de la MiPyME",
      "Demostrar la operación de la solución con casos de uso reales del contexto de la MiPyME",
      "Explicar las instrucciones estandarizadas para interactuar con los componentes de IA",
      "Indicar los procedimientos para reportar errores/solicitar soporte, enfatizando que las fallas deben reportarse al momento de ser detectadas",
      "Mencionar la importancia de validar resultados/procesos críticos a partir de la solución implementada",
    ],
    origin: "inciso",
    productCriterion: PC["D3.1"] ?? "",
    extra:
      "El ejemplo agrega los datos de su sesión (fecha, asistentes y apoyos usados); el desempeño se acredita demostrando estos cinco criterios frente al evaluador.",
  },
};

/**
 * Convierte la vista de Requerimientos de una característica al MISMO
 * código del editor del usuario (Markdown ligero), conservando contenido
 * Y diseño: título, criterio del producto, enunciado citado, lista de
 * verificación de datos requeridos, origen y contraste con el ejemplo.
 * Es la plantilla que el usuario pega en su celda para construir lo suyo
 * solo con lo que el estándar pide.
 */
export function requirementsToMarkdown(
  code: string,
  charTitle: string,
  req: CharRequirement,
  standardCode: string = "EC1836",
): string {
  const parts: string[] = [
    `## Requerimientos del estándar — ${code}: ${charTitle}`,
    `**Criterio del producto (${standardCode}):** ${req.productCriterion}`,
    `> ${req.statement}`,
  ];
  if (req.required.length > 0) {
    parts.push(
      ["### Datos requeridos", ...req.required.map((item) => `- [ ] ${item}`)].join("\n"),
    );
  } else {
    parts.push(
      "### Datos requeridos\n\nEl estándar no pide datos específicos para esta sección en este producto.",
    );
  }
  parts.push(`*${REQ_ORIGIN_LABEL[req.origin]}. ${reqOriginNote(req.origin, standardCode)}*`);
  if (req.extra) {
    parts.push(`**El ejemplo incluye además:** ${req.extra}`);
  }
  return parts.join("\n\n");
}
