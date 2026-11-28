import type { RespostasTriagem, validarNome as validadorTexto } from "../lib/triagem-validacao.ts";
import { criarIcone, criarElemento } from "./dom.ts";
import { montarUrlWhatsapp } from "../lib/triagem-whatsapp.ts";

type Campo = keyof RespostasTriagem;

interface PerguntaBase {
    chave: Campo;
    texto: string;
}

interface PerguntaOpcoes extends PerguntaBase {
    tipo: "opcoes";
    opcoes: readonly string[];
}

interface PerguntaTexto extends PerguntaBase {
    tipo: "texto";
    validar: typeof validadorTexto;
    maxLength: number;
    placeholder: string;
    autocomplete: string;
    inputMode?: string;
}

export async function initTriagem() {
    const { SERVICOS, URGENCIAS, LIMITES, validarNome, validarLocal, validarTelefone } =
        await import("../lib/triagem-validacao.ts");

    const botaoTriagem = document.querySelector<HTMLButtonElement>("#triagemBtn");
    const painelTriagem = document.getElementById("triagemPainel");
    const corpoTriagem = document.getElementById("triagemCorpo");
    const rodapeTriagem = document.getElementById("triagemRodape");
    const botaoEncerrar = document.getElementById("triagemEncerrar");

    if (!botaoTriagem || !painelTriagem || !corpoTriagem || !rodapeTriagem) return;
    const btn = botaoTriagem;
    const painel = painelTriagem;
    const corpo = corpoTriagem;
    const rodape = rodapeTriagem;

    /* Perguntas do fluxo guiado, em ordem */
    const perguntas: (PerguntaOpcoes | PerguntaTexto)[] = [
        {
            chave: "servico",
            tipo: "opcoes",
            texto: "Oi! 👋 Sou o assistente da Lucio Gesso. Vamos fazer um pré-atendimento rápido. Qual serviço você precisa?",
            opcoes: SERVICOS
        },
        {
            chave: "local",
            tipo: "texto",
            texto: "Legal! Em qual bairro ou cidade fica o local do serviço?",
            placeholder: "Ex: Água Verde, Curitiba",
            validar: validarLocal,
            maxLength: LIMITES.local.max,
            autocomplete: "off"
        },
        {
            chave: "urgencia",
            tipo: "opcoes",
            texto: "Qual a urgência do serviço?",
            opcoes: URGENCIAS
        },
        {
            chave: "nome",
            tipo: "texto",
            texto: "Perfeito. Qual o seu nome?",
            placeholder: "Seu nome",
            validar: validarNome,
            maxLength: LIMITES.nome.max,
            autocomplete: "name"
        },
        {
            chave: "telefone",
            tipo: "texto",
            texto: "E um telefone com WhatsApp pra contato?",
            placeholder: "(41) 9xxxx-xxxx",
            validar: validarTelefone,
            maxLength: LIMITES.telefone.max,
            autocomplete: "tel",
            inputMode: "tel"
        }
    ];

    let etapaAtual = 0;
    let respostas: Partial<RespostasTriagem> = {};
    let iniciado = false;
    let temporizadorPergunta: number | undefined;

    /* --- Abrir / fechar painel (com foco e estados ARIA) --- */

    function painelAberto() {
        return painel.classList.contains("mostrar");
    }

    function abrirPainel() {

        btn.classList.add("aberto");
        painel.classList.add("mostrar");
        btn.setAttribute("aria-expanded", "true");
        btn.setAttribute("aria-label", "Fechar atendimento");

        if (!iniciado) {
            iniciado = true;
            proximaPergunta();
        } else {
            focarPrimeiroControle();
        }
    }

    function fecharPainel(devolverFoco = true) {

        btn.classList.remove("aberto");
        painel.classList.remove("mostrar");
        btn.setAttribute("aria-expanded", "false");
        btn.setAttribute("aria-label", "Iniciar atendimento");

        if (devolverFoco) btn.focus();
    }

    function focarPrimeiroControle(tentativas = 8) {
        /* O painel abre com transição de "visibility": enquanto ela não começa a rodar,
           o navegador ignora focus() (elemento ainda "invisível"). Por isso tentamos de
           novo, em intervalos curtos, até o foco realmente entrar no painel. */
        setTimeout(() => {

            if (!painelAberto()) return;

            const alvo = rodape.querySelector<HTMLElement>("input, button:not(:disabled)");

            if (!alvo) return;

            alvo.focus();

            if (document.activeElement !== alvo && tentativas > 1) {
                focarPrimeiroControle(tentativas - 1);
            }
        }, 50);
    }

    btn.hidden = false;
    btn.addEventListener("click", () => {
        painelAberto() ? fecharPainel(false) : abrirPainel();
    });

    /* Esc fecha o painel e devolve o foco ao botão que o abriu */
    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && painelAberto()) {
            fecharPainel(true);
        }
    });

    botaoEncerrar?.addEventListener("click", () => {

        clearTimeout(temporizadorPergunta);

        etapaAtual = 0;
        iniciado = false;

        respostas = {};

        corpo.replaceChildren();
        limparRodape();

        fecharPainel(true);
    });

    /* --- Helpers de mensagem (somente textContent) --- */

    function scrollParaFinal() {
        corpo.scrollTop = corpo.scrollHeight;
    }

    function mensagemBot(texto: string) {
        corpo.appendChild(criarElemento("div", "triagem-msg bot", texto));
        scrollParaFinal();
    }

    function mensagemUsuario(texto: string) {
        corpo.appendChild(criarElemento("div", "triagem-msg usuario", texto));
        scrollParaFinal();
    }

    function limparRodape() {
        rodape.replaceChildren();
    }

    /* --- Renderiza a pergunta atual no rodapé --- */

    function proximaPergunta() {

        if (etapaAtual >= perguntas.length) {
            mostrarResumo();
            return;
        }

        const pergunta = perguntas[etapaAtual];

        mensagemBot(pergunta.texto);
        limparRodape();

        if (pergunta.tipo === "opcoes") {
            renderizarOpcoes(pergunta);
        } else {
            renderizarInputTexto(pergunta);
        }

        if (painelAberto()) focarPrimeiroControle();
    }

    function renderizarOpcoes(pergunta: PerguntaOpcoes) {

        const caixa = criarElemento("div", "triagem-opcoes");
        caixa.setAttribute("role", "group");
        caixa.setAttribute("aria-label", "Escolha uma opção");

        pergunta.opcoes.forEach(opcao => {

            const botaoOpcao = criarElemento("button", "triagem-opcao", opcao);
            botaoOpcao.type = "button";

            botaoOpcao.addEventListener("click", () => {
                responder(pergunta.chave, opcao);
            });

            caixa.appendChild(botaoOpcao);
        });

        rodape.appendChild(caixa);
    }

    function renderizarInputTexto(pergunta: PerguntaTexto) {

        const erro = criarElemento("p", "triagem-erro-campo");
        erro.hidden = true;
        erro.setAttribute("role", "alert");

        const linha = criarElemento("div", "triagem-input-linha");

        const input = document.createElement("input");
        input.type = "text";
        input.placeholder = pergunta.placeholder || "Digite sua resposta";
        input.maxLength = pergunta.maxLength;
        input.setAttribute("autocomplete", pergunta.autocomplete);
        if (pergunta.inputMode) input.inputMode = pergunta.inputMode;
        input.setAttribute("aria-label", pergunta.texto);
        input.setAttribute("enterkeyhint", "send");

        const botaoEnviar = criarElemento("button");
        botaoEnviar.type = "button";
        botaoEnviar.setAttribute("aria-label", "Enviar resposta");
        botaoEnviar.appendChild(criarIcone("arrow-up"));

        function enviar() {

            const resultado = pergunta.validar(input.value);

            if (!resultado.ok) {
                erro.textContent = resultado.mensagem;
                erro.hidden = false;
                input.setAttribute("aria-invalid", "true");
                input.focus();
                return;
            }

            responder(pergunta.chave, resultado.valor);
        }

        botaoEnviar.addEventListener("click", enviar);

        input.addEventListener("keydown", e => {
            if (e.key === "Enter") {
                e.preventDefault();
                enviar();
            }
        });

        input.addEventListener("input", () => {
            if (!erro.hidden) {
                erro.hidden = true;
                input.removeAttribute("aria-invalid");
            }
        });

        linha.appendChild(input);
        linha.appendChild(botaoEnviar);

        rodape.appendChild(erro);
        rodape.appendChild(linha);
    }

    function responder(chave: Campo, valor: string) {

        respostas[chave] = valor;

        mensagemUsuario(valor);
        limparRodape();

        etapaAtual++;

        temporizadorPergunta = window.setTimeout(proximaPergunta, 350);
    }

    /* --- Resumo final (DOM seguro: nenhum HTML é montado a partir de dados) --- */

    function mostrarResumo() {

        const { servico, local, urgencia, nome, telefone } = respostas;
        if (!servico || !local || !urgencia || !nome || !telefone) return;

        const dados = { servico, local, urgencia, nome, telefone };
        const resumo = criarElemento("div", "triagem-msg bot resumo");

        resumo.appendChild(criarElemento("strong", "", "Perfeito! Aqui está o resumo:"));

        const lista = document.createElement("ul");

        [
            ["Serviço", dados.servico],
            ["Local", dados.local],
            ["Urgência", dados.urgencia],
            ["Nome", dados.nome],
            ["Telefone", dados.telefone]
        ].forEach(([rotulo, valor]) => {

            const item = document.createElement("li");

            item.appendChild(criarElemento("strong", "", `${rotulo}:`));
            /* append(string) cria um nó de TEXTO — nunca interpreta HTML */
            item.append(` ${valor}`);

            lista.appendChild(item);
        });

        resumo.appendChild(lista);

        corpo.appendChild(resumo);
        scrollParaFinal();

        limparRodape();

        const acoes = criarElemento("div", "triagem-acoes-finais");

        const botaoWhats = criarElemento("button", "triagem-btn-whatsapp");
        botaoWhats.type = "button";
        botaoWhats.appendChild(criarIcone("whatsapp"));
        botaoWhats.append(" Enviar no WhatsApp");
        botaoWhats.addEventListener("click", () => enviarWhatsapp(dados));

        acoes.appendChild(botaoWhats);

        rodape.appendChild(acoes);

        if (painelAberto()) focarPrimeiroControle();
    }

    /* --- Envio via WhatsApp (link wa.me com texto codificado) --- */

    function enviarWhatsapp(dados: RespostasTriagem) {

        /* Abre a conversa com o texto pré-preenchido; quem confirma o envio é o visitante */
        window.open(montarUrlWhatsapp(dados), "_blank", "noopener,noreferrer");
    }

}


