# ADR 001 — Monorepo e monólito modular

**Status** Aceito para a fundação técnica.

**Contexto** A vitrine pública e o painel administrativo têm ciclos de interface independentes e compartilham regras de catálogo e estoque.

**Decisão** Manter dois aplicativos Next.js e uma única API REST modular no mesmo repositório. Usar pnpm Workspaces e Turborepo para coordenar dependências e tarefas.

**Consequências** Os front-ends podem evoluir separadamente com um contrato de API comum. Regras e transações de estoque permanecem na API. Os pacotes compartilhados serão preenchidos quando surgirem consumidores concretos.
