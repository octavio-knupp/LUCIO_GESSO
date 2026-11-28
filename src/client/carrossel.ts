export function initCarrossel(prefersReducedMotion: boolean) {

    const raiz = document.querySelector<HTMLElement>(".carrossel");
    if (!raiz) return;
    const carrossel = raiz;

    const area = carrossel.querySelector<HTMLElement>(".carrossel-viewport");
    const faixa = carrossel.querySelector<HTMLElement>(".carrossel-track");
    const indicadoresBox = carrossel.querySelector<HTMLElement>(".carrossel-indicadores");

    if (!area || !faixa || !indicadoresBox) return;
    const viewport = area;
    const track = faixa;

    const slidesOriginais = Array.from(
        track.querySelectorAll<HTMLElement>(".carrossel-slide")
    );

    const total = slidesOriginais.length;

    if (total < 2) return;

    let index = 1;
    let autoplay: number | undefined;
    let startX = 0;
    let animando = false;

    const intervalo = 5000;

    /* Limpa indicadores anteriores */
    indicadoresBox.replaceChildren();

    // Os vizinhos também ficam visíveis durante a passagem pela emenda.
    const margem = 2;
    function clonar(slide: HTMLElement) {
        const clone = slide.cloneNode(true) as HTMLElement;
        clone.classList.add("carrossel-clone");
        clone.setAttribute("aria-hidden", "true");
        return clone;
    }

    track.prepend(...slidesOriginais.slice(-margem).map(clonar));
    track.append(...slidesOriginais.slice(0, margem).map(clonar));

    const slides = Array.from(
        track.querySelectorAll<HTMLElement>(".carrossel-slide")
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

        const real = indiceReal();
        slides.forEach((slide, i) => {
            const original = (i - margem + total) % total;
            slide.classList.toggle("ativo", original === real);
        });

        dots.forEach((dot, i) => {
            dot.classList.toggle("ativo", i === real);
        });

    }

    /* Centraliza o slide atual */
    function centralizar(animar = true) {

        const slideAtivo = slides[index + margem - 1];

        if (!slideAtivo) return;

        const deslocamento =
            slideAtivo.offsetLeft +
            slideAtivo.offsetWidth / 2 -
            viewport.clientWidth / 2;

        track.style.transition = animar
            ? "transform 0.7s cubic-bezier(0.65, 0, 0.35, 1)"
            : "none";

        track.style.transform = `translateX(${-deslocamento}px)`;

    }

    function atualizar(animar = true) {
        atualizarClasses();
        centralizar(animar);
    }

    function irPara(novoIndex: number) {

        if (animando || novoIndex === index) return;

        index = novoIndex;
        animando = true;

        atualizar(!prefersReducedMotion);
        if (prefersReducedMotion) concluirMovimento();

    }

    function proximo() {
        irPara(index + 1);
    }

    function anterior() {
        irPara(index - 1);
    }

    /* Quando termina a animação, reposiciona nos slides originais */
    track.addEventListener("transitionend", (event) => {

        if (event.target === track && event.propertyName === "transform") concluirMovimento();
    });

    function concluirMovimento() {

        if (index === 0) {
            index = total;
            atualizar(false);
        } else if (index === total + 1) {
            index = 1;
            atualizar(false);
        }

        animando = false;
    }

    carrossel.querySelectorAll<HTMLButtonElement>(".carrossel-btn").forEach(botao => {
        botao.hidden = false;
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
        if (prefersReducedMotion || document.hidden || carrossel.matches(":hover, :focus-within")) return;
        autoplay = window.setInterval(proximo, intervalo);
    }

    function reiniciarAutoplay() {
        iniciarAutoplay();
    }

    carrossel.addEventListener("mouseenter", () => {
        clearInterval(autoplay);
    });

    carrossel.addEventListener("mouseleave", () => iniciarAutoplay());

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
        concluirMovimento();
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
        if (!animando) atualizar(false);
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
    carrossel.addEventListener("focusout", (event) => {
        if (!(event.relatedTarget instanceof Node) || !carrossel.contains(event.relatedTarget)) window.setTimeout(iniciarAutoplay, 0);
    });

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

