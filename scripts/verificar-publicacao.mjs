#!/usr/bin/env node
/* ==========================================================
   Verificação pós-publicação (somente leitura: só faz requisições GET)

   Uso:  npm run verify:prod -- https://seu-site.netlify.app

   O que confere, na resposta REAL do site publicado:
   1. cabeçalhos de segurança (CSP restrita ao próprio site, nosniff, etc.);
   2. que o HTML não carrega nada de terceiros;
   3. que arquivos internos (código, config, testes) não são servidos;
   4. que não existe API/função publicada;
   5. que CSS, JS, ícones e imagens principais carregam;
   6. que todos os links de WhatsApp usam o número de atendimento.
========================================================== */

import { pathToFileURL } from "node:url";

const WHATSAPP_NUMERO = "5541984501527";

const EXIGIDOS = [
    ["content-security-policy", /default-src 'self'/, "CSP: padrão só o próprio site"],
    ["content-security-policy", /script-src 'self'(;|$)/, "CSP: scripts só do próprio site"],
    ["content-security-policy", /connect-src 'none'/, "CSP: nenhuma conexão de dados (fetch/XHR)"],
    ["content-security-policy", /frame-ancestors 'none'/, "CSP: ninguém pode embutir o site"],
    ["content-security-policy", /^(?!.*(unsafe-inline|unsafe-eval))/, "CSP sem unsafe-inline/unsafe-eval"],
    ["content-security-policy", /^(?!.*https?:\/\/)/, "CSP sem domínios de terceiros"],
    ["x-content-type-options", /nosniff/i, "X-Content-Type-Options: nosniff"],
    ["x-frame-options", /deny|sameorigin/i, "X-Frame-Options"],
    ["referrer-policy", /./, "Referrer-Policy"],
    ["permissions-policy", /./, "Permissions-Policy"],
    ["strict-transport-security", /max-age=\d{6,}/, "HSTS"]
];

const ARQUIVOS_INTERNOS = ["/package.json", "/netlify.toml", "/.env", "/tests/unit/validacao.test.mjs", "/scripts/verificar-publicacao.mjs", "/docs/SEGURANCA.md", "/eslint.config.js"];

export async function verificar(base) {

    const origem = new URL(base).origin;
    const resultados = [];
    const marcar = (ok, texto) => resultados.push({ ok, texto });

    /* 1. Cabeçalhos */
    const home = await fetch(origem + "/", { redirect: "follow" });
    marcar(home.ok, `Página inicial responde (HTTP ${home.status})`);
    for (const [nome, regex, rotulo] of EXIGIDOS) {
        marcar(regex.test(home.headers.get(nome) || ""), rotulo);
    }

    /* 2. HTML sem terceiros */
    const html = await home.text();
    const recursos = [...html.matchAll(/(?:src|href)="(https?:\/\/[^"]+)"/g)].map((m) => m[1]);
    const externos = recursos.filter((u) => !/^https:\/\/(wa\.me|www\.instagram\.com)\//.test(u));
    marcar(externos.length === 0, `HTML não carrega recursos de terceiros${externos.length ? ": " + externos.join(", ") : ""}`);
    marcar(!/<script(?![^>]*\bsrc=)[^>]*>/i.test(html), "Sem <script> inline");

    /* 3. Links de WhatsApp */
    const whats = [...html.matchAll(/href="(https:\/\/wa\.me\/[^"]*)"/g)].map((m) => m[1]);
    marcar(whats.length > 0 && whats.every((u) => u.startsWith(`https://wa.me/${WHATSAPP_NUMERO}`)), `Todos os ${whats.length} links de WhatsApp usam o número de atendimento`);

    /* 4. Arquivos internos não são servidos */
    for (const caminho of ARQUIVOS_INTERNOS) {
        const r = await fetch(origem + caminho, { redirect: "manual" });
        const texto = r.status === 200 ? (await r.text()).slice(0, 200) : "";
        const vazou = r.status === 200 && !/<!DOCTYPE html>/i.test(texto) && texto.length > 0;
        marcar(!vazou, `Não serve ${caminho} (HTTP ${r.status})`);
    }

    /* 5. Não existe API/função */
    const api = await fetch(origem + "/api/", { redirect: "manual" });
    marcar(api.status === 404, `Não há API publicada (/api/ → HTTP ${api.status})`);

    /* 6. Recursos principais carregam */
    for (const caminho of ["/CSS/lucio_gesso.css", "/JS/lucio_gesso.js", "/JS/triagem-validacao.mjs", "/JS/triagem-whatsapp.mjs", "/assets/icons.svg", "/assets/IMG/logo.webp", "/assets/IMG/8.webp", "/privacidade.html"]) {
        const r = await fetch(origem + caminho);
        marcar(r.ok, `Carrega ${caminho} (HTTP ${r.status})`);
    }

    /* Módulos .mjs só funcionam se o servidor os entregar com tipo MIME de JavaScript */
    for (const caminho of ["/JS/lucio_gesso.js", "/JS/triagem-validacao.mjs", "/JS/triagem-whatsapp.mjs"]) {
        const r = await fetch(origem + caminho);
        marcar(/javascript/i.test(r.headers.get("content-type") || ""), `${caminho} servido como JavaScript (${r.headers.get("content-type")})`);
    }

    return resultados;
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {

    const alvo = process.argv[2];

    if (!alvo) {
        console.error("Uso: npm run verify:prod -- https://seu-site.netlify.app");
        process.exit(2);
    }

    const resultados = await verificar(alvo);
    let falhas = 0;

    for (const r of resultados) {
        if (!r.ok) falhas++;
        console.log(`${r.ok ? "✔" : "✘"} ${r.texto}`);
    }

    console.log(falhas === 0 ? "\nTudo certo nas verificações automáticas." : `\n${falhas} verificação(ões) falharam.`);
    process.exit(falhas === 0 ? 0 : 1);
}
