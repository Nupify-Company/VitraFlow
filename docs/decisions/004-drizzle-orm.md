# ADR 004 — Drizzle ORM e migrações versionadas

**Status** Aceito para a fundação técnica.

**Contexto** A API precisa preservar constraints SQL compostas, checks e índices parciais com tipagem em TypeScript.

**Decisão** Usar Drizzle ORM com node-postgres e pool de conexões no NestJS. Usar Drizzle Kit para gerar e verificar migrações SQL e metadados versionados.

**Consequências** Cada mudança de schema passa por revisão do SQL e validação em PostgreSQL exclusivo de testes. Bancos existentes recebem migrações incrementais. Consultas de estoque e escrita de histórico deverão usar a mesma transação.
