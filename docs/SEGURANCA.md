# Segurança, configuração e implantação

O site é **100% estático**. O atendimento é feito exclusivamente pelo WhatsApp: não há servidor próprio,
função, banco de dados, variável de ambiente nem chave secreta.

## 1. Como funciona

```
Visitante responde às perguntas (dados ficam só na memória da página)
   │  cada resposta passa pela validação (nome, local, telefone, opções fixas)
   ▼
Resumo na tela (texto puro, nunca HTML)
   │  visitante toca em "Enviar no WhatsApp"
   ▼
window.open("https://wa.me/5541984501527?text=<mensagem codificada>")   ← nova aba, noopener/noreferrer
   ▼
O WhatsApp abre com a mensagem PRÉ-PREENCHIDA. Quem confirma o envio é o visitante, no WhatsApp.
```
O site não envia nenhum dado para servidor algum. O número de atendimento está em
`public/JS/triagem-whatsapp.mjs` (triagem) e nos links de `public/index.html`.

## 2. Proteções que permanecem (e o que cada uma realmente faz)

| Proteção | Onde | O que protege | Limite honesto |
|---|---|---|---|
| Renderização segura (`textContent`, nós de texto; zero `innerHTML`) | `public/JS/lucio_gesso.js` | XSS: HTML/JS digitado vira texto inofensivo | — |
| ESLint `no-unsanitized` | `eslint.config.js` | impede reintroduzir `innerHTML`/`eval` por engano | só vale se o lint for executado |
| Validação dos campos | `public/JS/triagem-validacao.mjs` | mensagem íntegra (tamanho, caracteres, telefone BR, sem links); barra payloads de HTML antes de chegarem ao link | **não é barreira de segurança**: roda no navegador, que o visitante controla. A segurança contra XSS vem da renderização segura, não daqui |
| Link do WhatsApp com destino fixo | `public/JS/triagem-whatsapp.mjs` | o texto vai em `encodeURIComponent`; não altera host, caminho nem cria parâmetros; número validado | — |
| CSP restrita ao próprio site | `netlify.toml` | sem scripts/estilos inline nem de terceiros, `connect-src 'none'`, `frame-src 'none'`, `frame-ancestors 'none'` | reduz o dano de uma falha; não a substitui |
| Cabeçalhos: nosniff, X-Frame-Options, Referrer-Policy, Permissions-Policy, COOP/CORP, HSTS | `netlify.toml` | enquadramento, MIME sniffing, vazamento de referrer, recursos do navegador | HSTS sem `includeSubDomains`/`preload` (conservador) |
| Só `public/` é publicado | `netlify.toml` | testes, scripts, docs e `package.json` nunca ficam na internet | — |
| Sem terceiros no carregamento; ícones e imagens locais | `public/` | nenhuma requisição a CDN; privacidade e menos risco de cadeia de suprimentos | links para WhatsApp/Instagram são navegação do usuário |
| Links externos com `rel="noopener noreferrer"` e `window.open` com `noopener,noreferrer` | HTML/JS | a página aberta não controla o site | — |
| Política de privacidade | `public/privacidade.html` | transparência (LGPD) | texto-base: precisa da sua revisão (§6) |

Por que **não** há verificação anti-robô, limite de requisições, banco de dados nem função: veja `docs/DECISOES.md`.
Resumo: não há nada no site para proteger com eles. O site só abre um link; a mensagem só existe se o
visitante a enviar **do próprio WhatsApp**.

## 3. Configuração no Netlify

**Nenhuma variável de ambiente é necessária.** O `netlify.toml` já define a pasta publicada (`public`).
Confirme no painel (Site configuration):
1. **Build & deploy → Repository** conectado ao repositório do GitHub certo, branch de produção correta.
2. **Build settings**: *Build command* vazio; *Publish directory* `public` (o `netlify.toml` prevalece de qualquer forma).
3. **Domain management → HTTPS**: certificado ativo e **Force HTTPS** ligado.
4. **Environment variables**: não precisa de nenhuma. Se existirem variáveis de um fluxo antigo, veja a limpeza em `docs/DECISOES.md`.
5. (Recomendado) Ative **Deploy Previews**, para conferir cada alteração antes da produção.

## 4. Rodar os testes localmente

```
npm install
npm test            # testes unitários (validação e montagem do link do WhatsApp)
npm run lint        # ESLint, inclui a regra anti-innerHTML
npm run audit       # vulnerabilidades das ferramentas de desenvolvimento
npx playwright-core install chromium     # uma vez
npm run test:e2e    # testes em Chromium real (defina CHROMIUM_PATH se usar outro Chrome)
```
Para ver o site: `npx serve public` (ou qualquer servidor estático apontando para `public/`). Os cabeçalhos
de segurança só aparecem no Netlify (ou no servidor de teste de `tests/e2e/_servidor.mjs`).

## 5. Publicar e verificar

1. Faça commit e push (o Netlify publica sozinho; **nada é publicado por este projeto automaticamente**).
2. Depois do deploy, rode:
   `npm run verify:prod -- https://seu-site.netlify.app`
   (somente leitura: confere cabeçalhos reais, ausência de terceiros, arquivos internos não servidos,
   módulos `.mjs` com tipo MIME correto, links de WhatsApp e ausência de API).
3. Teste manualmente no **celular** e no computador: abrir o painel, responder tudo, tocar em
   "Enviar no WhatsApp" e confirmar que o WhatsApp abre com a mensagem certa; menu, carrossel, Esc no painel.
4. Se algo quebrar, abra o console do navegador (F12): mensagens "Refused to…" indicam bloqueio da CSP.
   Para diagnosticar sem derrubar o site, troque temporariamente `Content-Security-Policy` por
   `Content-Security-Policy-Report-Only` no `netlify.toml`.

## 6. Privacidade (LGPD): o que **você** precisa confirmar
`public/privacidade.html` é um **texto-base**, não parecer jurídico. Antes de publicar, confirme:
- quem é o responsável (nome ou razão social, CNPJ/CPF) e o e-mail de contato;
- por quanto tempo você mantém as conversas do WhatsApp e se apaga depois;
- que não há outras ferramentas de análise/anúncio no site (se passar a usar, atualize a política e a CSP);
- bases legais e transferência internacional (WhatsApp/Meta, Netlify): avalie com um profissional.

## 7. Riscos que permanecem
1. **Não verificado em produção**: cabeçalhos servidos de fato, tipo MIME dos `.mjs` e comportamento no
   Netlify real (veja o checklist). Só foi testado localmente, com um servidor que replica o `netlify.toml`.
2. **Spam direto no WhatsApp**: o número é público (links no site). Qualquer pessoa pode escrever para ele
   sem passar pelo site; nenhuma proteção do site impede isso. Use os recursos do WhatsApp Business
   (bloquear/denunciar, mensagem de saudação, etiquetas).
3. **E-mail e número em texto no site**: sujeitos a coleta por robôs de *scraping* (aceito: é o canal de contato).
4. **Teste só em Chromium**: Safari/iOS e Firefox não foram testados. Em especial, confira o botão do WhatsApp no iPhone.
5. **Carrossel automático** sem botão visível de pausa (WCAG 2.2.2): respeita "reduzir movimento" e pausa com
   foco/mouse/aba oculta; o botão visível ficou fora para não alterar o design.
6. **Histórico do Git** não auditado (o ZIP não incluía `.git`): veja `docs/DECISOES.md` (limpeza).

## 8. Checklist final
- [ ] `docs/DECISOES.md`: limpeza dos serviços antigos feita **depois** do novo deploy
- [ ] `privacidade.html` revisada e dados do responsável confirmados
- [ ] Netlify: repositório/branch corretos, publish `public`, HTTPS forçado
- [ ] Deploy Preview aberto e testado (celular e computador, incluindo iPhone se possível)
- [ ] Toque em "Enviar no WhatsApp" abre a conversa com a mensagem pré-preenchida certa
- [ ] `npm run verify:prod -- <url>` sem falhas
- [ ] (Opcional) apagar imagens não usadas (`7.png`, `9`–`22.png`, `logo.svg`) para um repositório menor
