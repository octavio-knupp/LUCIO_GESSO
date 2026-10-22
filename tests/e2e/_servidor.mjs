/* Servidor local de teste: serve public/ com OS MESMOS cabeçalhos do netlify.toml.
   Não há API: qualquer rota inexistente (inclusive /api/*) responde 404, como no Netlify. */
import http from "node:http";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const PUBLIC = path.join(RAIZ, "public");
const TIPOS = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8",
    ".mjs": "text/javascript; charset=utf-8", ".svg": "image/svg+xml", ".webp": "image/webp", ".png": "image/png" };

/* Lê os cabeçalhos globais ("/*") do netlify.toml, sem dependência de parser TOML */
async function cabecalhosDoToml() {
    const toml = await fs.readFile(path.join(RAIZ, "netlify.toml"), "utf8");
    const bloco = toml.split("[[headers]]").find((b) => /for\s*=\s*"\/\*"/.test(b));
    const h = {};
    for (const m of bloco.matchAll(/^\s*([A-Za-z-]+)\s*=\s*"(.*)"\s*$/gm)) if (m[1] !== "for") h[m[1]] = m[2];
    return h;
}

export async function iniciarServidor() {
    const cabecalhos = await cabecalhosDoToml();
    const requisicoes = [];

    const servidor = http.createServer(async (req, res) => {
        const url = new URL(req.url, "http://localhost");
        requisicoes.push(`${req.method} ${url.pathname}`);
        try {
            let rel = decodeURIComponent(url.pathname);
            if (rel.endsWith("/")) rel += "index.html";
            const arquivo = path.join(PUBLIC, path.normalize(rel));
            if (!arquivo.startsWith(PUBLIC) || req.method !== "GET") { res.writeHead(404); return res.end(); }
            const dados = await fs.readFile(arquivo);
            res.writeHead(200, { ...cabecalhos, "Content-Type": TIPOS[path.extname(arquivo)] || "application/octet-stream" });
            res.end(dados);
        } catch {
            res.writeHead(404, cabecalhos); res.end();
        }
    });

    await new Promise((r) => servidor.listen(0, "127.0.0.1", r));
    const { port } = servidor.address();
    return { url: `http://127.0.0.1:${port}`, requisicoes, cabecalhos, fechar: () => new Promise((r) => servidor.close(r)) };
}
