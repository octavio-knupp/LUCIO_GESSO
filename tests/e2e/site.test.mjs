import test, { before, after } from "node:test";
import assert from "node:assert/strict";
import { chromium } from "playwright-core";
import fs from "node:fs/promises";
import { iniciarServidor } from "./_servidor.mjs";
import { montarMensagem } from "../../src/lib/triagem-whatsapp.ts";

const EXEC = process.env.CHROMIUM_PATH || undefined;
let navegador, srv;

before(async () => {
    navegador = await chromium.launch({ executablePath: EXEC, args: ["--no-sandbox"] });
    srv = await iniciarServidor();
});
after(async () => { await navegador?.close(); await srv?.fechar(); });

/* Abre uma página capturando: violações de CSP, erros, diálogos, requisições a terceiros e fetch/XHR */
async function abrir({ largura = 1280, altura = 800, caminho = "/index.html", rotas, reducedMotion = "reduce" } = {}) {
    const ctx = await navegador.newContext({ viewport: { width: largura, height: altura }, reducedMotion });
    await ctx.route("**/*", async (r) => {
        const u = r.request().url();
        if (u.startsWith(srv.url)) {
            if (rotas) { const f = await rotas(r, u); if (f) return; }
            return r.continue();
        }
        rel.externas.push(u);
        if (u.startsWith("https://wa.me/")) return r.fulfill({ contentType: "text/html", body: "ok" });
        return r.abort();
    });
    const pg = await ctx.newPage();
    const rel = { erros: [], externas: [], dialogos: [], dados: [] };
    pg.on("console", (m) => { if (m.type() === "error") rel.erros.push(m.text()); });
    pg.on("pageerror", (e) => rel.erros.push("pageerror: " + e.message));
    pg.on("dialog", (d) => { rel.dialogos.push(d.message()); d.dismiss(); });
    pg.on("request", (r) => { if (["fetch", "xhr"].includes(r.resourceType())) rel.dados.push(r.url()); });
    await pg.addInitScript(() => {
        window.__csp = [];
        document.addEventListener("securitypolicyviolation", (e) => window.__csp.push(`${e.violatedDirective} ${e.blockedURI}`));
    });
    await pg.goto(srv.url + caminho);
    return { pg, ctx, rel, csp: () => pg.evaluate(() => window.__csp) };
}

async function percorrerTriagem(pg, { local = "Água Verde, Curitiba", nome = "João da Silva", telefone = "(41) 97654-3219" } = {}) {
    await pg.click("#triagemBtn");
    await pg.click('.triagem-opcao:has-text("Drywall")');
    await pg.fill("#triagemRodape input", local); await pg.press("#triagemRodape input", "Enter");
    await pg.click('.triagem-opcao:has-text("É urgente")');
    await pg.fill("#triagemRodape input", nome); await pg.press("#triagemRodape input", "Enter");
    await pg.fill("#triagemRodape input", telefone); await pg.press("#triagemRodape input", "Enter");
    await pg.waitForSelector(".resumo");
}

test("página inicial: sem violações de CSP, sem erros, nenhum recurso de terceiros, ícones e imagens renderizados", async () => {
    const { pg, ctx, rel, csp } = await abrir();
    await pg.waitForLoadState("load");
    assert.deepEqual(await csp(), [], "violações de CSP (inclui <use> do sprite com connect-src 'none')");
    assert.deepEqual(rel.erros, []);
    assert.deepEqual(rel.externas, [], "requisições a terceiros no carregamento");
    assert.deepEqual(rel.dados, [], "nenhum fetch/XHR");
    const caixa = await pg.locator(".btn-principal .icone").first().boundingBox();
    assert.ok(caixa && caixa.width > 8 && caixa.height > 8, "ícone SVG local aparece");
    assert.ok((await pg.locator("img.hero-imagem").evaluate((i) => i.naturalWidth)) > 0);
    assert.ok((await pg.locator(".logo img").evaluate((i) => i.naturalWidth)) > 0);
    await ctx.close();
});

test("cabeçalhos: CSP restrita ao próprio site (sem terceiros, sem unsafe-*, sem conexões)", async () => {
    const r = await fetch(srv.url + "/index.html");
    const h = (n) => r.headers.get(n) || "";
    const csp = h("content-security-policy");
    for (const d of ["default-src 'self'", "script-src 'self'", "style-src 'self'", "connect-src 'none'", "frame-src 'none'",
        "frame-ancestors 'none'", "object-src 'none'", "base-uri 'self'", "form-action 'none'"]) assert.ok(csp.includes(d), d);
    assert.ok(!/unsafe-inline|unsafe-eval|\*|cloudflare|https?:\/\//.test(csp), "sem terceiros/curingas na CSP: " + csp);
    assert.equal(h("x-content-type-options"), "nosniff");
    assert.equal(h("x-frame-options"), "DENY");
    assert.equal(h("referrer-policy"), "strict-origin-when-cross-origin");
    assert.match(h("permissions-policy"), /camera=\(\)/);
    assert.match(h("strict-transport-security"), /max-age=31536000/);
    assert.equal(h("cross-origin-opener-policy"), "same-origin");
});

test("não existe mais API nem função: /api/triagem responde 404", async () => {
    for (const metodo of ["GET", "POST"]) {
        const r = await fetch(srv.url + "/api/triagem", { method: metodo, body: metodo === "POST" ? "{}" : undefined });
        assert.equal(r.status, 404, metodo);
    }
});

test("XSS (renderizador): mesmo com a validação DESLIGADA, HTML digitado vira texto e o link do WhatsApp continua seguro", async () => {
    /* Troca o módulo de validação por um que aceita QUALQUER coisa. Isso isola o teste no código
       que desenha o resumo e monta o link: se usasse innerHTML, o payload executaria. */
    const permissivo = `
      export const SERVICOS = ["Drywall"]; export const URGENCIAS = ["É urgente"];
      export const LIMITES = { nome:{max:500}, local:{max:500}, telefone:{max:500} };
      const ok = (v) => ({ ok: true, valor: v });
      export const validarNome = ok, validarLocal = ok, validarTelefone = ok;`;
    const payloads = [
        '<img src=x onerror="window.__xss=1">', '<svg onload="window.__xss=1">', '"><script>window.__xss=1</script>',
        "<a href=\"javascript:window.__xss=1\">clique</a>", "x&text=hack#frag?y=1", "&lt;i&gt; &amp; entidades"
    ];
    for (const p of payloads) {
        const { pg, ctx, rel } = await abrir({
            rotas: async (r, u) => /\/triagem-validacao\.[\w-]+\.js$/.test(u)
                ? (await r.fulfill({ contentType: "text/javascript", body: permissivo }), true) : false
        });
        await percorrerTriagem(pg, { local: p, nome: p, telefone: p });
        const resumo = pg.locator(".resumo");
        assert.ok((await resumo.innerText()).includes(p), "payload exibido literalmente como texto: " + p);
        assert.equal(await resumo.locator("img, svg, script, a, b, i").count(), 0, "nenhum elemento injetado: " + p);
        assert.equal(await pg.evaluate(() => window.__xss), undefined, "JS NÃO executou: " + p);
        assert.equal(await pg.locator(".triagem-msg.usuario img, .triagem-msg.usuario script, .triagem-msg.usuario a").count(), 0);

        const [requisicao] = await Promise.all([ctx.waitForEvent("request", { predicate: r => r.url().startsWith("https://wa.me/") }), pg.click(".triagem-btn-whatsapp")]);
        const u = new URL(requisicao.url());
        assert.equal(u.origin, "https://wa.me");
        assert.deepEqual([...u.searchParams.keys()], ["text"], "payload não criou parâmetros: " + p);
        assert.equal(u.hash, "");
        assert.ok(u.searchParams.get("text").includes(p), "texto codificado preserva o payload como texto");
        assert.deepEqual(rel.dialogos, []);
        await ctx.close();
    }
});

test("XSS (validação real): payload é recusado com mensagem em texto e nada é injetado", async () => {
    const { pg, ctx, rel } = await abrir();
    await pg.click("#triagemBtn");
    await pg.click('.triagem-opcao:has-text("Drywall")');
    await pg.fill("#triagemRodape input", '<img src=x onerror="window.__xss=1">');
    await pg.press("#triagemRodape input", "Enter");
    const erro = pg.locator(".triagem-erro-campo");
    await erro.waitFor();
    assert.match(await erro.innerText(), /Use apenas letras/);
    assert.equal(await pg.locator("#triagemPainel img").count(), 0);
    assert.equal(await pg.evaluate(() => window.__xss), undefined);
    assert.equal(await pg.locator("#triagemRodape input").getAttribute("aria-invalid"), "true");
    assert.deepEqual(rel.dialogos, []);
    await ctx.close();
});

test("validação na interface: telefone inválido, nome com link e campo longo são barrados; o fluxo só avança com dados válidos", async () => {
    const { pg, ctx } = await abrir();
    await pg.click("#triagemBtn");
    await pg.click('.triagem-opcao:has-text("Drywall")');
    const entrada = pg.locator("#triagemRodape input");
    assert.equal(await entrada.getAttribute("maxlength"), "100");
    await entrada.fill("A"); await entrada.press("Enter");
    assert.match(await pg.locator(".triagem-erro-campo").innerText(), /mínimo/);
    await entrada.fill("Água Verde"); await entrada.press("Enter");
    await pg.click('.triagem-opcao:has-text("É urgente")');
    await pg.fill("#triagemRodape input", "ver www.golpe.com"); await pg.press("#triagemRodape input", "Enter");
    assert.match(await pg.locator(".triagem-erro-campo").innerText(), /links/);
    await pg.fill("#triagemRodape input", "Maria"); await pg.press("#triagemRodape input", "Enter");
    await pg.fill("#triagemRodape input", "123"); await pg.press("#triagemRodape input", "Enter");
    assert.match(await pg.locator(".triagem-erro-campo").innerText(), /telefone com DDD/);
    assert.equal(await pg.locator(".resumo").count(), 0, "não avançou com telefone inválido");
    await pg.fill("#triagemRodape input", "41976543219"); await pg.press("#triagemRodape input", "Enter");
    await pg.waitForSelector(".resumo");
    assert.ok((await pg.locator(".resumo").innerText()).includes("(41) 97654-3219"), "telefone normalizado");
    await ctx.close();
});

test("fluxo completo: resumo → WhatsApp abre wa.me com a mensagem pré-preenchida; nenhuma requisição de dados é feita", async () => {
    const antes = srv.requisicoes.length;
    const { pg, ctx, rel, csp } = await abrir();
    await percorrerTriagem(pg);
    const resumo = await pg.locator(".resumo").innerText();
    for (const t of ["Drywall", "Água Verde, Curitiba", "É urgente", "João da Silva", "(41) 97654-3219"]) assert.ok(resumo.includes(t), t);

    assert.equal(await pg.locator("#triagemRodape button").count(), 1, "só existe o botão do WhatsApp");
    assert.equal(await pg.locator(".triagem-btn-email").count(), 0);
    assert.doesNotMatch(await pg.locator("#triagemPainel").innerText(), /e-?mail/i);

    const [requisicao] = await Promise.all([ctx.waitForEvent("request", { predicate: r => r.url().startsWith("https://wa.me/") }), pg.click(".triagem-btn-whatsapp")]);
    const u = new URL(requisicao.url());
    assert.equal(u.origin, "https://wa.me");
    assert.equal(u.pathname, "/5541984501527");
    assert.equal(u.searchParams.get("text"), montarMensagem({
        servico: "Drywall", local: "Água Verde, Curitiba", urgencia: "É urgente", nome: "João da Silva", telefone: "(41) 97654-3219"
    }));
    assert.deepEqual(rel.dados, [], "nenhum fetch/XHR durante toda a triagem");
    assert.deepEqual(rel.externas.filter((x) => !x.startsWith("https://wa.me/")), []);
    assert.deepEqual(await csp(), []);
    assert.ok(!srv.requisicoes.slice(antes).some((r) => !r.startsWith("GET ") || r.includes("/api/")), "durante o fluxo o servidor só recebeu GET de arquivos estáticos");
    await ctx.close();
});

test("'Encerrar' limpa a conversa e os dados; reabrir recomeça do zero", async () => {
    const { pg, ctx } = await abrir();
    await percorrerTriagem(pg);
    await pg.click("#triagemEncerrar");
    assert.equal(await pg.locator("#triagemCorpo").innerText(), "");
    await pg.click("#triagemBtn");
    await pg.waitForSelector('.triagem-opcao:has-text("Drywall")');
    assert.equal(await pg.locator(".resumo").count(), 0);
    assert.ok(!(await pg.locator("#triagemCorpo").innerText()).includes("João"));
    await ctx.close();
});

test("acessibilidade: aria-expanded, Esc fecha e devolve o foco, foco entra no painel", async () => {
    const { pg, ctx } = await abrir();
    const btn = pg.locator("#triagemBtn");
    assert.equal(await btn.getAttribute("aria-expanded"), "false");
    await btn.click();
    assert.equal(await btn.getAttribute("aria-expanded"), "true");
    await pg.waitForFunction(() => document.getElementById("triagemPainel").contains(document.activeElement));
    await pg.keyboard.press("Escape");
    assert.equal(await btn.getAttribute("aria-expanded"), "false");
    assert.equal(await pg.evaluate(() => document.activeElement.id), "triagemBtn");
    await ctx.close();
});

test("menu mobile abre/fecha com aria-expanded; sem rolagem horizontal em 390px (com o painel aberto também)", async () => {
    const { pg, ctx } = await abrir({ largura: 390, altura: 844 });
    const t = pg.locator("#menuToggle");
    await t.click();
    assert.equal(await t.getAttribute("aria-expanded"), "true");
    await pg.keyboard.press("Escape");
    assert.equal(await t.getAttribute("aria-expanded"), "false");
    await pg.click("#triagemBtn");
    assert.ok(await pg.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1), "sem overflow horizontal");
    await ctx.close();
});

test("menu mobile rola direto para a seção escolhida a partir do meio da página", async () => {
    const { pg, ctx } = await abrir({ largura: 390, altura: 844, reducedMotion: "no-preference" });
    try {
        await pg.locator("#sobre").evaluate(el => el.scrollIntoView({ behavior: "instant" }));
        const toggle = pg.locator("#menuToggle");
        await toggle.click();
        const link = pg.locator('#menuPrincipal a[href="#portfolio"]');
        const janela = await link.evaluate(el => {
            const destino = document.getElementById("portfolio");
            const margem = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop);
            const final = Math.min(scrollY + destino.getBoundingClientRect().top - margem,
                document.documentElement.scrollHeight - innerHeight);
            const inicio = scrollY;
            const posicoes = [];
            const gravar = () => posicoes.push(scrollY);
            window.addEventListener("scroll", gravar);
            el.click();
            return new Promise(resolve => {
                function conferir() {
                    if (Math.abs(scrollY - final) > 2) {
                        requestAnimationFrame(conferir);
                        return;
                    }
                    window.removeEventListener("scroll", gravar);
                    resolve({ inicio, final, posicoes, foco: document.activeElement.id });
                }
                requestAnimationFrame(conferir);
            });
        });
        assert.ok(janela.final > janela.inicio);
        assert.ok(janela.posicoes.length > 0);
        assert.ok(janela.posicoes.every(posicao => posicao >= janela.inicio - 2));
        assert.equal(janela.foco, "portfolio");
        assert.equal(new URL(pg.url()).hash, "#portfolio");
        assert.equal(await toggle.getAttribute("aria-expanded"), "false");
    } finally {
        await ctx.close();
    }
});

test("carrossel: avança pelas setas; imagens WebP carregadas", async () => {
    const { pg, ctx } = await abrir();
    await pg.locator("#portfolio").scrollIntoViewIfNeeded();
    const p0 = await pg.locator(".carrossel-track").evaluate((e) => e.style.transform);
    await pg.locator(".carrossel-indicador").first().click();
    await pg.click(".carrossel-next");
    await pg.waitForFunction((a) => document.querySelector(".carrossel-track").style.transform !== a, p0);
    assert.equal(await pg.locator(".carrossel-indicador.ativo").getAttribute("aria-label"), "Ir para imagem 2");
    await pg.click(".carrossel-prev");
    assert.equal(await pg.locator(".carrossel-indicador.ativo").getAttribute("aria-label"), "Ir para imagem 1");
    assert.equal(await pg.locator(".carrossel").getAttribute("aria-roledescription"), "carrossel");
    assert.ok(await pg.locator(".carrossel-slide img").evaluateAll((l) => l.every((i) => i.naturalWidth > 0)));
    await ctx.close();
});

test("carrossel mantém a foto nítida e os vizinhos visíveis nas duas emendas do loop", async () => {
    const { pg, ctx } = await abrir({ reducedMotion: "no-preference" });
    try {
        const track = pg.locator(".carrossel-track");
        for (const seta of [".carrossel-prev", ".carrossel-next"]) {
            const button = pg.locator(seta);
            await button.focus();
            const [frames] = await Promise.all([
                track.evaluate(el => new Promise(resolve => {
                    const quadro = () => {
                        const viewport = el.parentElement.getBoundingClientRect();
                        const centro = viewport.left + viewport.width / 2;
                        const slides = [...el.children].map(slide => {
                            const rect = slide.getBoundingClientRect();
                            return {
                                imagem: slide.querySelector("img").src,
                                opacidade: Number(getComputedStyle(slide).opacity),
                                distancia: Math.abs(rect.left + rect.width / 2 - centro),
                                clone: slide.classList.contains("carrossel-clone"),
                                visivel: rect.right > viewport.left && rect.left < viewport.right
                            };
                        }).filter(slide => slide.visivel);
                        return {
                            centro: slides.find(slide => slide.distancia < 2),
                            imagens: slides.map(slide => slide.imagem)
                        };
                    };
                    function fim(event) {
                        if (event.target !== el || event.propertyName !== "transform") return;
                        el.removeEventListener("transitionend", fim, true);
                        const antes = quadro();
                        requestAnimationFrame(() => resolve({ antes, depois: quadro() }));
                    }
                    el.addEventListener("transitionend", fim, true);
                })),
                button.press("Enter")
            ]);
            assert.equal(frames.antes.centro.clone, true);
            assert.equal(frames.depois.centro.clone, false);
            assert.ok(frames.antes.centro.opacidade > 0.99 && frames.depois.centro.opacidade > 0.99);
            assert.equal(frames.antes.imagens.length, 3);
            assert.deepEqual(frames.depois.imagens, frames.antes.imagens);
        }
    } finally {
        await ctx.close();
    }
});

test("com JavaScript desativado, a página inicial mantém o título e o orçamento direto visíveis", async () => {
    const ctx = await navegador.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
    try {
        const pg = await ctx.newPage();
        await pg.goto(srv.url);
        assert.equal(await pg.locator(".hero-texto").evaluate(el => getComputedStyle(el).opacity), "1");
        assert.ok(await pg.locator("#inicio h1").isVisible());
        assert.match(await pg.locator("#inicio a.btn-principal").getAttribute("href"), /^https:\/\/wa\.me\//);
        assert.ok(await pg.locator("#inicio a.btn-principal").isVisible());
        assert.ok(await pg.locator("#triagemBtn").isHidden());
    } finally {
        await ctx.close();
    }
});

test("links: externos em nova aba com noopener/noreferrer; WhatsApp sempre com o número do atendimento; sem esquemas perigosos", async () => {
    const { pg, ctx } = await abrir();
    const links = await pg.locator("a").evaluateAll((l) => l.map((a) => ({ href: a.getAttribute("href"), t: a.target, rel: a.rel })));
    for (const a of links) {
        assert.ok(!/^\s*(javascript|data|vbscript):/i.test(a.href), a.href);
        if (a.t === "_blank") { assert.match(a.rel, /noopener/); assert.match(a.rel, /noreferrer/); }
        if (/wa\.me/.test(a.href)) assert.match(a.href, /^https:\/\/wa\.me\/5541984501527(\?|$)/, a.href);
    }
    assert.ok(links.some((a) => /wa\.me/.test(a.href)), "há links de WhatsApp");
    await ctx.close();
});

test("página de privacidade abre sem violações e descreve o fluxo real (WhatsApp, sem e-mail/terceiros de envio)", async () => {
    const { pg, ctx, rel, csp } = await abrir({ caminho: "/privacidade.html" });
    assert.match(await pg.locator("h1").innerText(), /Privacidade/);
    const texto = await pg.locator("article").innerText();
    assert.match(texto, /WhatsApp/);
    assert.doesNotMatch(texto, /EmailJS|Turnstile|Cloudflare|Google \(Gmail\)|e-mail da Lucio|verificação anti-robô/i);
    assert.deepEqual(await csp(), []); assert.deepEqual(rel.erros, []);
    await ctx.close();
});

test("sem resíduos: nada de e-mail/EmailJS/CAPTCHA/função/segredos em código, config, scripts e documentação operacional", async () => {
    const { glob } = await import("node:fs/promises");
    const obsoletos = [/emailjs/i, /turnstile/i, /challenges\.cloudflare/i, /\/api\/triagem/, /netlify\/(functions|lib)/, /@netlify\/blobs|Netlify Blobs/i,
        /captcha/i, /honeypot|empresa_site/i, /accessToken/i, /EMAILJS_|TURNSTILE_|RATE_LIMIT_SALT|QUOTA_/, /fN_DT1|service_ux5py0f|template_zsgwjb6/,
        /triagem-btn-email/, /campo-extra/];
    const padroes = ["public/**/*.svg", "src/**/*.{astro,ts,css}", "scripts/**/*", "netlify.toml", "package.json", "eslint.config.js", "README.md",
        "docs/SEGURANCA.md", ".gitignore", "tests/e2e/_servidor.mjs", "tests/unit/*.mjs"];
    const verificados = [];
    for (const padrao of padroes) {
        for await (const f of glob(padrao, { cwd: process.cwd() })) {
            if (f.endsWith("site.test.mjs")) continue;          // este arquivo contém os padrões acima
            verificados.push(f);
            const txt = await fs.readFile(f, "utf8");
            for (const re of obsoletos) assert.ok(!re.test(txt), `${f} contém resíduo ${re}`);
        }
    }
    assert.ok(verificados.length > 15, "varredura cobriu os arquivos: " + verificados.length);
    for (const pasta of ["netlify", "tests/unit/handler.test.mjs", ".env.example"]) {
        await assert.rejects(fs.access(pasta), `${pasta} não deve existir`);
    }
});
