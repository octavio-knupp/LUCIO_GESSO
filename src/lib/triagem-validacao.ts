import { servicos } from "../content/servicos.ts";

/* ==========================================================
   VALIDAÇÃO DA TRIAGEM

   Usado por src/client/triagem.ts para conferir cada resposta antes de
   montar o resumo e a mensagem do WhatsApp.

   IMPORTANTE: roda no navegador, que o visitante controla. Serve para
   garantir uma mensagem íntegra (tamanho, caracteres, telefone brasileiro,
   sem links) e dar retorno rápido. NÃO é a defesa contra XSS: essa vem da
   renderização segura (textContent), em src/client/triagem.ts.

   Não use APIs de navegador aqui: só JavaScript puro (facilita os testes).
========================================================== */

export const SERVICOS = Object.freeze([...servicos.map(servico => servico.nome), "Outro"]);

export const URGENCIAS = Object.freeze([
    "É urgente",
    "Nas próximas semanas",
    "Só pesquisando preços"
]);

export const LIMITES = Object.freeze({
    nome: { min: 2, max: 80 },
    local: { min: 2, max: 100 },
    telefone: { max: 20 },
    /* Teto para qualquer entrada bruta, antes de qualquer processamento */
    bruto: 500
});

/* Letras (com acentos), marcas combinantes, dígitos, espaço e pontuação simples.
   Não aceita: < > { } [ ] \ " ` $ % ^ * = ; | ~ @ — mas aceita nomes como
   "D'Ávila", "Ana-Maria", "João da Silva Jr.", "Condomínio Sol (bloco 2)". */
const CARACTERES_NOME = /^[\p{L}\p{M}\p{N} .,'’\-()&]+$/u;
const CARACTERES_LOCAL = /^[\p{L}\p{M}\p{N} .,'’\-–/()º°ª#&+:]+$/u;

/* Indícios de link/propaganda em campos que deveriam ser só nome e lugar */
const PARECE_LINK =
    /https?:|www\.|[a-z0-9-]+\.(com|net|org|br|io|me|info|xyz|top|ru|cn|site|online|shop|app)\b/iu;

/**
 * Normaliza texto digitado: Unicode NFC, remove caracteres invisíveis de
 * formatação (ex.: zero-width e marcadores de inversão de texto), troca
 * quebras/tabs por espaço e colapsa espaços repetidos.
 */
export function normalizarTexto(valor: unknown) {
    return String(valor)
        .normalize("NFC")
        .replace(/[\p{Cf}]/gu, "")
        .replace(/[\p{Cc}\p{Zs}\p{Zl}\p{Zp}]/gu, " ")
        .replace(/ {2,}/g, " ")
        .trim();
}

function contarCaracteres(texto: string) {
    return Array.from(texto).length;
}

function contarLetras(texto: string) {
    return (texto.match(/\p{L}/gu) || []).length;
}

function erro(campo: string, mensagem: string) {
    return { ok: false as const, campo, mensagem };
}

function validarTextoLivre(chave: "nome" | "local", rotulo: string, valor: unknown, caracteres: RegExp) {

    if (typeof valor !== "string") return erro(chave, `${rotulo} inválido.`);
    if (valor.length > LIMITES.bruto) return erro(chave, `${rotulo} muito longo.`);

    const texto = normalizarTexto(valor);
    const { min, max } = LIMITES[chave];
    const tamanho = contarCaracteres(texto);

    if (tamanho < min) return erro(chave, `Informe ${rotulo.toLowerCase()} (mínimo ${min} caracteres).`);
    if (tamanho > max) return erro(chave, `${rotulo} muito longo (máximo ${max} caracteres).`);
    if (contarLetras(texto) < 2) return erro(chave, `Informe ${rotulo.toLowerCase()} com letras.`);
    if (PARECE_LINK.test(texto)) return erro(chave, "Não use links ou endereços de site neste campo.");
    if (!caracteres.test(texto)) return erro(chave, "Use apenas letras, números e pontuação simples.");

    return { ok: true as const, valor: texto };
}

export function validarNome(valor: unknown) {
    return validarTextoLivre("nome", "Nome", valor, CARACTERES_NOME);
}

export function validarLocal(valor: unknown) {
    return validarTextoLivre("local", "Local", valor, CARACTERES_LOCAL);
}

/**
 * Telefone brasileiro: DDD + celular (9 dígitos, começando em 9) ou
 * fixo (8 dígitos, começando de 2 a 5). Aceita +55 e formatação livre.
 * Devolve sempre no formato "(41) 98765-4321" ou "(41) 3333-4444".
 */
export function validarTelefone(valor: unknown) {

    if (typeof valor !== "string") return erro("telefone", "Telefone inválido.");
    if (valor.length > LIMITES.bruto) return erro("telefone", "Telefone inválido.");

    const texto = normalizarTexto(valor);

    if (!texto || texto.length > LIMITES.telefone.max || !/^[\d ()+\-.]+$/.test(texto)) {
        return erro("telefone", "Informe um telefone com DDD. Ex: (41) 98765-4321");
    }

    let digitos = texto.replace(/\D/g, "");

    if ((digitos.length === 12 || digitos.length === 13) && digitos.startsWith("55")) {
        digitos = digitos.slice(2);
    }

    const ddd = digitos.slice(0, 2);
    const numero = digitos.slice(2);

    const dddValido = /^[1-9][1-9]$/.test(ddd);
    const celular = digitos.length === 11 && numero[0] === "9";
    const fixo = digitos.length === 10 && /^[2-5]/.test(numero);
    const repetido = /^(\d)\1+$/.test(numero);

    if (!dddValido || !(celular || fixo) || repetido) {
        return erro("telefone", "Informe um telefone com DDD. Ex: (41) 98765-4321");
    }

    const formatado = celular
        ? `(${ddd}) ${numero.slice(0, 5)}-${numero.slice(5)}`
        : `(${ddd}) ${numero.slice(0, 4)}-${numero.slice(4)}`;

    return { ok: true as const, valor: formatado };
}

function validarOpcao(chave: string, rotulo: string, valor: unknown, permitidos: readonly string[]) {

    if (typeof valor !== "string") return erro(chave, `${rotulo} inválido.`);

    const texto = normalizarTexto(valor);

    if (!permitidos.includes(texto)) return erro(chave, `${rotulo} inválido.`);

    return { ok: true as const, valor: texto };
}

export function validarServico(valor: unknown) {
    return validarOpcao("servico", "Serviço", valor, SERVICOS);
}

export function validarUrgencia(valor: unknown) {
    return validarOpcao("urgencia", "Urgência", valor, URGENCIAS);
}

const VALIDADORES = {
    servico: validarServico,
    local: validarLocal,
    urgencia: validarUrgencia,
    nome: validarNome,
    telefone: validarTelefone
};

type Campo = keyof typeof VALIDADORES;
export type RespostasTriagem = Record<Campo, string>;
export const CAMPOS = Object.freeze(Object.keys(VALIDADORES) as Campo[]);

/**
 * Valida o conjunto completo. Rejeita campos desconhecidos e tipos
 * inesperados. Devolve { ok: true, dados } com valores normalizados,
 * ou { ok: false, campo, mensagem } no primeiro problema encontrado.
 */
export function validarTriagem(entrada: unknown) {

    if (entrada === null || typeof entrada !== "object" || Array.isArray(entrada)) {
        return erro("corpo", "Dados inválidos.");
    }

    const dados = {} as RespostasTriagem;

    for (const campo of CAMPOS) {

        const resultado = VALIDADORES[campo](
            Object.prototype.hasOwnProperty.call(entrada, campo) ? (entrada as Record<string, unknown>)[campo] : undefined
        );

        if (!resultado.ok) return resultado;

        dados[campo] = resultado.valor;
    }

    return { ok: true as const, dados };
}
