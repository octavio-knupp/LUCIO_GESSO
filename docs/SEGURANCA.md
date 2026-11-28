# Segurança e publicação

O Astro gera somente arquivos estáticos em `dist/`. O Netlify publica essa pasta com os cabeçalhos definidos em `netlify.toml`. Consulte [o README](../README.md) para os comandos.

- A triagem guarda as respostas em memória. Encerrar a conversa ou recarregar a página descarta as respostas.
- O resumo usa nós de texto. Os campos também passam pelas regras de qualidade em `src/lib/triagem-validacao.ts`.
- O módulo `src/lib/triagem-whatsapp.ts` monta o link para um destino fixo e codifica o texto como parâmetro. O visitante confirma o envio no WhatsApp.
- A CSP restringe scripts, estilos e imagens ao próprio site. Os arquivos compilados ficam externos para respeitar essa política.
- A página de privacidade fica em `src/pages/privacidade.astro`. Confira os dados de contato e as práticas de atendimento antes de publicar.
- Depois do deploy, valide os cabeçalhos e arquivos públicos com `npm run verify:prod -- https://seu-site.netlify.app`. Confirme a abertura do WhatsApp no celular.
