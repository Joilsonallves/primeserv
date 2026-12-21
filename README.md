# PrimeServ — Site institucional

Site estático (HTML5 + CSS3 + JavaScript puro, sem build) preparado para hospedagem na **Netlify**.

## Estrutura

```
index.html                  Homepage
politica-privacidade.html   Política de privacidade (texto provisório)
favicon.svg                 Ícone provisório
robots.txt / sitemap.xml    SEO (trocar o domínio)
netlify.toml                Configuração da Netlify
assets/
  css/style.css             Estilos base e componentes
  css/responsive.css        Breakpoints (mobile-first)
  js/config.js              ⭐ Contatos, redes e links (edite aqui)
  js/main.js                Menu, animações, contatos, WhatsApp
  js/form.js                Validação, máscara e envio do formulário
  images/                   Fotos otimizadas (WebP) e imagem de compartilhamento
  icons/                    Logotipos provisórios (claro/escuro)
```

## Como publicar na Netlify

1. Acesse [app.netlify.com](https://app.netlify.com) → **Add new site → Import an existing project**.
2. Conecte este repositório do GitHub.
3. Deixe **Build command** vazio e **Publish directory** como `.` (já definido no `netlify.toml`).
4. Clique em **Deploy**.

### Ativar o formulário (Netlify Forms)

O formulário já está marcado com `data-netlify="true"`. Após o primeiro deploy:

1. No painel do site: **Forms** → confirme que o formulário `orcamento` foi detectado.
2. Em **Forms → Settings & notifications**, adicione uma notificação por e-mail para receber as solicitações.
3. Envie um teste pelo site publicado.

> Fora da Netlify (ou abrindo o arquivo local) o envio **não funciona** e o site exibe uma mensagem de erro — nunca uma falsa confirmação.

## Como editar

- **Contatos, redes sociais, horários, WhatsApp:** `assets/js/config.js`. Campos vazios aparecem como "A preencher" e não geram links. O botão flutuante de WhatsApp só aparece quando o número é preenchido.
- **Textos:** diretamente em `index.html` (trechos provisórios estão comentados com `PROVISÓRIO`).
- **Imagens:** substitua os arquivos em `assets/images/` mantendo os nomes (ou ajuste o `src` no HTML). Prefira WebP, largura máxima de ~1200 px.
- **Logotipo:** o símbolo está no `<symbol id="i-logo">` do `index.html`, em `favicon.svg` e em `assets/icons/`. É uma **proposta visual provisória**, não um logotipo oficial.
- **Cores e fontes:** variáveis no início de `assets/css/style.css`.

## Antes de publicar — pendências

**Informações institucionais a confirmar/fornecer**
- [ ] Ano de fundação (1999) — ao confirmar, defina `foundedConfirmed: true` em `config.js` para exibir o destaque.
- [ ] Telefone, WhatsApp, e-mail, endereço, horário e redes sociais.
- [ ] Razão social e CNPJ.
- [ ] Aprovação dos textos institucionais (seção "Empresa") e dos diferenciais.
- [ ] Confirmação dos segmentos atendidos (seção "Ambientes de atuação") — remova os que não correspondam à atuação real.
- [ ] Confirmação do escopo de cada serviço descrito nos cards.
- [ ] Política de privacidade: revisão jurídica e preenchimento dos campos `[entre colchetes]`.
- [ ] Logotipo oficial (se existir), para substituir a proposta provisória.

**Ajustes técnicos**
- [ ] Trocar `SEU-DOMINIO.com.br` pelo domínio final em `index.html` (og:url, og:image), `robots.txt` e `sitemap.xml`; preencher `siteUrl` em `config.js` (canonical).
- [ ] Fotos: as imagens atuais são de referência/banco e algumas mostram marcas de terceiros (ex.: placa "Alpha Group" na foto do hero). **Substituir por fotos reais da PrimeServ ou de banco licenciado** antes de publicar.
- [ ] Após ter dados oficiais, ampliar o Schema.org (telefone, endereço, fundação) em `index.html`.

## Observações técnicas

- Fontes (Manrope e Inter) carregadas do Google Fonts com `display=swap` e `preconnect`.
- Imagens fora da primeira dobra usam `loading="lazy"`; a imagem do hero tem `preload` e `fetchpriority="high"`.
- Respeita `prefers-reduced-motion`. Navegação por teclado com foco visível e link "Ir para o conteúdo".
- Proteções do formulário: validação no cliente, honeypot e tempo mínimo de preenchimento (a Netlify também filtra spam).
