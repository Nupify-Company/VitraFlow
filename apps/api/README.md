# VitraFlow API

API REST NestJS com Fastify. `src/configure-app.ts` configura a execução e a suíte HTTP. `src/database/schema/index.ts` é a entrada do Drizzle ORM e do Drizzle Kit. As migrações versionadas ficam em `drizzle/`.

O [README do monorepo](../../README.md) descreve configuração, endpoints e testes. Após compilar, `pnpm start:prod` executa `dist/main.js` como ESM. Configure `NODE_ENV=production` e `DATABASE_URL` no ambiente de execução.
