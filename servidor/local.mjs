// Servidor HTTP local del Constructor de expedientes.
//
// Corre el sistema completo en tu propia máquina, como cuando abres
// una herramienta en 127.0.0.1: el servidor de acciones (index.mjs),
// tus datos en UN archivo SQLite (constructor.db) y tus adjuntos en
// una carpeta (adjuntos/). Sin cuentas, sin autenticación y sin
// instalar nada más que Node: SQLite y el servidor HTTP vienen
// dentro de Node.
//
// Uso (desde esta carpeta):
//   node local.mjs
// y abre http://127.0.0.1:8787 en tu navegador. Si además compilaste
// el cliente (carpeta ../app/client/dist), este mismo servidor lo
// sirve en la raíz: un solo proceso para todo.
//
// Variables: PORT (8787), SQLITE_PATH (./constructor.db),
// ADJUNTOS_DIR (./adjuntos).

import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";

const PORT = Number(process.env.PORT ?? 8787);

// El modo local se fija ANTES de cargar el servidor de acciones,
// porque este lee su configuración al arrancar.
process.env.BASE_DE_DATOS ??= "sqlite";
process.env.LOCAL_BASE_URL ??= `http://127.0.0.1:${PORT}`;

const { handler } = await import("./index.mjs");

const ADJUNTOS_DIR = path.resolve(process.env.ADJUNTOS_DIR ?? "./adjuntos");
const CLIENT_DIST = path.resolve(
  process.env.CLIENT_DIST ?? "../app/client/dist",
);

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
};

async function serveFile(res, file) {
  try {
    const data = await readFile(file);
    res.writeHead(200, {
      "content-type":
        MIME[path.extname(file).toLowerCase()] ?? "application/octet-stream",
    });
    res.end(data);
    return true;
  } catch {
    return false;
  }
}

// La API es SOLO para el sitio que este servidor sirve: se atiende
// en una ruta dedicada (/api), por POST con cuerpo JSON, y se valida
// que la petición venga del propio origen local (Host y, si viene,
// Origin). Sin CORS abierto: una página de otro origen abierta en el
// mismo navegador no puede tocar el expediente.
function esOrigenLocal(req) {
  const host = req.headers.host ?? "";
  if (host !== `127.0.0.1:${PORT}` && host !== `localhost:${PORT}`) {
    return false;
  }
  const origin = req.headers.origin;
  if (
    origin &&
    origin !== `http://127.0.0.1:${PORT}` &&
    origin !== `http://localhost:${PORT}`
  ) {
    return false;
  }
  return true;
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url ?? "/", `http://127.0.0.1:${PORT}`);
  try {
    // Adjuntos guardados en disco (los sirve este mismo servidor).
    if (req.method === "GET" && url.pathname.startsWith("/adjuntos/")) {
      const key = decodeURIComponent(url.pathname.slice("/adjuntos/".length));
      const file = path.resolve(ADJUNTOS_DIR, ...key.split("/"));
      if (!file.startsWith(ADJUNTOS_DIR + path.sep)) {
        res.writeHead(400);
        res.end();
        return;
      }
      let mime = "application/octet-stream";
      try {
        mime = (await readFile(`${file}.mime`, "utf8")).trim();
      } catch {}
      try {
        const data = await readFile(file);
        res.writeHead(200, {
          "content-type": mime,
          "x-content-type-options": "nosniff",
        });
        res.end(data);
      } catch {
        res.writeHead(404);
        res.end();
      }
      return;
    }

    // Cliente compilado, como sitio estático (si existe).
    if (req.method === "GET" && !url.pathname.startsWith("/api")) {
      const rel = url.pathname === "/" ? "index.html" : url.pathname.slice(1);
      const file = path.resolve(CLIENT_DIST, rel);
      if (file.startsWith(CLIENT_DIST + path.sep)) {
        if (await serveFile(res, file)) return;
        // Ruta de la SPA: cualquier otra ruta devuelve el index.
        if (!path.extname(rel) && (await serveFile(res, path.join(CLIENT_DIST, "index.html")))) return;
      }
    }

    // El endpoint de acciones vive SOLO en /api: POST JSON del
    // propio origen. Cualquier otra cosa se rechaza.
    if (url.pathname !== "/api") {
      res.writeHead(404, { "content-type": "application/json; charset=utf-8" });
      res.end(JSON.stringify({ error: "Ruta no encontrada." }));
      return;
    }
    if (
      req.method !== "POST" ||
      !(req.headers["content-type"] ?? "").includes("application/json") ||
      !esOrigenLocal(req)
    ) {
      res.writeHead(403, { "content-type": "application/json; charset=utf-8" });
      res.end(
        JSON.stringify({
          error: "La API local solo acepta peticiones del propio sitio.",
        }),
      );
      return;
    }
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    const body = Buffer.concat(chunks).toString("utf8");
    const out = await handler({
      body,
      isBase64Encoded: false,
      requestContext: {},
    });
    res.writeHead(out.statusCode, { ...(out.headers ?? {}) });
    res.end(out.body);
  } catch (err) {
    res.writeHead(500, { "content-type": "application/json; charset=utf-8" });
    res.end(JSON.stringify({ error: String(err?.message ?? err) }));
  }
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(
    `Constructor de expedientes escuchando en http://127.0.0.1:${PORT} (datos: ${process.env.SQLITE_PATH ?? "./constructor.db"})`,
  );
});
