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

    galeria: document.querySelectorAll(".galeria img")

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
   LIGHTBOX DA GALERIA
========================================================== */

function initLightbox() {

    if (!elements.galeria.length) return;

    let currentIndex = 0;

    const lightbox = document.createElement("div");
    lightbox.className = "lightbox";

    lightbox.innerHTML = `
        <button class="lightbox-prev">
            <i class="fa-solid fa-chevron-left"></i>
        </button>

        <img class="lightbox-image">

        <button class="lightbox-next">
            <i class="fa-solid fa-chevron-right"></i>
        </button>

        <button class="lightbox-close">
            <i class="fa-solid fa-xmark"></i>
        </button>
    `;

    document.body.appendChild(lightbox);

    const image = lightbox.querySelector(".lightbox-image");

    function open(index) {

        currentIndex = index;

        image.src = elements.galeria[index].src;

        lightbox.classList.add("open");

        document.body.style.overflow = "hidden";

    }

    function close() {

        lightbox.classList.remove("open");

        document.body.style.overflow = "";

    }

    function next() {

        currentIndex++;

        if (currentIndex >= elements.galeria.length) {

            currentIndex = 0;

        }

        image.src = elements.galeria[currentIndex].src;

    }

    function prev() {

        currentIndex--;

        if (currentIndex < 0) {

            currentIndex = elements.galeria.length - 1;

        }

        image.src = elements.galeria[currentIndex].src;

    }

    elements.galeria.forEach((img, index) => {

        img.addEventListener("click", () => open(index));

    });

    lightbox.querySelector(".lightbox-next")
        .addEventListener("click", next);

    lightbox.querySelector(".lightbox-prev")
        .addEventListener("click", prev);

    lightbox.querySelector(".lightbox-close")
        .addEventListener("click", close);

    lightbox.addEventListener("click", (e) => {

        if (e.target === lightbox) {

            close();

        }

    });

    document.addEventListener("keydown", (e) => {

        if (!lightbox.classList.contains("open")) return;

        switch (e.key) {

            case "Escape":
                close();
                break;

            case "ArrowRight":
                next();
                break;

            case "ArrowLeft":
                prev();
                break;

        }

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
   INICIALIZAÇÃO
========================================================== */

function init() {

    initHero();

    initCards();

    initTitles();

    initReveal();

    initLazyLoading();

    initLightbox();

    initBackToTop();

    initCounter();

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