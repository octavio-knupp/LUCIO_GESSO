/* ==========================================================
   EMAILJS
========================================================== */

const EMAILJS_PUBLIC_KEY = "fN_DT1-uZYaRZl5Al";
const EMAILJS_SERVICE_ID = "service_ux5py0f";
const EMAILJS_TEMPLATE_ID = "template_zsgwjb6";

if (window.emailjs) {
    emailjs.init(EMAILJS_PUBLIC_KEY);
}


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

    button.innerHTML =
        `<i class="fa-solid fa-chevron-up"></i>`;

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
    indicadoresBox.innerHTML = "";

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

    /* Inicia na primeira imagem original */
    atualizar(false);

}

/* ==========================================================
   TRIAGEM / PRÉ-ATENDIMENTO
========================================================== */

function initTriagem() {

    const btn = document.getElementById("triagemBtn");
    const painel = document.getElementById("triagemPainel");
    const corpo = document.getElementById("triagemCorpo");
    const rodape = document.getElementById("triagemRodape");
    const botaoEncerrar = document.getElementById("triagemEncerrar");

    if (!btn || !painel) return;

    /* Perguntas do fluxo guiado, em ordem */
    const perguntas = [
        {
            chave: "servico",
            tipo: "opcoes",
            texto: "Oi! 👋 Sou o assistente da Lucio Gesso. Vamos fazer um pré-atendimento rápido. Qual serviço você precisa?",
            opcoes: ["Forro de Gesso", "Rebaixamento de Teto", "Drywall", "Sancas", "Molduras", "Outro"]
        },
        {
            chave: "local",
            tipo: "texto",
            texto: "Legal! Em qual bairro ou cidade fica o local do serviço?",
            placeholder: "Ex: Água Verde, Curitiba"
        },
        {
            chave: "urgencia",
            tipo: "opcoes",
            texto: "Qual a urgência do serviço?",
            opcoes: ["É urgente", "Nas próximas semanas", "Só pesquisando preços"]
        },
        {
            chave: "nome",
            tipo: "texto",
            texto: "Perfeito. Qual o seu nome?",
            placeholder: "Seu nome"
        },
        {
            chave: "telefone",
            tipo: "texto",
            texto: "E um telefone com WhatsApp pra contato?",
            placeholder: "(41) 9xxxx-xxxx"
        }
    ];

    let etapaAtual = 0;
    const respostas = {};
    let iniciado = false;

    /* --- Abrir / fechar painel --- */

    btn.addEventListener("click", () => {

        const abrindo = !painel.classList.contains("mostrar");

        btn.classList.toggle("aberto", abrindo);
        painel.classList.toggle("mostrar", abrindo);

        if (abrindo && !iniciado) {
            iniciado = true;
            proximaPergunta();
        }

    });

    botaoEncerrar?.addEventListener("click", () => {

        etapaAtual = 0;
        iniciado = false;

        for (const chave in respostas) {
            delete respostas[chave];
        }

        corpo.innerHTML = "";
        limparRodape();

        btn.classList.remove("aberto");
        painel.classList.remove("mostrar");

    });

    /* --- Helpers de mensagem --- */

    function scrollParaFinal() {
        corpo.scrollTop = corpo.scrollHeight;
    }

    function mensagemBot(texto) {

        const msg = document.createElement("div");
        msg.className = "triagem-msg bot";
        msg.textContent = texto;

        corpo.appendChild(msg);
        scrollParaFinal();

    }

    function mensagemUsuario(texto) {

        const msg = document.createElement("div");
        msg.className = "triagem-msg usuario";
        msg.textContent = texto;

        corpo.appendChild(msg);
        scrollParaFinal();

    }

    function limparRodape() {
        rodape.innerHTML = "";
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

    }

    function renderizarOpcoes(pergunta) {

        const caixa = document.createElement("div");
        caixa.className = "triagem-opcoes";

        pergunta.opcoes.forEach(opcao => {

            const botaoOpcao = document.createElement("button");
            botaoOpcao.type = "button";
            botaoOpcao.className = "triagem-opcao";
            botaoOpcao.textContent = opcao;

            botaoOpcao.addEventListener("click", () => {
                responder(pergunta.chave, opcao);
            });

            caixa.appendChild(botaoOpcao);

        });

        rodape.appendChild(caixa);

    }

    function renderizarInputTexto(pergunta) {

        const linha = document.createElement("div");
        linha.className = "triagem-input-linha";

        const input = document.createElement("input");
        input.type = "text";
        input.placeholder = pergunta.placeholder || "Digite sua resposta";

        const botaoEnviar = document.createElement("button");
        botaoEnviar.type = "button";
        botaoEnviar.innerHTML = `<i class="fa-solid fa-arrow-up"></i>`;

        function enviar() {

            const valor = input.value.trim();
            if (!valor) return;

            responder(pergunta.chave, valor);

        }

        botaoEnviar.addEventListener("click", enviar);

        input.addEventListener("keydown", e => {
            if (e.key === "Enter") enviar();
        });

        linha.appendChild(input);
        linha.appendChild(botaoEnviar);

        rodape.appendChild(linha);

        input.focus();

    }

    function responder(chave, valor) {

        respostas[chave] = valor;

        mensagemUsuario(valor);
        limparRodape();

        etapaAtual++;

        setTimeout(proximaPergunta, 350);

    }

    /* --- Resumo final --- */

    function mostrarResumo() {

        const resumo = document.createElement("div");
        resumo.className = "triagem-msg bot resumo";

        resumo.innerHTML = `
            <strong>Perfeito! Aqui está o resumo:</strong>
            <ul>
                <li><strong>Serviço:</strong> ${respostas.servico}</li>
                <li><strong>Local:</strong> ${respostas.local}</li>
                <li><strong>Urgência:</strong> ${respostas.urgencia}</li>
                <li><strong>Nome:</strong> ${respostas.nome}</li>
                <li><strong>Telefone:</strong> ${respostas.telefone}</li>
            </ul>
        `;

        corpo.appendChild(resumo);
        scrollParaFinal();

        limparRodape();

        const acoes = document.createElement("div");
        acoes.className = "triagem-acoes-finais";

        const botaoWhats = document.createElement("button");
        botaoWhats.type = "button";
        botaoWhats.className = "triagem-btn-whatsapp";
        botaoWhats.innerHTML = `<i class="fa-brands fa-whatsapp"></i> Enviar no WhatsApp`;
        botaoWhats.addEventListener("click", () => enviarWhatsapp(respostas));

        const botaoEmail = document.createElement("button");
        botaoEmail.type = "button";
        botaoEmail.className = "triagem-btn-email";
        botaoEmail.innerHTML = `<i class="fa-regular fa-envelope"></i> Enviar por e-mail`;
        botaoEmail.addEventListener("click", () => enviarEmailTriagem(respostas, botaoEmail));

        acoes.appendChild(botaoWhats);
        acoes.appendChild(botaoEmail);

        rodape.appendChild(acoes);

    }

    /* --- Envio via WhatsApp --- */

    function enviarWhatsapp(dados) {

        const texto =
            `Olá! Vim pelo site e fiz uma pré-triagem:\n\n` +
            `*Serviço:* ${dados.servico}\n` +
            `*Local:* ${dados.local}\n` +
            `*Urgência:* ${dados.urgencia}\n` +
            `*Nome:* ${dados.nome}\n` +
            `*Telefone:* ${dados.telefone}`;

        const url = `https://wa.me/5541984501527?text=${encodeURIComponent(texto)}`;

        window.open(url, "_blank");

    }

    function enviarEmailTriagem(dados, botao) {

        if (!window.emailjs) {
            alert("Não foi possível enviar o e-mail agora. Tenta pelo WhatsApp.");
            return;
        }

        const textoOriginal = botao.innerHTML;

        botao.disabled = true;
        botao.innerHTML = "Enviando...";

        emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, {
            servico: dados.servico,
            local: dados.local,
            urgencia: dados.urgencia,
            nome: dados.nome,
            telefone: dados.telefone
        })
        .then(() => {

            botao.innerHTML = "Enviado! ✓";

        })
        .catch(erro => {

            console.error("Erro ao enviar e-mail:", erro);

            botao.disabled = false;
            botao.innerHTML = textoOriginal;

            alert("Não deu pra enviar o e-mail agora. Tenta pelo WhatsApp.");

        });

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

document.addEventListener(

    "DOMContentLoaded",

    init

);