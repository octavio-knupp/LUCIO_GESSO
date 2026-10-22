# Decisões de arquitetura: atendimento exclusivamente por WhatsApp

Data: 22/10/2026. Este documento é um registro: por isso cita as tecnologias que foram **removidas**.

## 1. O que mudou
A versão anterior enviava a triagem por e-mail (EmailJS) através de uma função do Netlify (`/api/triagem`),
protegida por Cloudflare Turnstile, rate limit nativo do Netlify e cotas em Netlify Blobs.
Agora o atendimento é **só pelo WhatsApp**. Removidos: botão de e-mail, EmailJS, a função, o Turnstile,
os Blobs, o honeypot, o carregamento do script da Cloudflare, as variáveis de ambiente e a dependência `@netlify/blobs`.
Mantidos: perguntas, validação, resumo seguro, mensagem pré-preenchida, CSP/cabeçalhos, privacidade, layout.

## 2. A função `/api/triagem` ainda tinha razão de existir? **Não.**
Ela existia para receber dados, validar e acionar um serviço de e-mail com chave secreta. Sem e-mail, o
servidor não receberia nem enviaria nada: seria código, superfície de ataque e manutenção sem função.
Foi removida (assim como `package.json` sem dependências de execução: restam só ferramentas de teste).

## 3. Avaliação honesta das proteções antigas, no fluxo exclusivo do WhatsApp

O site apenas abre `https://wa.me/<número>?text=<mensagem>`. A mensagem só chega ao número **se o
visitante a enviar no próprio WhatsApp**, com a conta e o aparelho dele.

| Proteção | Continua trazendo benefício? | Por quê |
|---|---|---|
| **Cloudflare Turnstile** | **Não** | Não existe requisição ao nosso servidor para proteger. Um robô não consegue "enviar" a mensagem pelo site; e o número é público: quem quiser escrever para ele não precisa do site. O CAPTCHA também **não impediria** ninguém de mandar mensagens no WhatsApp. Manter só passaria a falsa impressão de segurança, além de carregar script de terceiros e coletar dados da pessoa. |
| **Netlify Blobs (cotas)** | **Não** | Contava envios de e-mail para proteger a cota do provedor de e-mail e a caixa de entrada. Não há e-mail nem recurso a esgotar. |
| **Rate limit nativo (função)** | **Não** | Era configurado na função, que não existe mais. (Um limite no site estático só protegeria a banda do Netlify, o que o CDN já absorve; não há benefício real para este caso.) |
| **Honeypot** | **Não** | Só serve para enganar robôs que enviam formulários a um servidor. |
| **Validação no servidor** | **Não existe servidor** | A validação foi mantida no navegador por qualidade da mensagem (formato do telefone, tamanho, sem links), **não como barreira de segurança**. |
| **Renderização segura (XSS)** | **Sim** | Continua sendo a proteção central: o que é digitado é exibido como texto. |
| **CSP e cabeçalhos** | **Sim**, e ficaram **mais restritos** | Sem terceiros, sem conexões (`connect-src 'none'`), sem iframes. |
| **Privacidade** | **Sim**, e ficou **mais simples** | Os dados ficam só na memória da página até o visitante abrir o WhatsApp. |

**Conclusão:** não implementamos proteção só para parecer segura. O risco que sobra, spam diretamente no
WhatsApp do atendimento, está fora do alcance do site (veja `SEGURANCA.md`, §7).

## 4. LIMPEZA nos serviços externos (depende de você)

**Ordem importante:** primeiro **publique** esta versão; só depois faça a limpeza. Enquanto o site antigo estiver
no ar, ele ainda usa o EmailJS.

1. **EmailJS** *(importante)*: a chave pública, o service ID e o template ID antigos estiveram em arquivo
   público (e continuam no histórico do repositório). Depois do novo deploy, **apague o template**
   (`template_zsgwjb6`) e, de preferência, o serviço e/ou a conta, se não for usar mais. Assim o caminho antigo
   de envio direto pelo navegador deixa de funcionar de vez. (Se você chegou a gerar uma Private Key ali, apague-a.)
2. **Cloudflare**: se você já criou um widget do Turnstile, pode apagá-lo (não é mais usado).
3. **Netlify**: em Environment variables, apague as variáveis de um fluxo antigo, se tiverem sido criadas
   (`EMAILJS_*`, `TURNSTILE_*`, `RATE_LIMIT_SALT`, `ALLOWED_ORIGINS`, `QUOTA_*`). Se existir uma loja de Blobs
   chamada `triagem-cotas`, ela pode ser apagada.
4. **GitHub**: o histórico antigo contém os IDs do EmailJS (sem chave privada, até onde pude ver nos
   arquivos recebidos; o `.git` não veio no ZIP e não foi auditado). Apagar o template no passo 1 neutraliza o risco.
   Se algum dia você commitou uma chave privada de qualquer serviço, rotacione-a.
