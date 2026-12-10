// VERSIÓN LIMPIA para la salida distribuible (etapa 5, §6).
// Sustituye a server/src/dev-seed.ts al generar el paquete: la
// semilla original es la foto de los proyectos reales de la
// instalación de desarrollo (textos, avance y adjuntos) y no
// viaja. Conserva las interfaces para que el código compile igual;
// la semilla queda vacía y, en modo «limpia», la acción
// seedDevCopy se niega a ejecutarse.

export interface DevSeedAttachment {
  id: string;
  scope: "char" | "product";
  refKey: string;
  blobKey: string;
  name: string;
  mime: string;
  createdAt: string;
  dataBase64: string;
}

export interface DevSeedProject {
  id: string;
  name: string;
  org: string;
  description: string;
  standardId: string;
  color: string;
  createdAt: string;
  updatedAt: string;
  chars: {
    charKey: string;
    productId: string;
    status: string;
    myText: string;
    note: string;
    updatedAt: string;
  }[];
  products: { productId: string; myText: string; updatedAt: string }[];
  guide: {
    itemKey: string;
    status: string;
    note: string;
    how: string;
    support: string;
    updatedAt: string;
  }[];
  checks: { charKey: string; itemIndex: number; checked: number }[];
  attachments: DevSeedAttachment[];
}

export interface DevSeedData {
  projects: DevSeedProject[];
  settings: { key: string; value: string }[];
}

export const DEV_SEED: DevSeedData = { projects: [], settings: [] };
