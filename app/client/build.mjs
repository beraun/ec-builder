// Empaquetado del cliente para la salida autónoma: un Bun.build directo,
// sin el SDK de Spaces, con la misma configuración que producía el
// empaquetador canónico — entrada `client/index.html`, salida
// `client/dist/`, minificado, NODE_ENV de producción forzado (las
// rutas de desarrollo de React se eliminan) y nombres de asset con
// hash bajo `assets/`.
//
// Se ejecuta desde la raíz del proyecto: `bun ./client/build.mjs`.

import { rm } from "node:fs/promises";
import { basename } from "node:path";
import tailwindPlugin from "bun-plugin-tailwind";

const ENTRY = "./client/index.html";
const OUTDIR = "./client/dist";

if (typeof Bun === "undefined" || typeof Bun.build !== "function") {
  throw new Error("build.mjs must run under Bun");
}

await rm(OUTDIR, { force: true, recursive: true });

const result = await Bun.build({
  entrypoints: [ENTRY],
  outdir: OUTDIR,
  minify: true,
  define: {
    "process.env.NODE_ENV": JSON.stringify("production"),
  },
  naming: {
    asset: "assets/[name]-[hash].[ext]",
    chunk: "assets/[name]-[hash].[ext]",
    entry: "[name].[ext]",
  },
  plugins: [tailwindPlugin],
});

if (!result.success) {
  for (const log of result.logs) {
    console.error(log);
  }
  throw new Error("client build failed; see logged diagnostics");
}

// Bun escribe los assets importados a `assets/<nombre>-<hash>.<ext>`
// pero emite su URL como `./<nombre>-<hash>.<ext>`, sin el prefijo de
// directorio. Se re-prefijan solo las URLs de assets importados a
// `./assets/…` (idempotente: `./assets/<f>` no contiene `./<f>`, y las
// referencias de chunk ya traen el prefijo y no se tocan).
const assetFiles = result.outputs
  .filter((output) => output.kind === "asset")
  .map((output) => basename(output.path));

for (const output of result.outputs) {
  if (!/\.(js|css|html)$/.test(output.path)) {
    continue;
  }
  let text = await output.text();
  let changed = false;
  for (const name of assetFiles) {
    const bare = `./${name}`;
    if (text.includes(bare)) {
      text = text.split(bare).join(`./assets/${name}`);
      changed = true;
    }
  }
  if (changed) {
    await Bun.write(output.path, text);
  }
}

console.log(`client build ok: ${result.outputs.length} outputs -> ${OUTDIR}`);
