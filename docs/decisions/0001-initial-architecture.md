# ADR 0001 - Arquitetura inicial

Status: Proposta, pendente de validação da equipe.

- Monorepo com pnpm Workspaces e Turborepo.
- Duas aplicações Next.js e uma API NestJS modular.
- PostgreSQL como banco principal.
- Isolamento de dados por loja.
- ORM, autenticação, armazenamento de imagens e versões a definir.

> Registro histórico, sucedido pelos ADRs [001](001-monorepo.md), [002](002-technology-stack.md), [003](003-multi-tenant.md) e [004](004-drizzle-orm.md).
