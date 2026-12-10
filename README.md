# Constructor de expedientes

![Licencia: MIT](https://img.shields.io/badge/Licencia-MIT-green.svg)
![Node](https://img.shields.io/badge/Node-%3E%3D22.13-339933?logo=node.js&logoColor=white)
![Bun](https://img.shields.io/badge/Bun-1.4.4-000000?logo=bun&logoColor=white)

Aplicación web para construir expedientes de evidencias alineados a los estándares de competencia del CONOCER: gestión de proyectos por estándar, criterios de evaluación con verificación, textos por criterio, adjuntos de evidencia, avance calculado y exportación del expediente en PDF.

El repositorio contiene el código completo de la herramienta, listo para instalarse en un equipo personal o en un servidor. No incluye datos de usuarios ni proyectos de ejemplo.

![Pantalla de proyectos del Constructor de expedientes](docs/captura.png)

*La pantalla de proyectos, con un expediente EC1836 y su avance. El proyecto mostrado es de ejemplo; la herramienta arranca sin proyectos.*

![Interior de un proyecto en el Constructor de expedientes](docs/captura-visor.png)

*Dentro del proyecto: a la izquierda, el panel con el avance por elemento; al centro, el editor del inciso; a la derecha, lo que pide el estándar con su lista de verificación.*

## Características

- **Proyectos por estándar**, con sus productos y criterios de evaluación precargados como plantillas de apoyo; creación, edición y eliminación de proyectos.
- **Verificación por criterio** (palomitas) y textos editables por criterio, producto y proyecto.
- **Adjuntos de evidencia** en imagen, asociados a productos y criterios.
- **Avance derivado**: el porcentaje de «criterios verificados» se calcula del estado real del expediente.
- **Exportación en PDF** del expediente completo, con perfil de estilo «Neutro profesional».
- **Corrector ortográfico en español** (opcional).
- **Sin cuentas en el modo local**: la aplicación se usa directamente, sin registro ni autenticación impuesta.
- **Datos portables**: la información vive en un único archivo SQLite y una carpeta de adjuntos.

## Estándares incluidos

Plantillas de apoyo basadas en las ediciones oficiales publicadas en el Diario Oficial de la Federación (28 de octubre de 2026). Consulta siempre el texto oficial antes de una evaluación.

| Estándar | Título | Nivel | Edición oficial |
|---|---|---|---|
| EC1830 | Adopción de soluciones de inteligencia artificial en los procesos de la MiPyME | 3 | [PDF oficial](https://www.conocer.gob.mx/contenido/publicaciones_dof/2026/tercera_so/EC1830.pdf) |
| EC1835 | Creación de soluciones comerciales con Inteligencia Artificial en la MiPyME | 3 | [PDF oficial](https://www.conocer.gob.mx/contenido/publicaciones_dof/2026/tercera_so/EC1835.pdf) |
| EC1836 | Creación de soluciones tecnológicas con Inteligencia Artificial en la modernización digital de la MiPyME | 4 | [PDF oficial](https://www.conocer.gob.mx/contenido/publicaciones_dof/2026/tercera_so/EC1836.pdf) |
| EC1848 | Prestación de servicios de consultoría en mercadotecnia digital con Inteligencia Artificial en la MiPyME | 3 | [PDF oficial](https://www.conocer.gob.mx/contenido/publicaciones_dof/2026/tercera_so/EC1848.pdf) |

## Requisitos

- **Node.js 22.13 o más nuevo** (recomendado: 24 LTS; ejecuta el servidor e incluye el servidor HTTP y SQLite).
- **Bun 1.4.4** (solo para compilar el cliente; es la combinación con la que se genera y se prueba este paquete).

No se requiere ningún motor de base de datos adicional: SQLite viene integrado en Node y la información se guarda en un solo archivo.

> **Nota:** con Node 22, al arrancar el servidor verás un aviso de que `node:sqlite` es una función experimental. Es esperado y no afecta el funcionamiento; la versión recomendada es Node 24 LTS.

## Instalación (modo local)

1. Clona el repositorio e instala las dependencias del cliente:

   ```bash
   git clone https://github.com/beraun/ec-builder.git
   cd ec-builder/app
   bun install --frozen-lockfile
   ```

2. En `app/client/src/config.ts`, asigna la dirección del servidor local a `API_URL` (sustituye el marcador `__RELLENAR_URL_API__`):

   ```ts
   export const API_URL = "http://127.0.0.1:8787/api";
   ```

   `LOGIN_REQUERIDO` permanece en `false`: en modo local la aplicación no solicita ninguna cuenta.

3. Compila el cliente:

   ```bash
   bun ./client/build.mjs
   ```

4. Inicia el servidor (un solo proceso sirve la API y el cliente compilado):

   ```bash
   cd ../servidor
   node local.mjs
   ```

5. Abre **http://127.0.0.1:8787** en el navegador y crea el primer proyecto.

### Datos y respaldo

- Base de datos: `servidor/constructor.db` (archivo SQLite).
- Adjuntos: `servidor/adjuntos/`.
- Para respaldar, basta copiar la carpeta `servidor/` completa.

### Corrector ortográfico (opcional)

La aplicación funciona sin él. Para activarlo, instala las dependencias opcionales del servidor:

```bash
# desde la raíz del repositorio (si ya estás en servidor/, omite el cd)
cd servidor
npm install
```

## Otras rutas de despliegue

### En una nube (multiusuario)

El mismo servidor de acciones (`servidor/index.mjs`) puede ejecutarse como función tras una API HTTP, con una tabla llave-valor y un almacén de objetos del proveedor elegido. En este modo la identidad por usuario viene activada por defecto, y se incluye un disparador opcional de registro por invitación (`servidor/trigger.mjs`). La guía completa está en [`servidor/README.md`](servidor/README.md).

### Como Space de Muse

La carpeta `app/` corresponde también al código fuente de un *Space* de Muse (cliente, servidor y migraciones en el formato de esa plataforma, que aporta su propio SDK al importarlo). Es la variante en la que se desarrolló originalmente la herramienta; para uso personal se recomienda la ruta local.

## Estructura del proyecto

```
.
├── app/                  Aplicación: cliente, servidor de Space y migraciones
│   ├── client/           Cliente web (React + TypeScript)
│   ├── server/           Acciones para la plataforma Space
│   └── drizzle/          Migraciones de base de datos (variante Space)
├── servidor/             Servidor de acciones autónomo (Node)
│   ├── local.mjs         Servidor HTTP local con SQLite
│   ├── index.mjs         Las 25 acciones y 2 reservadas (modo local y modo nube)
│   ├── trigger.mjs       Registro por invitación (opcional, modo nube)
│   └── README.md         Guía del servidor
├── LICENSE               Licencia MIT del código propio
└── AVISOS-DE-TERCEROS.md Términos de estándares, tipografías y bibliotecas
```

## Privacidad

Este paquete no contiene datos personales ni contenido de expedientes reales: la semilla de desarrollo viaja vacía, no hay capa de ejemplo, el único perfil de estilo integrado es «Neutro profesional» y los identificadores de infraestructura del autor fueron sustituidos por marcadores. Cada instalación define sus propios usuarios, proyectos y su política de privacidad.

## Licencia

El código propio se distribuye bajo la licencia [MIT](LICENSE). Los estándares, las tipografías (Inter y Cousine, SIL OFL 1.1), el diccionario de español y las bibliotecas incluidas conservan sus propios términos; véase [`AVISOS-DE-TERCEROS.md`](AVISOS-DE-TERCEROS.md).

---

Desarrollado por **Jorge Beraun** con asistencia de inteligencia artificial.
