/* ==========================================================
   IMPORTAÇÕES
   (este arquivo é carregado como módulo: <script type="module">)
========================================================== */

import {
    SERVICOS,
    URGENCIAS,
    LIMITES,
    validarNome,
    validarLocal,
    validarTelefone
} from "./triagem-validacao.mjs";
import { montarUrlWhatsapp } from "./triagem-whatsapp.mjs";


/* ==========================================================
   LUCIO GESSO
   script.js
========================================================== */


/* ==========================================================
   CONFIGURAÇÕES
========================================================== */

const prefersReducedMotion =
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const CONFIG = {

    scrollOffset: 120,

    whatsappOffset: 350,

    topButtonOffset: 500,

    animationDelay: 150,

    parallaxSpeed: 0.15,

};


/* ==========================================================
   ELEMENTOS
========================================================== */

const elements = {

    header: document.querySelector("header"),
    heroTexto: document.querySelector(".hero-texto"),
    heroImagem: document.querySelector(".hero-imagem"),
    cards: document.querySelectorAll(".card"),
    sections: document.querySelectorAll("section"),
    navLinks: document.querySelectorAll("nav a"),
    titulos: document.querySelectorAll("h2")

};


/* ==========================================================
   UTILIDADES
========================================================== */

const Utils = {

    throttle(callback, delay = 15) {

        let waiting = false;

        return (...args) => {

            if (waiting) return;

            callback(...args);

            waiting = true;

            setTimeout(() => {

                waiting = false;

            }, delay);

        };

    }

};


/* ==========================================================
   HEADER
========================================================== */

function updateHeader() {

    elements.header.classList.toggle(

        "ativo",

        window.scrollY > 60

    );

}


/* ==========================================================
   MENU
========================================================== */

function updateMenu() {

    let current = "";

    elements.sections.forEach(section => {

        if (

            window.scrollY >=

            section.offsetTop - CONFIG.scrollOffset

        ) {

            current = section.id;

        }

    });

    elements.navLinks.forEach(link => {

        link.classList.toggle(

            "active",

            link.getAttribute("href") === "#" + current

        );

    });

}

/* ==========================================================
   MENU MOBILE (hambúrguer)
========================================================== */

function initMobileMenu() {

    const toggle = document.getElementById("menuToggle");
    const menu = document.getElementById("menuPrincipal");

    if (!toggle || !menu) return;

    const breakpoint = window.matchMedia("(max-width: 960px)");

    function abrir() {
        menu.classList.add("aberto");
        toggle.classList.add("aberto");
        toggle.setAttribute("aria-expanded", "true");
        toggle.setAttribute("aria-label", "Fechar menu");
    }

    function fechar(devolverFoco = false) {
        menu.classList.remove("aberto");
        toggle.classList.remove("aberto");
        toggle.setAttribute("aria-expanded", "false");
        toggle.setAttribute("aria-label", "Abrir menu");
        if (devolverFoco) toggle.focus();
    }

    toggle.addEventListener("click", () => {
        menu.classList.contains("aberto") ? fechar() : abrir();
    });

    /* Fecha ao escolher um link */
    menu.addEventListener("click", (event) => {
        if (event.target.closest("a")) fechar();
    });

    /* Esc fecha e devolve o foco ao botão */
    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && menu.classList.contains("aberto")) {
            fechar(true);
        }
    });

    /* Clique/toque fora do cabeçalho fecha */
    document.addEventListener("click", (event) => {
        if (
            menu.classList.contains("aberto") &&
            !event.target.closest("header")
        ) {
            fechar();
        }
    });

    /* Ao voltar para o layout de desktop, reseta o estado */
    breakpoint.addEventListener("change", (event) => {
        if (!event.matches) fechar();
    });

}


/* ==========================================================
   PARALLAX
========================================================== */

function updateParallax() {

    if (!elements.heroImagem || prefersReducedMotion) return;

    elements.heroImagem.style.transform =

        `translateY(${window.scrollY * CONFIG.parallaxSpeed}px)`;

}


/* ==========================================================
   SCROLL GLOBAL
========================================================== */

const handleScroll = Utils.throttle(() => {

    updateHeader();

    updateMenu();

    updateParallax();

});


/* ==========================================================
   HERO
========================================================== */

function initHero() {

    window.addEventListener("load", () => {

        elements.heroTexto?.classList.add("mostrar");

        elements.heroImagem?.classList.add("mostrar");

    });

}


/* ==========================================================
   OBSERVER PADRÃO
========================================================== */

function createObserver(callback, threshold = 0.2) {

    return new IntersectionObserver(callback, {

        threshold

    });

}


/* ==========================================================
   CARDS
========================================================== */

function initCards() {

    const observer = createObserver((entries) => {

        entries.forEach((entry, index) => {

            if (!entry.isIntersecting) return;

            setTimeout(() => {

                entry.target.classList.add("mostrar");

            }, index * CONFIG.animationDelay);

        });

    });

    elements.cards.forEach(card => observer.observe(card));

}


/* ==========================================================
   TÍTULOS
========================================================== */

function initTitles() {

    const observer = createObserver((entries) => {

        entries.forEach(entry => {

            if (!entry.isIntersecting) return;

            entry.target.classList.add("mostrar");

        });

    }, 0.3);

    elements.titulos.forEach(titulo => {

        observer.observe(titulo);

    });

}


/* ==========================================================
   REVELAR ELEMENTOS
========================================================== */

function initReveal() {

    const revealElements = document.querySelectorAll(`

        section,

        .footer-brand,

        .footer-links,

        .footer-contact

    `);

    const observer = createObserver((entries) => {

        entries.forEach(entry => {

            if (!entry.isIntersecting) return;

            entry.target.classList.add("mostrar");

        });

    }, 0.15);

    revealElements.forEach(element => {

        observer.observe(element);

    });

}


/* ==========================================================
   LAZY LOADING
========================================================== */

function initLazyLoading() {

    /* Ignora as imagens do carrossel */
    const imagens = document.querySelectorAll("img:not(.carrossel-slide img)");

    const observer = createObserver((entries, obs) => {

        entries.forEach(entry => {

            if (!entry.isIntersecting) return;

            entry.target.loading = "lazy";

            entry.target.classList.add("imagem-visivel");

            obs.unobserve(entry.target);

        });

    }, 0.15);

    imagens.forEach(img => {

        observer.observe(img);

    });

}


/* ==========================================================
   BOTÃO VOLTAR AO TOPO
========================================================== */

function initBackToTop() {

    const button = document.createElement("button");

    button.className = "btn-topo";

    button.type = "button";

    button.setAttribute("aria-label", "Voltar ao topo");

    button.appendChild(criarIcone("chevron-up"));

    document.body.appendChild(button);

    function update() {

        button.classList.toggle(

            "mostrar",

            window.scrollY > CONFIG.topButtonOffset

        );

    }

    button.addEventListener("click", () => {

        window.scrollTo({

            top: 0,

            behavior: "smooth"

        });

    });

    window.addEventListener("scroll", update);

}


/* ==========================================================
   CONTADOR AUTOMÁTICO
========================================================== */

function initCounter() {

    const inicio = 2001;

    const anos = new Date().getFullYear() - inicio;

    document.querySelectorAll(".anos").forEach(item => {

        item.textContent = anos;

    });

}




/* ==========================================================
   CARROSSEL INFINITO
========================================================== */

function initCarrossel() {

    const carrossel = document.querySelector(".carrossel");
    if (!carrossel) return;

    const viewport = carrossel.querySelector(".carrossel-viewport");
    const track = carrossel.querySelector(".carrossel-track");
    const indicadoresBox = carrossel.querySelector(".carrossel-indicadores");

    const slidesOriginais = Array.from(
        track.querySelectorAll(".carrossel-slide")
    );

    const total = slidesOriginais.length;

    if (total < 2) return;

    let index = 1;
    let autoplay;
    let startX = 0;
    let animando = false;

    const intervalo = 5000;

    /* Limpa indicadores anteriores */
    indicadoresBox.replaceChildren();

    /* Clona a última imagem para o início */
    const cloneUltimo = slidesOriginais[total - 1].cloneNode(true);

    /* Clona a primeira imagem para o final */
    const clonePrimeiro = slidesOriginais[0].cloneNode(true);

    cloneUltimo.classList.add("carrossel-clone");
    clonePrimeiro.classList.add("carrossel-clone");

    cloneUltimo.setAttribute("aria-hidden", "true");
    clonePrimeiro.setAttribute("aria-hidden", "true");

    track.insertBefore(cloneUltimo, slidesOriginais[0]);
    track.appendChild(clonePrimeiro);

    const slides = Array.from(
        track.querySelectorAll(".carrossel-slide")
    );

    /* Cria os indicadores das imagens originais */
    slidesOriginais.forEach((_, i) => {

        const dot = document.createElement("button");

        dot.className =
            "carrossel-indicador" + (i === 0 ? " ativo" : "");

        dot.setAttribute("aria-label", `Ir para imagem ${i + 1}`);

        dot.addEventListener("click", () => {
            irPara(i + 1);
            reiniciarAutoplay();
        });

        indicadoresBox.appendChild(dot);

    });

    const dots = Array.from(
        indicadoresBox.querySelectorAll(".carrossel-indicador")
    );

    /* Índice do slide original correspondente */
    function indiceReal() {
        if (index === 0) return total - 1;
        if (index === total + 1) return 0;

        return index - 1;
    }

    /* Atualiza destaque e indicadores */
    function atualizarClasses() {

        slides.forEach((slide, i) => {
            slide.classList.toggle("ativo", i === index);
        });

        const real = indiceReal();

        dots.forEach((dot, i) => {
            dot.classList.toggle("ativo", i === real);
        });

    }

    /* Centraliza o slide atual */
    function centralizar(animar = true) {

        const slideAtivo = slides[index];

        if (!slideAtivo) return;

        const deslocamento =
            slideAtivo.offsetLeft +
            slideAtivo.offsetWidth / 2 -
            viewport.clientWidth / 2;

        track.style.transition = animar
            ? "transform 0.7s cubic-bezier(0.65, 0, 0.35, 1)"
            : "none";

        track.style.transform = `translateX(-${deslocamento}px)`;

    }

    function atualizar(animar = true) {
        atualizarClasses();
        centralizar(animar);
    }

    function irPara(novoIndex) {

        if (animando) return;

        index = novoIndex;
        animando = true;

        atualizar(true);

    }

    function proximo() {
        irPara(index + 1);
    }

    function anterior() {
        irPara(index - 1);
    }

    /* Quando termina a animação, reposiciona nos slides originais */
    track.addEventListener("transitionend", (event) => {

        if (event.propertyName !== "transform") return;

        if (index === 0) {
            index = total;
            atualizar(false);
        } else if (index === total + 1) {
            index = 1;
            atualizar(false);
        }

        animando = false;

    });

    /* Setas */
    carrossel.querySelector(".carrossel-next")
        ?.addEventListener("click", () => {
            proximo();
            reiniciarAutoplay();
        });

    carrossel.querySelector(".carrossel-prev")
        ?.addEventListener("click", () => {
            anterior();
            reiniciarAutoplay();
        });

    /* Autoplay */
    function iniciarAutoplay() {
        clearInterval(autoplay);
        if (prefersReducedMotion) return;
        autoplay = setInterval(proximo, intervalo);
    }

    function reiniciarAutoplay() {
        iniciarAutoplay();
    }

    carrossel.addEventListener("mouseenter", () => {
        clearInterval(autoplay);
    });

    carrossel.addEventListener("mouseleave", iniciarAutoplay);

    /* Navegação por toque no celular */
    carrossel.addEventListener("touchstart", (event) => {
        startX = event.touches[0].clientX;
    }, { passive: true });

    carrossel.addEventListener("touchend", (event) => {

        const diferenca = startX - event.changedTouches[0].clientX;

        if (Math.abs(diferenca) > 50) {
            diferenca > 0 ? proximo() : anterior();
            reiniciarAutoplay();
        }

    });

    /* Recalcula ao mudar o tamanho da tela */
    window.addEventListener("resize", () => {
        atualizar(false);
    });

    /* Espera as imagens carregarem */
    const imagens = Array.from(track.querySelectorAll("img"));

    Promise.all(imagens.map(img => {

        if (img.complete) return Promise.resolve();

        return new Promise(resolve => {
            img.addEventListener("load", resolve, { once: true });
            img.addEventListener("error", resolve, { once: true });
        });

    })).then(() => {
        atualizar(false);
        iniciarAutoplay();
    });

    /* Acessibilidade: região nomeada, slides identificados, pausa e teclado */
    carrossel.setAttribute("role", "region");
    carrossel.setAttribute("aria-roledescription", "carrossel");
    carrossel.setAttribute("aria-label", "Fotos de trabalhos realizados");

    slidesOriginais.forEach((slide, i) => {
        slide.setAttribute("role", "group");
        slide.setAttribute("aria-roledescription", "slide");
        slide.setAttribute("aria-label", `${i + 1} de ${total}`);
    });

    /* Pausa enquanto há foco dentro do carrossel e quando a aba fica oculta */
    carrossel.addEventListener("focusin", () => clearInterval(autoplay));
    carrossel.addEventListener("focusout", iniciarAutoplay);

    document.addEventListener("visibilitychange", () => {
        if (document.hidden) clearInterval(autoplay);
        else iniciarAutoplay();
    });

    carrossel.addEventListener("keydown", (event) => {
        if (event.key === "ArrowRight") { proximo(); reiniciarAutoplay(); }
        if (event.key === "ArrowLeft") { anterior(); reiniciarAutoplay(); }
    });

    /* Inicia na primeira imagem original */
    atualizar(false);

}

/* ==========================================================
   TRIAGEM / PRÉ-ATENDIMENTO (exclusivamente via WhatsApp)

   Segurança:
   - Nada do que o visitante digita é interpretado como HTML:
     todo texto entra no DOM por textContent / nós de texto.
   - Os dados só existem na página. Nenhuma requisição é feita ao
     servidor: ao final, o site abre um link wa.me com o texto já
     preenchido e quem confirma o envio é o próprio visitante.
   - A validação garante o formato do texto (nome, local, telefone)
     e evita mensagens quebradas; ela NÃO é uma barreira de segurança
     (o navegador está sob controle do visitante).
========================================================== */


const NS_SVG = "http://www.w3.org/2000/svg";

function criarIcone(nome) {
    const svg = document.createElementNS(NS_SVG, "svg");
    svg.setAttribute("class", "icone");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    const uso = document.createElementNS(NS_SVG, "use");
    uso.setAttribute("href", `assets/icons.svg#${nome}`);
    svg.appendChild(uso);
    return svg;
}

function criarElemento(tag, classe, texto) {
    const elemento = document.createElement(tag);
    if (classe) elemento.className = classe;
    if (texto !== undefined) elemento.textContent = texto;
    return elemento;
}

function initTriagem() {

    const btn = document.getElementById("triagemBtn");
    const painel = document.getElementById("triagemPainel");
    const corpo = document.getElementById("triagemCorpo");
    const rodape = document.getElementById("triagemRodape");
    const botaoEncerrar = document.getElementById("triagemEncerrar");

    if (!btn || !painel || !corpo || !rodape) return;

    /* Perguntas do fluxo guiado, em ordem */
    const perguntas = [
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
    const respostas = {};
    let iniciado = false;
    let temporizadorPergunta = null;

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

            const alvo = rodape.querySelector("input, button:not(:disabled)");

            if (!alvo) return;

            alvo.focus();

            if (document.activeElement !== alvo && tentativas > 1) {
                focarPrimeiroControle(tentativas - 1);
            }
        }, 50);
    }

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

        for (const chave of Object.keys(respostas)) {
            delete respostas[chave];
        }

        corpo.replaceChildren();
        limparRodape();

        fecharPainel(true);
    });

    /* --- Helpers de mensagem (somente textContent) --- */

    function scrollParaFinal() {
        corpo.scrollTop = corpo.scrollHeight;
    }

    function mensagemBot(texto) {
        corpo.appendChild(criarElemento("div", "triagem-msg bot", texto));
        scrollParaFinal();
    }

    function mensagemUsuario(texto) {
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

    function renderizarOpcoes(pergunta) {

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

    function renderizarInputTexto(pergunta) {

        const erro = criarElemento("p", "triagem-erro-campo");
        erro.hidden = true;
        erro.setAttribute("role", "alert");

        const linha = criarElemento("div", "triagem-input-linha");

        const input = document.createElement("input");
        input.type = "text";
        input.placeholder = pergunta.placeholder || "Digite sua resposta";
        input.maxLength = pergunta.maxLength;
        input.autocomplete = pergunta.autocomplete || "off";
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

    function responder(chave, valor) {

        respostas[chave] = valor;

        mensagemUsuario(valor);
        limparRodape();

        etapaAtual++;

        temporizadorPergunta = setTimeout(proximaPergunta, 350);
    }

    /* --- Resumo final (DOM seguro: nenhum HTML é montado a partir de dados) --- */

    function mostrarResumo() {

        const resumo = criarElemento("div", "triagem-msg bot resumo");

        resumo.appendChild(criarElemento("strong", "", "Perfeito! Aqui está o resumo:"));

        const lista = document.createElement("ul");

        [
            ["Serviço", respostas.servico],
            ["Local", respostas.local],
            ["Urgência", respostas.urgencia],
            ["Nome", respostas.nome],
            ["Telefone", respostas.telefone]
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
        botaoWhats.addEventListener("click", () => enviarWhatsapp(respostas));

        acoes.appendChild(botaoWhats);

        rodape.appendChild(acoes);

        if (painelAberto()) focarPrimeiroControle();
    }

    /* --- Envio via WhatsApp (link wa.me com texto codificado) --- */

    function enviarWhatsapp(dados) {

        /* Abre a conversa com o texto pré-preenchido; quem confirma o envio é o visitante */
        window.open(montarUrlWhatsapp(dados), "_blank", "noopener,noreferrer");
    }

}


/* ==========================================================
   INICIALIZAÇÃO
========================================================== */

function init() {

    initHero();

    initMobileMenu();

    initCards();

    initTitles();

    initReveal();

    initLazyLoading();

    initBackToTop();

    initCounter();

    initCarrossel();

    initTriagem();

    window.addEventListener(

        "scroll",

        handleScroll

    );

    handleScroll();

}


/* ==========================================================
   START
========================================================== */

if (document.readyState === "loading") {

    document.addEventListener("DOMContentLoaded", init);

} else {

    init();

}
