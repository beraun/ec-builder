# Avisos de terceros

El código propio del Constructor de expedientes se distribuye bajo la
licencia MIT (ver `LICENSE`). Los siguientes componentes y materiales
son de terceros y conservan sus propios términos:

## Estándares de competencia (CONOCER)

Las plantillas de los estándares EC1830, EC1835, EC1836 y EC1848 son
**plantillas de apoyo basadas en los estándares oficiales** del
Consejo Nacional de Normalización y Certificación de Competencias
Laborales (CONOCER, https://conocer.gob.mx/). Los textos oficiales de
los estándares pertenecen a sus titulares y se reproducen con fines
de estudio y trabajo conforme a la edición oficial de cada estándar;
consúltala siempre en la fuente oficial antes de una evaluación.
Este repositorio no es una publicación oficial del CONOCER.

Ediciones oficiales (publicación en el Diario Oficial de la
Federación, 28 de octubre de 2026):

- EC1830 — Adopción de soluciones de inteligencia artificial en los
  procesos de la MiPyME: https://www.conocer.gob.mx/contenido/publicaciones_dof/2026/tercera_so/EC1830.pdf
- EC1835 — Creación de soluciones comerciales con Inteligencia
  Artificial en la MiPyME: https://www.conocer.gob.mx/contenido/publicaciones_dof/2026/tercera_so/EC1835.pdf
- EC1836 — Creación de soluciones tecnológicas con Inteligencia
  Artificial en la modernización digital de la MiPyME: https://www.conocer.gob.mx/contenido/publicaciones_dof/2026/tercera_so/EC1836.pdf
- EC1848 — Prestación de servicios de consultoría en mercadotecnia
  digital con Inteligencia Artificial en la MiPyME: https://www.conocer.gob.mx/contenido/publicaciones_dof/2026/tercera_so/EC1848.pdf

## Tipografías

- **Inter** (Rasmus Andersson y colaboradores), licencia SIL Open
  Font License 1.1. Se usa en la interfaz y en el PDF.
- **Cousine** (Steve Matteson), licencia SIL Open Font License 1.1.
  Se usa en los folios y numerales del PDF.

## Corrector ortográfico

- **nspell** (licencia MIT), corrector compatible con Hunspell.
- **dictionary-es** (licencias GPL-3.0 OR LGPL-3.0 OR MPL-1.1):
  diccionario de español para correctores Hunspell, derivado del
  diccionario de la comunidad hispanohablante. El servidor autónomo
  (`servidor/`) lo lee del paquete npm solo si instalas las
  dependencias opcionales; el servidor de la variante Space
  (`app/server/src/dict-es.ts`) trae una copia incrustada, sujeta a
  esas mismas licencias. La herramienta funciona sin corrector.

## Bibliotecas

El cliente y el servidor usan bibliotecas abiertas (React, jsPDF,
zod, drizzle-orm y otras) bajo sus respectivas licencias, declaradas
en los manifiestos `package.json` de cada carpeta.
