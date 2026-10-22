import test from "node:test";
import assert from "node:assert/strict";
import {
    validarNome, validarLocal, validarTelefone, validarServico, validarUrgencia, validarTriagem, normalizarTexto
} from "../../public/JS/triagem-validacao.mjs";

test("nomes brasileiros legítimos são aceitos", () => {
    for (const n of ["João da Silva", "Maria Conceição", "D'Ávila Júnior", "Ana-Maria", "Zoë Müller", "José Jr.", "Condomínio Sol (bloco 2)", "Ítalo", "Wándrea Oliveira Ôlga"]) {
        assert.equal(validarNome(n).ok, true, n);
    }
});

test("nomes: espaços/quebras são normalizados e invisíveis removidos", () => {
    assert.equal(validarNome("  João   da\nSilva\t").valor, "João da Silva");
    assert.equal(validarNome("Jo\u200Bão").valor, "João");               // zero-width
    assert.equal(validarNome("Ana\u202Etluser").valor, "Anatluser");     // marcador RTL removido
    assert.equal(normalizarTexto("e\u0301").length, 1);                  // NFC
});

test("nomes: payloads de XSS/HTML/código são rejeitados", () => {
    for (const p of [
        "<script>alert(1)</script>", '<img src=x onerror=alert(1)>', "<svg onload=alert(1)>",
        '"><script>alert(1)</script>', "javascript:alert(1)", "{{constructor.constructor('x')()}}",
        "${alert(1)}", "`touch /tmp/x`", "a;rm -rf", "João<b>", "x=y|z"
    ]) {
        assert.equal(validarNome(p).ok, false, p);
    }
});

test("nomes/local: links e e-mails são rejeitados (spam)", () => {
    for (const p of ["visite www.golpe.com", "https://x.co", "http://evil", "ganhe.com agora", "contato@x.com", "promo.shop"]) {
        assert.equal(validarNome(p).ok, false, "nome: " + p);
        assert.equal(validarLocal(p).ok, false, "local: " + p);
    }
});

test("nomes/local: limites de tamanho e conteúdo", () => {
    assert.equal(validarNome("A").ok, false);
    assert.equal(validarNome("12").ok, false);               // sem letras suficientes
    assert.equal(validarNome("A".repeat(81)).ok, false);
    assert.equal(validarNome("A".repeat(80)).ok, true);
    assert.equal(validarNome("A".repeat(100000)).ok, false); // teto bruto
    assert.equal(validarLocal("Rua X, 123").ok, true);
    assert.equal(validarLocal("B".repeat(101)).ok, false);
    assert.equal(validarLocal("Água Verde, Curitiba").ok, true);
    assert.equal(validarLocal("São José dos Pinhais - PR").ok, true);
    assert.equal(validarLocal("Av. Sete de Setembro nº 100").ok, true);
});

test("tipos inesperados são rejeitados em todos os campos", () => {
    for (const v of [undefined, null, 123, true, [], {}, ["a"], { toString() { return "João"; } }]) {
        assert.equal(validarNome(v).ok, false);
        assert.equal(validarLocal(v).ok, false);
        assert.equal(validarTelefone(v).ok, false);
        assert.equal(validarServico(v).ok, false);
        assert.equal(validarUrgencia(v).ok, false);
    }
});

test("telefone: formatos aceitos são normalizados", () => {
    const casos = {
        "(41) 98450-1527": "(41) 98450-1527",
        "41984501527": "(41) 98450-1527",
        "+55 41 98450-1527": "(41) 98450-1527",
        "55 (41) 98450-1527": "(41) 98450-1527",
        "41 98450 1527": "(41) 98450-1527",
        "(41) 3333-4444": "(41) 3333-4444",
        "4133334444": "(41) 3333-4444"
    };
    for (const [entrada, saida] of Object.entries(casos)) {
        const r = validarTelefone(entrada);
        assert.equal(r.ok, true, entrada);
        assert.equal(r.valor, saida);
    }
});

test("telefone: entradas inválidas são rejeitadas", () => {
    for (const t of ["", "123", "(41) 99999-9999", "(01) 98765-4321", "(41) 88765-4321", "abc", "javascript:1",
        "(41) 98765-4321 ligue", "+1 415 555 2671", "4198765432100", "(41) 1111-1111", "<b>41987654321</b>", "9".repeat(60)]) {
        assert.equal(validarTelefone(t).ok, false, t);
    }
});

test("serviço e urgência: só valores da lista", () => {
    assert.equal(validarServico("Drywall").ok, true);
    assert.equal(validarServico("drywall").ok, false);
    assert.equal(validarServico("Hackear").ok, false);
    assert.equal(validarUrgencia("É urgente").ok, true);
    assert.equal(validarUrgencia("urgente").ok, false);
});

test("validarTriagem: conjunto completo, ausentes e protótipo", () => {
    const ok = validarTriagem({ servico: "Drywall", local: "Água Verde", urgencia: "É urgente", nome: "Ana", telefone: "41987654321" });
    assert.equal(ok.ok, true);
    assert.equal(ok.dados.telefone, "(41) 98765-4321");
    assert.deepEqual(Object.keys(ok.dados).sort(), ["local", "nome", "servico", "telefone", "urgencia"]);

    const faltando = validarTriagem({ servico: "Drywall" });
    assert.equal(faltando.ok, false);

    for (const c of [null, undefined, "x", 1, []]) assert.equal(validarTriagem(c).ok, false);

    // valor herdado do protótipo não conta como "campo presente"
    const herdado = Object.create({ servico: "Drywall", local: "X Y", urgencia: "É urgente", nome: "Ana", telefone: "41987654321" });
    assert.equal(validarTriagem(herdado).ok, false);
});
