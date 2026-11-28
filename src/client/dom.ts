const NS_SVG = "http://www.w3.org/2000/svg";

export function criarIcone(nome: string) {
    const svg = document.createElementNS(NS_SVG, "svg");
    svg.setAttribute("class", "icone");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    const uso = document.createElementNS(NS_SVG, "use");
    uso.setAttribute("href", `/assets/icons.svg#${nome}`);
    svg.appendChild(uso);
    return svg;
}

export function criarElemento<Tag extends keyof HTMLElementTagNameMap>(tag: Tag, classe?: string, texto?: string) {
    const elemento = document.createElement(tag);
    if (classe) elemento.className = classe;
    if (texto !== undefined) elemento.textContent = texto;
    return elemento;
}

