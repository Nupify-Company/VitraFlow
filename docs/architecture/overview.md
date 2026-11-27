# Arquitetura

VitraFlow é um monólito modular distribuído no workspace em uma API REST e dois front-ends independentes. O PostgreSQL é acessado pela API. Os front-ends podem chamar a mesma API no navegador ou nos respectivos servidores Next.js.

```mermaid
flowchart LR
  Admin[Admin Next.js] --> API[API modular NestJS e Fastify]
  Vitrine[Vitrine Next.js] --> API
  API --> PostgreSQL[(PostgreSQL 17)]
```

A API usa prefixo `/api` e versionamento por URI. A versão inicial é `v1`. A configuração de HTTP é compartilhada com os testes E2E. O liveness mede a disponibilidade do processo e o readiness executa uma consulta no pool de conexões.

A loja é a unidade de isolamento do catálogo e do estoque. As FKs compostas restringem relações entre registros da mesma loja. Ao implementar módulos comerciais, filtre consultas por loja e verifique identidade e permissão do lojista no servidor. Consulte as [decisões arquiteturais](../decisions) e o [modelo de dados](../database/schema.md).
