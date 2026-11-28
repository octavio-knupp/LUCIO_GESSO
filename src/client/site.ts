import { criarIcone } from "./dom.ts";
import { initCarrossel } from "./carrossel.ts";

const prefersReducedMotion =
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const CONFIG = {

    scrollOffset: 120,

    topButtonOffset: 500,

    parallaxSpeed: 0.15,

};

/* ==========================================================
   ELEMENTOS
========================================================== */

const elements = {

    header: document.querySelector("header"),
    heroImagem: document.querySelector<HTMLElement>(".hero-imagem"),
    sections: document.querySelectorAll("section"),
    navLinks: document.querySelectorAll("nav a")

};

/* ==========================================================
   UTILIDADES
========================================================== */

const Utils = {

    throttle(callback: () => void, delay = 15) {

        let waiting = false;

        return () => {

            if (waiting) return;

            callback();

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

    elements.header?.classList.toggle(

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

    const botao = document.getElementById("menuToggle");
    const navegacao = document.getElementById("menuPrincipal");

    if (!botao || !navegacao) return;
    const toggle = botao;
    const menu = navegacao;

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

    toggle.hidden = false;
    toggle.addEventListener("click", () => {
        menu.classList.contains("aberto") ? fechar() : abrir();
    });

    menu.addEventListener("click", (event) => {
        const link = event.target instanceof Element ? event.target.closest("a") : null;
        if (!link || !menu.classList.contains("aberto")) return;
        if (event.defaultPrevented || event.button !== 0 || event.metaKey ||
            event.ctrlKey || event.shiftKey || event.altKey) return;

        const ancora = link.getAttribute("href");
        const destino = ancora?.startsWith("#") ? document.getElementById(ancora.slice(1)) : null;
        if (!destino || !ancora) {
            fechar();
            return;
        }

        event.preventDefault();
        fechar();
        if (location.hash !== ancora) history.pushState(null, "", ancora);
        destino.tabIndex = -1;
        destino.focus({ preventScroll: true });
        destino.scrollIntoView({ block: "start" });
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
            !(event.target instanceof Element && event.target.closest("header"))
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

            behavior: prefersReducedMotion ? "instant" : "smooth"

        });

    });

    window.addEventListener("scroll", update);

}

function init() {

    initMobileMenu();

    initBackToTop();


    initCarrossel(prefersReducedMotion);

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
