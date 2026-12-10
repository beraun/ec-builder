// Valores canónicos del perfil de estilo integrado. El servidor
// siembra con ellos la tabla style_profiles la primera vez que se
// piden los perfiles y los usa para RESTAURAR el perfil integrado a
// su configuración predeterminada (restoreStyleProfile). Deben
// coincidir con la configuración canónica del cliente
// (client/src/profiles.ts: NEUTRO_CONFIG): el cliente la usa como
// base del editor y como respaldo local; el servidor es la fuente
// al sembrar y al restaurar.
//
// «neutro»: perfil profesional genérico, sin nombre de persona ni
// consultoría; es el predeterminado de los proyectos nuevos para
// que ninguna identidad particular aparezca automáticamente en
// documentos ajenos.

export const NEUTRO_PROFILE_ID = "neutro";

const BASE_SIZES = {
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
};

const BASE_MARGINS = { left: 53.3, right: 53.35, top: 64, bottom: 61 };

const BASE_SPACING = {
  paragraphAfter: 6,
  subtitleBefore: 8,
  subtitleAfter: 6,
  leadInAfter: 6,
  tableBefore: 8,
  tableAfter: 8,
  figureBefore: 8,
  figureAfter: 8,
  listAfter: 6,
};

export const BUILTIN_PROFILES = [
  {
    id: NEUTRO_PROFILE_ID,
    name: "Neutro profesional",
    config: {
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
      sizes: { ...BASE_SIZES },
      margins: { ...BASE_MARGINS },
      spacing: { ...BASE_SPACING },
    },
  },
] as const;

/** Los perfiles integrados que se siembran: solo el «Neutro
    profesional». */
export function builtinProfilesForInstall() {
  return [...BUILTIN_PROFILES];
}

/** El perfil de respaldo para un proyecto sin perfil válido. */
export const FALLBACK_PROFILE_ID = NEUTRO_PROFILE_ID;
