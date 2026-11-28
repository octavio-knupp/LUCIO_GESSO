# Lucio Gesso

Site institucional da Lucio Gesso, prestadora de serviços de gesso e drywall em Curitiba e região. Reúne os serviços, uma galeria de trabalhos e dois caminhos para solicitar orçamento pelo WhatsApp. O visitante pode abrir uma conversa diretamente ou preencher a triagem para levar uma mensagem pronta e confirmar o envio no aplicativo.

O projeto usa **Astro, TypeScript e CSS**. As páginas são geradas como arquivos estáticos. O site dispensa banco de dados, funções de servidor e arquivo `.env`.

## Rodar localmente

Com o **Node.js 24** instalado, execute na raiz do projeto.

```sh
npm ci
npm run dev
```

Abra `http://localhost:4321` ou o endereço informado no terminal. No PowerShell, use `npm.cmd` caso a política do Windows bloqueie `npm.ps1`.

## Editar conteúdo e aparência

| Para alterar | Arquivo ou pasta |
| --- | --- |
| WhatsApp, Instagram, região e contato de privacidade | [src/content/site.ts](src/content/site.ts) |
| Serviços exibidos e opções da triagem | [src/content/servicos.ts](src/content/servicos.ts) |
| Ordem, textos alternativos e dimensões das fotos da galeria | [src/content/fotos.ts](src/content/fotos.ts) |
| Texto e estrutura das seções da página inicial | [src/components/](src/components/) |
| Política de privacidade | [src/pages/privacidade.astro](src/pages/privacidade.astro) |
| Menu, carrossel e triagem | [src/client/](src/client/) |
| Validação e montagem da mensagem do WhatsApp | [src/lib/](src/lib/) |
| Estilos, cores e ajustes para celular | [src/styles/](src/styles/) |

Para adicionar uma foto à galeria, coloque o arquivo WebP em [public/assets/IMG/](public/assets/IMG/) e adicione uma entrada em `fotos.ts` com o caminho, o texto alternativo e as dimensões. Ao alterar o número do WhatsApp em `site.ts`, use somente dígitos, incluindo DDI e DDD.

## Build e testes

| Comando | O que faz |
| --- | --- |
| `npm run check` | Verifica os tipos do Astro e do TypeScript. |
| `npm run lint` | Verifica o código com ESLint. |
| `npm test` | Executa testes unitários de validação e montagem da mensagem. |
| `npm run test:e2e` | Gera o build e testa o site no navegador. |
| `npm run build` | Gera o site estático em `dist/`. |
| `npm run preview` | Abre uma prévia local do último build. |

Para os testes de navegador, instale o Chromium com `npx playwright-core install chromium` ou defina `CHROMIUM_PATH` com o caminho do executável do Chrome instalado. Os testes interceptam a navegação da triagem para validar o link sem enviar mensagens.

## Publicar no Netlify

1. Use o projeto existente no Netlify, conectado ao repositório do GitHub. Confirme que a branch de produção é a `main` e que a pasta base é a raiz do repositório.
2. O [netlify.toml](netlify.toml) define Node.js 24, o comando `npm run build`, a pasta de publicação `dist` e os cabeçalhos de segurança. Nenhum segredo ou arquivo `.env` é necessário.
3. Após o deploy da `main`, execute `npm run verify:prod -- https://seu-site.netlify.app` com a URL publicada. Depois, confira em um celular se o botão direto e a triagem abrem a conversa certa.

Os detalhes sobre o tratamento das respostas e os cabeçalhos estão no [guia de segurança](docs/SEGURANCA.md).

## Créditos

Ícones do Font Awesome Free 6.6.0 (CC BY 4.0) em [public/assets/icons.svg](public/assets/icons.svg).
