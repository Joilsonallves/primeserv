/**
 * PrimeServ — configuração central do site.
 * Edite SOMENTE este arquivo para atualizar contatos, redes e links.
 * Campos vazios ("") aparecem no site como "A preencher" e NÃO geram links.
 * Nunca coloque senhas, tokens ou chaves privadas aqui (o arquivo é público).
 */
window.PRIMESERV_CONFIG = {
  companyName: "PrimeServ",

  // URL final do site, sem barra no final. Ex.: "https://www.primeserv.com.br"
  // Usada para a tag canonical. Lembre-se de ajustar também sitemap.xml, robots.txt e og:url/og:image no index.html.
  siteUrl: "",

  // Fundação: só destaque no site depois de CONFIRMAR a informação (1999 é um dado ainda não confirmado).
  foundedYear: 1999,
  foundedConfirmed: false, // troque para true quando a data for confirmada

  contact: {
    phone: "",        // Ex.: "(11) 3000-0000"
    whatsapp: "",     // Somente números com DDI+DDD. Ex.: "5511900000000"
    whatsappMessage: "Olá! Gostaria de solicitar um orçamento com a PrimeServ.",
    email: "",        // Ex.: "contato@seudominio.com.br"
    address: "",      // Ex.: "Rua Exemplo, 123 — Cidade/UF"
    hours: ""         // Ex.: "Segunda a sexta, das 8h às 18h"
  },

  social: {
    instagram: "",
    linkedin: "",
    facebook: ""
  },

  links: {
    privacyPolicy: "politica-privacidade.html"
  },

  // Envio do formulário. Padrão: Netlify Forms (envia para "/" quando hospedado na Netlify).
  form: {
    name: "orcamento",
    endpoint: "/"
  }
};
