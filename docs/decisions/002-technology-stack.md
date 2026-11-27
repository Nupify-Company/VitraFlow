# ADR 002 — Stack tecnológica

**Status** Aceito para a fundação técnica.

**Contexto** A equipe precisa de ferramentas consistentes nos três aplicativos e de builds reproduzíveis.

**Decisão** Usar TypeScript, Node.js, Next.js 16 com React e Tailwind CSS, NestJS 12 com Fastify e PostgreSQL 17. Usar Zod para ambiente, class-validator e class-transformer para DTOs, e Swagger em desenvolvimento. Usar Vitest, Oxlint na API, ESLint nos front-ends e Prettier para formatação.

**Consequências** O lockfile rege as versões instaladas. O CI roda com pnpm 10.11.0 e Node.js 24 em cada execução. ESM e os imports relativos `.js` são convenções da API.
