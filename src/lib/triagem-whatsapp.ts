/* ==========================================================
   MENSAGEM E LINK DO WHATSAPP

   O site NÃO envia nada: apenas abre https://wa.me/<número>?text=<mensagem>.
   O visitante vê a mensagem já preenchida no WhatsApp e decide se envia.
   Esta construção é isolada para poder ser testada.
========================================================== */

/* WhatsApp do atendimento (somente dígitos, com DDI e DDD) */
import { site } from "../content/site.ts";
import type { RespostasTriagem } from "./triagem-validacao.ts";

export const WHATSAPP_NUMERO = site.whatsapp;

export function montarMensagem(dados: RespostasTriagem) {
    return (
        `Olá! Vim pelo site e fiz uma pré-triagem:\n\n` +
        `*Serviço:* ${dados.servico}\n` +
        `*Local:* ${dados.local}\n` +
        `*Urgência:* ${dados.urgencia}\n` +
        `*Nome:* ${dados.nome}\n` +
        `*Telefone:* ${dados.telefone}`
    );
}

/**
 * O destino é sempre https://wa.me/ + número fixo; só o parâmetro "text" varia,
 * e ele é codificado com encodeURIComponent (não consegue alterar host, caminho
 * nem criar outros parâmetros).
 */
export function montarUrlWhatsapp(dados: RespostasTriagem, numero = WHATSAPP_NUMERO) {

    if (!/^\d{10,15}$/.test(numero)) {
        throw new Error("Número de WhatsApp inválido.");
    }

    return `https://wa.me/${numero}?text=${encodeURIComponent(montarMensagem(dados))}`;
}
