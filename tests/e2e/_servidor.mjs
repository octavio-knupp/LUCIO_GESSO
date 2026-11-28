/* Serve o build com os cabecalhos globais da Vercel. */
import http from "node:http";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const DIST = path.join(RAIZ, "dist");
const TIPOS = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8",
    ".mjs": "text/javascript; charset=utf-8", ".svg": "image/svg+xml", ".webp": "image/webp", ".png": "image/png" };

async function lerCabecalhos() {
    const { headers } = JSON.parse(await fs.readFile(path.join(RAIZ, "vercel.json"), "utf8"));
    const globais = headers.find(({ source }) => source === "/(.*)").headers;
    return Object.fromEntries(globais.map(({ key, value }) => [key, value]));
}

export async function iniciarServidor() {
    const cabecalhos = await lerCabecalhos();
    const requisicoes = [];

    const servidor = http.createServer(async (req, res) => {
        const url = new URL(req.url, "http://localhost");
        requisicoes.push(`${req.method} ${url.pathname}`);
        try {
            let rel = decodeURIComponent(url.pathname);
            if (rel.endsWith("/")) rel += "index.html";
            const arquivo = path.join(DIST, path.normalize(rel));
            if (!arquivo.startsWith(DIST + path.sep) || req.method !== "GET") { res.writeHead(404); return res.end(); }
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
