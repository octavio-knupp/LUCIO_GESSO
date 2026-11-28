const whatsapp = "5541984501527";

export const site = {
    nome: "Lucio Gesso",
    regiao: "Curitiba e região",
    whatsapp,
    whatsappUrl: "https://wa.me/" + whatsapp,
    instagram: "https://www.instagram.com/luci.ogesso/",
    emailPrivacidade: "luciogesso18@gmail.com"
};

export const linkOrcamento = site.whatsappUrl + "?text=" +
    encodeURIComponent("Olá! Gostaria de solicitar um orçamento.");
