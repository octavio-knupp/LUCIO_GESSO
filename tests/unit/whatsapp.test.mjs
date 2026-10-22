import test from "node:test";
import assert from "node:assert/strict";
import { montarMensagem, montarUrlWhatsapp, WHATSAPP_NUMERO } from "../../public/JS/triagem-whatsapp.mjs";
import { validarTriagem } from "../../public/JS/triagem-validacao.mjs";

const DADOS = { servico: "Drywall", local: "Água Verde, Curitiba", urgencia: "É urgente", nome: "João da Silva", telefone: "(41) 97654-3219" };

test("mensagem mantém exatamente o texto pré-preenchido original", () => {
    assert.equal(
        montarMensagem(DADOS),
        "Olá! Vim pelo site e fiz uma pré-triagem:\n\n*Serviço:* Drywall\n*Local:* Água Verde, Curitiba\n*Urgência:* É urgente\n*Nome:* João da Silva\n*Telefone:* (41) 97654-3219"
    );
});

test("URL: destino fixo https://wa.me/<número>; texto volta idêntico ao decodificar", () => {
    const u = new URL(montarUrlWhatsapp(DADOS));
    assert.equal(u.origin, "https://wa.me");
    assert.equal(u.pathname, `/${WHATSAPP_NUMERO}`);
    assert.deepEqual([...u.searchParams.keys()], ["text"], "nenhum parâmetro extra");
    assert.equal(u.searchParams.get("text"), montarMensagem(DADOS));
});

test("caracteres especiais aceitos pela validação não alteram host, caminho nem criam parâmetros", () => {
    const locais = ["Rua X & Y #12 (bloco 2)", "Av. 7 de Setembro, nº 100 - sala 5/6", "Rua A?b=c", "Rua 100%", "Rua A+B: loja 3"];
    for (const local of locais) {
        const v = validarTriagem({ ...DADOS, local, telefone: "41976543219" });
        if (!v.ok) continue;   // o que a validação recusa nem chega aqui
        const u = new URL(montarUrlWhatsapp(v.dados));
        assert.equal(u.origin, "https://wa.me");
        assert.equal(u.pathname, `/${WHATSAPP_NUMERO}`);
        assert.deepEqual([...u.searchParams.keys()], ["text"], local);
        assert.equal(u.searchParams.get("text"), montarMensagem(v.dados), local);
        assert.equal(u.hash, "");
    }
});

test("tentativas de injeção em URL/HTML são recusadas pela validação antes de virar mensagem", () => {
    for (const nome of ["x&text=hack", "a#b", "javascript:alert(1)", "<img src=x onerror=1>", "https://golpe.example"]) {
        assert.equal(validarTriagem({ ...DADOS, nome }).ok, false, nome);
    }
});

test("número de WhatsApp inválido lança erro (não monta URL)", () => {
    for (const n of ["", "abc", "55 41 98450-1527", "5541984501527/../x", "1".repeat(20)]) {
        assert.throws(() => montarUrlWhatsapp(DADOS, n), /inválido/, n);
    }
});

test("o número do atendimento é o do pai (5541984501527) e a mensagem cabe no limite do link", () => {
    assert.equal(WHATSAPP_NUMERO, "5541984501527");
    const extremos = { ...DADOS, local: "L".repeat(100), nome: "N".repeat(80) };
    assert.ok(montarUrlWhatsapp(extremos).length < 2000);
});
