// Requerimientos del estándar EC1830 POR CARACTERÍSTICA.
//
// Fuente ÚNICA: el PDF oficial del EC1830 del CONOCER, versionado en
// el workspace (~/workspace/ec1836-visor-plantilla/estandar-ec1830/
// estandar-ec1830.txt, extracción del PDF oficial). En este estándar
// la correspondencia es directa y NO interpretativa: cada producto
// trae sus incisos oficiales numerados y cada inciso ES una
// característica de la plantilla (ec1830.ts), en el mismo orden. Por
// eso todos los requerimientos llevan origin "inciso": el enunciado
// es el inciso oficial y la lista son los datos/componentes que el
// propio inciso enumera. Los desempeños llevan también origin
// "inciso", con sus criterios oficiales como lista. Nada se deriva de
// un ejemplo: el EC1830 no tiene ejemplo cargado, y ningún campo de
// este archivo viene de otra fuente.

import type { CharRequirement } from "./requirements";

const PC: Record<string, string> = {
  "1.1": "El reporte de evaluación inicial de la MiPyME, elaborado",
  "1.2": "El informe de disponibilidad y calidad de los datos de la MiPyME, elaborado",
  "1.3": "El informe de diagnóstico de procesos, actividades y áreas de trabajo, acordado",
  "1.4": "El reporte de madurez digital y disposición al cambio, elaborado",
  "1.5": "La matriz de impacto, viabilidad y esfuerzo, propuesta",
  "1.6": "La hoja de ruta de adopción de soluciones de IA, elaborada",
  "1.7": "La propuesta final de adopción de soluciones de IA, integrada",
  "2.1": "Las soluciones de IA en la operación, implementadas",
  "2.2": "El informe técnico de configuración de las soluciones de IA, elaborado",
  "2.3": "El material de capacitación para la adopción de soluciones de IA, elaborado",
  "3.1": "El reporte de evaluación de resultados de la adopción de soluciones de IA, elaborado",
  "3.2": "El acta de cierre del proyecto de adopción de soluciones de IA, documentada",
  "D1.1": "Desempeño: presenta la propuesta final de adopción de soluciones de IA",
  "D2.1": "Desempeño: presenta al representante/responsable del proceso de la MiPyME las soluciones de IA implementadas",
  "D2.2": "Desempeño: capacita al personal de la MiPyME en el uso de las soluciones de IA",
  "D3.1": "Desempeño: presenta los resultados de la adopción de soluciones de IA ante el emprendedor/responsables del proceso de la MiPyME",
};

function req(
  productId: string,
  statement: string,
  required: string[],
): CharRequirement {
  return {
    statement,
    required,
    origin: "inciso",
    productCriterion: PC[productId] ?? "",
  };
}

const FORMATO: string[] = [
  "Presentación en formato digital o físico",
  "Redacción clara",
  "Sin errores ortográficos",
];

export const CHAR_REQUIREMENTS_1830: Record<string, CharRequirement> = {
  // ——— Producto 1.1 (7 incisos) ———
  "1.1-a": req("1.1",
    "Contiene el perfil empresarial de la MiPyME considerando nombre comercial/razón social, giro y número de empleados.",
    [
      "Nombre comercial/razón social",
      "Giro",
      "Número de empleados",
    ]),
  "1.1-b": req("1.1",
    "Incluye la ubicación, correo electrónico, teléfono y nombre de la persona de contacto por parte de la MiPyME.",
    [
      "Ubicación",
      "Correo electrónico",
      "Teléfono",
      "Nombre de la persona de contacto",
    ]),
  "1.1-c": req("1.1",
    "Contiene los antecedentes/resultados de las acciones de mejora aplicadas previamente por el cliente en materia tecnológica.",
    ["Antecedentes y resultados de las acciones de mejora tecnológica aplicadas previamente por el cliente"]),
  "1.1-d": req("1.1",
    "Contiene las áreas de mejora/problemas a resolver desde la perspectiva del representante de la MiPyME y antigüedad de ello.",
    [
      "Áreas de mejora y problemas a resolver, desde la perspectiva del representante de la MiPyME",
      "Antigüedad de los problemas",
    ]),
  "1.1-e": req("1.1",
    "Incluye los objetivos, indicadores de impacto operativo y metas.",
    [
      "Objetivos",
      "Indicadores de impacto operativo",
      "Metas",
    ]),
  "1.1-f": req("1.1",
    "Indica los recursos, tiempos y entregas esperadas de acuerdo con el alcance planteado.",
    [
      "Recursos",
      "Tiempos",
      "Entregas esperadas, de acuerdo con el alcance planteado",
    ]),
  "1.1-g": req("1.1",
    "Se presenta de forma digital/físico sin errores ortográficos.",
    FORMATO),

  // ——— Producto 1.2 (4 incisos) ———
  "1.2-a": req("1.2",
    "Contiene las fuentes de información existentes en los procesos operativos.",
    ["Fuentes de información existentes en los procesos operativos"]),
  "1.2-b": req("1.2",
    "Indica que la información requerida está completa y disponible en tiempo y forma.",
    ["Constancia de que la información requerida está completa y disponible en tiempo y forma"]),
  "1.2-c": req("1.2",
    "Incluye las necesidades de optimización/estructuración de los datos existentes previo a la adopción.",
    ["Necesidades de optimización y estructuración de los datos existentes, previas a la adopción"]),
  "1.2-d": req("1.2",
    "Contiene los hallazgos detectados en la disponibilidad y calidad de los datos.",
    ["Hallazgos detectados en la disponibilidad y calidad de los datos"]),

  // ——— Producto 1.3 (4 incisos) ———
  "1.3-a": req("1.3",
    "Contiene el mapa de los procesos analizados.",
    ["Mapa de los procesos analizados"]),
  "1.3-b": req("1.3",
    "Incluye la clasificación de los procesos por área funcional.",
    ["Clasificación de los procesos por área funcional"]),
  "1.3-c": req("1.3",
    "Contiene los cuellos de botella y los principales puntos de dolor identificados.",
    [
      "Cuellos de botella identificados",
      "Principales puntos de dolor identificados",
    ]),
  "1.3-d": req("1.3",
    "Incluye las resistencias al cambio detectadas durante el diagnóstico.",
    ["Resistencias al cambio detectadas durante el diagnóstico"]),

  // ——— Producto 1.4 (6 incisos) ———
  "1.4-a": req("1.4",
    "Incluye la descripción de la metodología y la(s) herramienta(s) utilizada(s).",
    [
      "Descripción de la metodología utilizada",
      "Herramienta(s) utilizada(s)",
    ]),
  "1.4-b": req("1.4",
    "Contiene los resultados del test de madurez digital y disposición al cambio aplicado.",
    ["Resultados del test de madurez digital y disposición al cambio aplicado"]),
  "1.4-c": req("1.4",
    "Incluye la descripción del nivel de madurez digital por dimensión evaluada.",
    ["Descripción del nivel de madurez digital por dimensión evaluada"]),
  "1.4-d": req("1.4",
    "Contiene comentarios sobre la disposición al cambio por parte del personal.",
    ["Comentarios sobre la disposición al cambio por parte del personal"]),
  "1.4-e": req("1.4",
    "Incluye las soluciones de IA recomendadas con base en los resultados obtenidos.",
    ["Soluciones de IA recomendadas con base en los resultados obtenidos"]),
  "1.4-f": req("1.4",
    "Incluye un tablero base de indicadores para el seguimiento de la transformación digital.",
    ["Tablero base de indicadores para el seguimiento de la transformación digital"]),

  // ——— Producto 1.5 (3 incisos) ———
  "1.5-a": req("1.5",
    "Contiene el listado de las soluciones de IA que mejor se interrelacionen respecto del impacto, la viabilidad y el esfuerzo en los procesos de la MiPyME.",
    ["Listado de las soluciones de IA que mejor se interrelacionan por impacto, viabilidad y esfuerzo en los procesos"]),
  "1.5-b": req("1.5",
    "Contiene la priorización de las oportunidades de soluciones de IA.",
    ["Priorización de las oportunidades de soluciones de IA"]),
  "1.5-c": req("1.5",
    "Incluye los beneficios esperados para la MiPyME y la viabilidad de la adopción.",
    [
      "Beneficios esperados para la MiPyME",
      "Viabilidad de la adopción",
    ]),

  // ——— Producto 1.6 (7 incisos) ———
  "1.6-a": req("1.6",
    "Contiene el listado de la(s) solución(es) de IA seleccionada(s) para la MiPyME.",
    ["Listado de las soluciones de IA seleccionadas para la MiPyME"]),
  "1.6-b": req("1.6",
    "Contiene descritas las mejoras en la operación de los procesos con la solución de IA.",
    ["Mejoras en la operación de los procesos con la solución de IA, descritas"]),
  "1.6-c": req("1.6",
    "Incluye las fases/etapas de adopción del proyecto.",
    ["Fases y etapas de adopción del proyecto"]),
  "1.6-d": req("1.6",
    "Incluye las actividades y responsables de cada etapa.",
    [
      "Actividades de cada etapa",
      "Responsables de cada etapa",
    ]),
  "1.6-e": req("1.6",
    "Contiene el cronograma con las actividades de adopción para cada etapa del proyecto.",
    ["Cronograma con las actividades de adopción para cada etapa del proyecto"]),
  "1.6-f": req("1.6",
    "Incluye los recursos tecnológicos, humanos y financieros requeridos.",
    [
      "Recursos tecnológicos requeridos",
      "Recursos humanos requeridos",
      "Recursos financieros requeridos",
    ]),
  "1.6-g": req("1.6",
    "Incluye indicadores de impacto operativo para evaluar el avance de la adopción y dar seguimiento al proyecto.",
    ["Indicadores de impacto operativo para evaluar el avance de la adopción y dar seguimiento al proyecto"]),

  // ——— Producto 1.7 (8 incisos) ———
  "1.7-a": req("1.7",
    "Contiene el informe de diagnóstico de procesos, actividades y áreas de trabajo.",
    ["Informe de diagnóstico de procesos, actividades y áreas de trabajo"]),
  "1.7-b": req("1.7",
    "Incluye el reporte de madurez digital y disposición al cambio.",
    ["Reporte de madurez digital y disposición al cambio"]),
  "1.7-c": req("1.7",
    "Contiene la matriz de impacto, viabilidad y esfuerzo.",
    ["Matriz de impacto, viabilidad y esfuerzo"]),
  "1.7-d": req("1.7",
    "Incluye la hoja de ruta de adopción de soluciones de IA, considerando el cronograma, actividades y áreas de trabajo.",
    [
      "Hoja de ruta de adopción de soluciones de IA",
      "Cronograma",
      "Actividades",
      "Áreas de trabajo",
    ]),
  "1.7-e": req("1.7",
    "Contiene la propuesta económica de consultoría, considerando la aplicación del diagnóstico y del test de madurez digital y disposición al cambio.",
    [
      "Propuesta económica de consultoría",
      "Aplicación del diagnóstico",
      "Aplicación del test de madurez digital y disposición al cambio",
    ]),
  "1.7-f": req("1.7",
    "Incluye la evidencia escrita/digital del visto bueno por parte de la persona responsable de la MiPyME.",
    ["Evidencia escrita o digital del visto bueno de la persona responsable de la MiPyME"]),
  "1.7-g": req("1.7",
    "Incluye el acuerdo de confidencialidad firmado por ambas partes.",
    ["Acuerdo de confidencialidad firmado por ambas partes"]),
  "1.7-h": req("1.7",
    "Se presenta en formato digital/físico, con redacción clara y sin errores ortográficos.",
    FORMATO),

  // ——— Producto 2.1 (6 incisos) ———
  "2.1-a": req("2.1",
    "Se encuentran configuradas en el entorno tecnológico de la MiPyME conforme al plan de adopción definido.",
    ["Configuración en el entorno tecnológico de la MiPyME conforme al plan de adopción definido"]),
  "2.1-b": req("2.1",
    "Operan en al menos un proceso administrativo/operativo/comercial del negocio de la MiPyME.",
    ["Operación en al menos un proceso administrativo, operativo o comercial del negocio"]),
  "2.1-c": req("2.1",
    "Incluyen la descripción del caso de uso para el cual fueron implementadas.",
    ["Descripción del caso de uso para el cual fueron implementadas"]),
  "2.1-d": req("2.1",
    "Muestran la evidencia de mejora en el funcionamiento y en condiciones reales de operación.",
    ["Evidencia de mejora en el funcionamiento, en condiciones reales de operación"]),
  "2.1-e": req("2.1",
    "Especifican las herramientas/plataformas de IA utilizadas.",
    ["Herramientas y plataformas de IA utilizadas, especificadas"]),
  "2.1-f": req("2.1",
    "Indican el nombre del usuario responsable de la operación dentro de la MiPyME.",
    ["Nombre del usuario responsable de la operación dentro de la MiPyME"]),

  // ——— Producto 2.2 (9 incisos) ———
  "2.2-a": req("2.2",
    "Contiene la descripción de las herramientas/plataformas de IA configuradas y su propósito dentro de los procesos de la MiPyME.",
    [
      "Descripción de las herramientas/plataformas de IA configuradas",
      "Propósito de cada herramienta dentro de los procesos de la MiPyME",
    ]),
  "2.2-b": req("2.2",
    "Incluye los parámetros de configuración aplicados en cada herramienta de IA.",
    ["Parámetros de configuración aplicados en cada herramienta de IA"]),
  "2.2-c": req("2.2",
    "Contiene especificadas las integraciones realizadas con los sistemas, plataformas o procesos existentes de la MiPyME.",
    ["Integraciones realizadas con los sistemas, plataformas o procesos existentes, especificadas"]),
  "2.2-d": req("2.2",
    "Incluye los requisitos técnicos necesarios para el funcionamiento de las soluciones implementadas en la MiPyME.",
    ["Requisitos técnicos necesarios para el funcionamiento de las soluciones implementadas"]),
  "2.2-e": req("2.2",
    "Incluye los elementos de ciberseguridad considerados para la operación del sistema, así como las leyes y normas aplicables.",
    [
      "Elementos de ciberseguridad considerados para la operación del sistema",
      "Leyes y normas aplicables",
    ]),
  "2.2-f": req("2.2",
    "Contiene los accesos y permisos configurados para los usuarios de la MiPyME que operan las soluciones.",
    ["Accesos y permisos configurados para los usuarios que operan las soluciones"]),
  "2.2-g": req("2.2",
    "Contiene los resultados de las pruebas funcionales ejecutadas para verificar el funcionamiento de la solución en el entorno de la MiPyME: pruebas de funcionamiento, pruebas de integración y pruebas de uso en condiciones reales.",
    [
      "Resultados de las pruebas de funcionamiento",
      "Resultados de las pruebas de integración",
      "Resultados de las pruebas de uso en condiciones reales",
    ]),
  "2.2-h": req("2.2",
    "Contiene especificados los indicadores de impacto operativo obtenidos durante la fase de pruebas.",
    ["Indicadores de impacto operativo obtenidos durante la fase de pruebas, especificados"]),
  "2.2-i": req("2.2",
    "Se presenta en formato digital, con redacción clara y sin errores ortográficos.",
    FORMATO),

  // ——— Producto 2.3 (6 incisos) ———
  "2.3-a": req("2.3",
    "Contiene las instrucciones paso a paso para operar cada herramienta de IA implementada.",
    ["Instrucciones paso a paso para operar cada herramienta de IA implementada"]),
  "2.3-b": req("2.3",
    "Incluye ejemplos de uso aplicados al contexto específico de la MiPyME.",
    ["Ejemplos de uso aplicados al contexto específico de la MiPyME"]),
  "2.3-c": req("2.3",
    "Especifica los prompts o instrucciones recomendadas para cada herramienta de IA.",
    ["Prompts o instrucciones recomendadas para cada herramienta de IA"]),
  "2.3-d": req("2.3",
    "Incluye las buenas prácticas de uso y las acciones a realizar ante errores frecuentes en la operación de la solución.",
    [
      "Buenas prácticas de uso",
      "Acciones a realizar ante errores frecuentes en la operación",
    ]),
  "2.3-e": req("2.3",
    "Está adaptado al nivel de alfabetización digital del personal capacitado.",
    ["Adaptación al nivel de alfabetización digital del personal capacitado"]),
  "2.3-f": req("2.3",
    "Se presenta en formato digital, accesible y comprensible para el personal de la MiPyME.",
    [
      "Presentación en formato digital",
      "Accesible y comprensible para el personal de la MiPyME",
    ]),

  // ——— Producto 3.1 (5 incisos) ———
  "3.1-a": req("3.1",
    "Contiene la comparación de los indicadores de impacto operativo de los procesos antes y después de la adopción, mostrando la eficiencia lograda/retorno de inversión.",
    [
      "Comparación de los indicadores de impacto operativo antes y después de la adopción",
      "Eficiencia lograda",
      "Retorno de inversión",
    ]),
  "3.1-b": req("3.1",
    "Incluye los resultados y hallazgo cualitativos en los procesos intervenidos.",
    ["Resultados y hallazgos cualitativos en los procesos intervenidos"]),
  "3.1-c": req("3.1",
    "Incluye el registro de incidencias presentadas durante la operación y las acciones correctivas aplicadas.",
    [
      "Registro de incidencias presentadas durante la operación",
      "Acciones correctivas aplicadas",
    ]),
  "3.1-d": req("3.1",
    "Contiene descrito el nivel de adopción de las soluciones de IA por parte del personal de la MiPyME.",
    ["Nivel de adopción de las soluciones de IA por parte del personal, descrito"]),
  "3.1-e": req("3.1",
    "Se presenta en formato digital/físico, con redacción clara y sin errores ortográficos.",
    FORMATO),

  // ——— Producto 3.2 (7 incisos) ———
  "3.2-a": req("3.2",
    "Contiene el resumen ejecutivo del proyecto: alcance, objetivos y resultados obtenidos.",
    [
      "Alcance del proyecto",
      "Objetivos",
      "Resultados obtenidos",
    ]),
  "3.2-b": req("3.2",
    "Incluye el listado de las soluciones de IA implementadas y su estado operativo al cierre.",
    [
      "Listado de las soluciones de IA implementadas",
      "Estado operativo de cada solución al cierre",
    ]),
  "3.2-c": req("3.2",
    "Incluye las lecciones aprendidas durante el proyecto de adopción.",
    ["Lecciones aprendidas durante el proyecto de adopción"]),
  "3.2-d": req("3.2",
    "Contiene descritos los compromisos pendientes y próximos pasos acordados entre ambas partes.",
    [
      "Compromisos pendientes, descritos",
      "Próximos pasos acordados entre ambas partes",
    ]),
  "3.2-e": req("3.2",
    "Contiene los datos de contacto: nombre, correo y teléfono para el soporte técnico en incidencias futuras.",
    [
      "Nombre de contacto para soporte técnico",
      "Correo de contacto",
      "Teléfono de contacto",
    ]),
  "3.2-f": req("3.2",
    "Incluye nombre completo y firmas del consultor y del representante de la MiPyME.",
    [
      "Nombre completo y firma del consultor",
      "Nombre completo y firma del representante de la MiPyME",
    ]),
  "3.2-g": req("3.2",
    "Se presenta en formato digital/físico, sin errores ortográficos.",
    FORMATO),

  // ——— Desempeños (sus criterios oficiales como lista) ———
  "D1.1": req("D1.1",
    "Presenta la propuesta final de adopción de soluciones de IA, cumpliendo los cinco criterios oficiales del desempeño.",
    [
      "Exponer el contexto de la MiPyME y el resultado del diagnóstico, especificando la principal situación a resolver con la adopción",
      "Explicar las soluciones de IA recomendadas según las áreas de mejora identificadas con las partes involucradas",
      "Mostrar los pasos a seguir y la secuencia de actividades, con base en la hoja de ruta de adopción propuesta",
      "Explicar los costos y beneficios de la propuesta económica del proyecto",
      "Atender las dudas del representante de la MiPyME acerca del alcance y tiempos de adopción",
    ]),
  "D2.1": req("D2.1",
    "Presenta al representante/responsable del proceso de la MiPyME las soluciones de IA implementadas, cumpliendo los cinco criterios oficiales del desempeño.",
    [
      "Explicar el funcionamiento de las soluciones implementadas en los procesos de la MiPyME",
      "Describir los casos de uso y beneficios operativos de las soluciones implementadas",
      "Demostrar el funcionamiento de las soluciones en el entorno real de operación",
      "Explicar las recomendaciones para el uso adecuado y continuidad de las soluciones",
      "Preguntar si existen comentarios y solicitar retroalimentación al representante/responsables del proceso",
    ]),
  "D2.2": req("D2.2",
    "Capacita al personal de la MiPyME en el uso de la(s) solución(es) de IA, cumpliendo los seis criterios oficiales del desempeño.",
    [
      "Presentar las herramientas/plataformas de IA implementadas y su relación con los procesos de la MiPyME",
      "Explicar la utilidad de cada herramienta en el contexto operativo, con ejercicios prácticos y casos de uso aplicados",
      "Sensibilizar al personal sobre beneficios, alcance y buenas prácticas de uso de la IA en el negocio",
      "Solicitar al personal que ejecute de manera autónoma el proceso con las herramientas/plataformas de IA",
      "Resolver dudas del personal acerca del uso de las herramientas/plataformas de IA",
      "Confirmar la comprensión del personal al aplicar los ejercicios prácticos",
    ]),
  "D3.1": req("D3.1",
    "Presenta los resultados de la adopción de soluciones de IA ante el emprendedor/responsables del proceso de la MiPyME, cumpliendo los ocho criterios oficiales del desempeño.",
    [
      "Mostrar la comparación de los indicadores de impacto operativo antes y después de la adopción",
      "Explicar los resultados obtenidos con relación a los objetivos definidos en la hoja de ruta de adopción",
      "Describir el retorno de inversión estimado de las soluciones implementadas",
      "Exponer las mejoras operativas logradas en los procesos donde se implementaron las soluciones",
      "Señalar las incidencias presentadas durante la operación y las acciones correctivas aplicadas",
      "Proponer las recomendaciones de mejora continua y optimización de las soluciones implementadas",
      "Obtener la retroalimentación del emprendedor/responsables del proceso acerca de los resultados obtenidos",
      "Obtener de manera verbal/escrita la conformidad del emprendedor respecto a los resultados de la adopción",
    ]),
};
