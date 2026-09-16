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
    whatsapp: document.querySelector(".whatsapp"),
    cards: document.querySelectorAll(".card"),
    sections: document.querySelectorAll("section"),
    navLinks: document.querySelectorAll("nav a"),
    titulos: document.querySelectorAll("h2"),

    galeria: document.querySelectorAll(".carrossel-slide img")  // <-- alterado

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
   WHATSAPP
========================================================== */

function updateWhatsapp() {

    elements.whatsapp.classList.toggle(

        "mostrar",

        window.scrollY > CONFIG.whatsappOffset

    );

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

    updateWhatsapp();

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

    const imagens = document.querySelectorAll("img");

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

    /* Atualiza posição, classes e indicadores */
    function atualizar() {

        // Cada slide ocupa 60%, então centralizamos deslocando 20% por índice
        const offset = (index * 60) - 20;
        track.style.transform = `translateX(-${offset}%)`;

        slides.forEach((slide, i) => {
            slide.classList.toggle("ativo", i === index);
        });

        dots.forEach((dot, i) => {
            dot.classList.toggle("ativo", i === index);
        });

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

    /* Inicializa */
    atualizar();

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