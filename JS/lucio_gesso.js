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
   PARALLAX
========================================================== */

function updateParallax() {

    if (!elements.heroImagem) return;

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
   CARROSSEL ESTILO STORIES
========================================================== */

function initCarrossel() {

    const carrossel = document.querySelector(".carrossel");
    if (!carrossel) return;

    const viewport = carrossel.querySelector(".carrossel-viewport");
    const track = carrossel.querySelector(".carrossel-track");
    const slides = carrossel.querySelectorAll(".carrossel-slide");
    const indicadoresBox = carrossel.querySelector(".carrossel-indicadores");

    let index = 0;
    const total = slides.length;

    /* Cria indicadores */
    slides.forEach((_, i) => {
        const dot = document.createElement("button");
        dot.className = "carrossel-indicador" + (i === 0 ? " ativo" : "");
        dot.setAttribute("aria-label", `Ir para imagem ${i + 1}`);
        dot.addEventListener("click", () => irPara(i));
        indicadoresBox.appendChild(dot);
    });

    const dots = indicadoresBox.querySelectorAll(".carrossel-indicador");

    /* Aplica as classes .ativo (indica qual slide está em destaque) */
    function aplicarClasses() {

        slides.forEach((slide, i) => {
            slide.classList.toggle("ativo", i === index);
        });

        dots.forEach((dot, i) => {
            dot.classList.toggle("ativo", i === index);
        });

    }

    /* Mede e centraliza o slide ativo */
    function centralizar() {

        const slideAtivo = slides[index];

        /* Posição e largura do slide ativo */
        const slideLeft = slideAtivo.offsetLeft;
        const slideWidth = slideAtivo.offsetWidth;

        /* Largura visível da viewport */
        const viewportWidth = viewport.clientWidth;

        /* Cálculo pelo CENTRO do slide */
        const slideCenter = slideLeft + slideWidth / 2;
        const viewportCenter = viewportWidth / 2;

        /* Sem travar em 0/máximo: o 1º e o último slide também
           precisam "sobrar" espaço vazio nas pontas pra centralizar de verdade */
        const deslocamento = slideCenter - viewportCenter;

        track.style.transform = `translateX(-${deslocamento}px)`;

    }

    /* Atualiza classes e depois centraliza (na ordem correta) */
    function atualizar() {

        /* 1. Troca as classes primeiro */
        aplicarClasses();

        /* 2. Espera o próximo frame para medir com os estilos aplicados */
        requestAnimationFrame(centralizar);

    }

    function irPara(i) {

        index = (i + total) % total;
        atualizar();

    }

    function proximo() { irPara(index + 1); }
    function anterior() { irPara(index - 1); }

    /* Botões */
    carrossel.querySelector(".carrossel-next")
        .addEventListener("click", () => { proximo(); reiniciar(); });

    carrossel.querySelector(".carrossel-prev")
        .addEventListener("click", () => { anterior(); reiniciar(); });

    /* Autoplay */
    let autoplay = setInterval(proximo, 5000);

    function reiniciar() {
        clearInterval(autoplay);
        autoplay = setInterval(proximo, 5000);
    }

    carrossel.addEventListener("mouseenter", () => clearInterval(autoplay));
    carrossel.addEventListener("mouseleave", reiniciar);

    /* Swipe (touch) */
    let startX = 0;
    carrossel.addEventListener("touchstart", e => {
        startX = e.touches[0].clientX;
    }, { passive: true });

    carrossel.addEventListener("touchend", e => {
        const diff = startX - e.changedTouches[0].clientX;
        if (Math.abs(diff) > 50) {
            diff > 0 ? proximo() : anterior();
            reiniciar();
        }
    });

    /* Recalcula a centralização ao redimensionar a janela */
    window.addEventListener("resize", () => {
        requestAnimationFrame(centralizar);
    });

    /* Espera as imagens carregarem antes de centralizar com medidas finais */
    const imagensDoCarrossel = carrossel.querySelectorAll("img");

    const promessasDeCarregamento = Array.from(imagensDoCarrossel).map(img => {
        if (img.complete) return Promise.resolve();
        return new Promise(resolve => {
            img.addEventListener("load", resolve, { once: true });
            img.addEventListener("error", resolve, { once: true });
        });
    });

    /* Centraliza assim que possível (medida provisória) */
    atualizar();

    /* E recentraliza quando TODAS as imagens já tiverem o tamanho real */
    Promise.all(promessasDeCarregamento).then(() => {
        requestAnimationFrame(centralizar);
    });

    /* Garantia extra: recalcula também no load total da página */
    window.addEventListener("load", () => {
        requestAnimationFrame(centralizar);
    });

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