# Auditoria de segurança — Lucio Gesso

> **Revisão de 22/10/2026 — atendimento exclusivamente por WhatsApp.**
> Este documento é o registro da auditoria original (16/10/2026) e **parte dos achados deixou de se aplicar**:
> o envio por e-mail, a função serverless e as proteções ligadas a ele foram removidos
> (veja `docs/DECISOES.md`). Situação atual dos achados:
> #1 XSS: **corrigido e mantido** (renderização segura + lint + testes) · #2 envio direto pelo navegador:
> **eliminado** (não há mais envio por e-mail; falta apenas apagar o template antigo no EmailJS) ·
> #3 validação: **mantida** (no navegador, como qualidade da mensagem) · #4 cabeçalhos: **mantidos e mais
> restritos** · #5 terceiros sem SRI: **eliminado** (nenhum terceiro no carregamento) · #6–#9: **mantidos**.
> Os itens da seção 2 que dependiam do EmailJS/Netlify Functions não se aplicam mais.

Data: 16/10/2026. Base: arquivos do projeto enviado (`LUCIO_GESSO-main.zip`).
**Limitação:** o ZIP não contém a pasta `.git`; portanto o **histórico de commits não pôde ser auditado**
e o **site em produção não foi testado** (nem os cabeçalhos HTTP reais).

Legenda: **Comprovada** = demonstrada por teste/código · **Potencial** = depende de configuração externa que não pude ver · **Preventiva** = boa prática.

## 1. Vulnerabilidades comprovadas

| # | Problema | Evidência | Gravidade | Situação |
|---|----------|-----------|-----------|----------|
| 1 | **XSS no resumo da triagem.** `mostrarResumo()` montava HTML com `innerHTML` e os dados digitados. | PoC no código original (Chromium): `<img src=x onerror=…>` no campo "local" **executou JavaScript** (`window.__xss` definido). É *self-XSS* (o próprio visitante digita), mas o mesmo texto também seguia ao seu e-mail. | Média | **Corrigido** (DOM seguro com `textContent`; ESLint proíbe `innerHTML`; testes E2E). |
| 2 | **Envio de e-mail 100% no navegador, sem anti-bot.** `emailjs.send()` no cliente com `public key`, `service_id` e `template_id` no JS público. | `JS/lucio_gesso.js` linhas 5-11 e 979-985 (original). Qualquer pessoa pode copiar esses IDs. Não testei abuso real (proibido enviar spam). | Alta | **Corrigido**: envio só pelo servidor (`/api/triagem`) com CAPTCHA, validação e limites. **Exige ação sua** (ver `SEGURANCA.md`, passo 1) para invalidar os IDs antigos. |
| 3 | **Sem validação.** Campos de texto livres, sem limite de tamanho, telefone sem formato. | Código original (`valor.trim()` apenas). | Média | **Corrigido** (regras compartilhadas navegador+servidor; servidor é a barreira real). |
| 4 | **Sem cabeçalhos de segurança** (nenhum `netlify.toml`/`_headers`). | Ausentes no projeto. Produção não verificada. | Média | **Corrigido** em `netlify.toml` (CSP, nosniff, frame, referrer, permissions, HSTS, COOP/CORP). |
| 5 | **Terceiros sem SRI e com versão flutuante.** Font Awesome (CSS do cdnjs) e SDK do EmailJS (`@4`) carregados sem `integrity`. | `index.html` original. | Média (cadeia de suprimentos) | **Corrigido removendo as dependências**: ícones agora locais; SDK do EmailJS não é mais carregado. |
| 6 | `window.open(url, "_blank")` sem `noopener`. | JS original. | Baixa | Corrigido. |
| 7 | `.gitignore` vazio. | Arquivo vazio. | Baixa | Corrigido. |
| 8 | Imagens pesadas: 7 fotos usadas = 3,9 MB em PNG; `logo.svg` de 1,1 MB (um PNG embutido). | Medição. | Desempenho | Convertidas para WebP (≈205 KB; PSNR ≥ 39,7 dB / SSIM ≥ 0,966). |
| 9 | `alert()` para erros; foco não ia para o painel; botão "topo" sem nome acessível. | Teste E2E reprovou antes da correção. | Baixa | Corrigido. |

## 2. Riscos potenciais (dependem de configuração externa — verifique)

- **Template do EmailJS**: confirme que o destinatário ("To Email") é **fixo** e que não usa variáveis do visitante; que não usa `{{{ chave }}}` (triplas chaves não escapam HTML).
- **Chaves expostas no repositório**: a *public key*, o *service ID* e o *template ID* antigos estiveram em arquivo público. A public key é pública por desenho, mas, junto com os IDs, permitia chamar o envio diretamente. Trate como expostos (passo 1 do guia).
- **Histórico do Git**: não auditado. Se algum dia uma chave privada foi commitada, rotacione-a.
- **Lista de domínios do EmailJS** usa o cabeçalho de origem, que scripts fora do navegador podem forjar: não é proteção contra spam por si só (conforme a documentação do próprio EmailJS).
- **Publicação da raiz do repositório** (antes não havia `netlify.toml`): arquivos como `README.md` ficariam públicos. Agora só `public/` é publicado.

## 3. Melhorias preventivas aplicadas

Página/aviso de privacidade, honeypot, cotas por IP/hora e globais por dia, logs sem dados pessoais, ESLint com `no-unsanitized`, script de verificação pós-publicação, `npm audit` sem achados (0 vulnerabilidades), pausas e papéis ARIA no carrossel.

## 4. Aceito / não alterado

- O e-mail `luciogesso18@gmail.com` e o link do WhatsApp aparecem em texto no site (necessário para contato; sujeitos a *scraping*). Há um bloco de contato comentado no HTML com os mesmos dados.
- Imagens `7.png` e `9`–`22.png` não são usadas pelo site; foram mantidas no repositório sem alteração (podem ser removidas por você).
