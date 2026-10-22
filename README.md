# Lucio Gesso

Site institucional estático de serviços de gesso e drywall (Curitiba e região). Hospedagem: **Netlify** (conectado ao GitHub).
O atendimento é feito **exclusivamente pelo WhatsApp**: o site monta a mensagem e abre a conversa; quem confirma o envio é o visitante.
Instagram: https://www.instagram.com/luci.ogesso/

## Estrutura
```
public/                      → o site (é só isto que vai ao ar)
  index.html, privacidade.html
  CSS/lucio_gesso.css
  JS/lucio_gesso.js          módulo principal do navegador
  JS/triagem-validacao.mjs   regras de validação dos campos
  JS/triagem-whatsapp.mjs    número de atendimento e montagem da mensagem/link
  assets/IMG/*.webp, assets/icons.svg
netlify.toml                 → pasta publicada e cabeçalhos de segurança (CSP etc.)
tests/unit, tests/e2e        → testes (node:test + Chromium via playwright-core)
scripts/verificar-publicacao.mjs → checagem do site já publicado (somente leitura)
docs/SEGURANCA.md            → proteções, configuração do Netlify, publicação, riscos, checklist
docs/DECISOES.md             → por que o site não tem backend nem verificação anti-robô + limpeza dos serviços antigos
docs/AUDITORIA.md            → registro da auditoria
```
Não há servidor, função, banco de dados, chaves nem variáveis de ambiente.

## Comandos
`npm install` · `npm test` · `npm run test:e2e` · `npm run lint` · `npm run audit` · `npm run verify:prod -- <url>`

## Antes de publicar
Leia `docs/SEGURANCA.md` e `docs/DECISOES.md` (limpeza dos serviços antigos, **depois** do deploy).

## Créditos
Ícones: Font Awesome Free 6.6.0 (CC BY 4.0), subconjunto em `public/assets/icons.svg`.
