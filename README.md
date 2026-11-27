# VitraFlow

Plataforma de catálogos digitais e estoque para múltiplas lojas. O primeiro catálogo é o da RN Imports, uma loja de calçados.

O monorepo usa pnpm Workspaces e Turborepo. Next.js 16, React e Tailwind CSS atendem os dois front-ends. A API REST usa NestJS 12, Fastify, Zod, class-validator, class-transformer e Swagger/OpenAPI. A persistência usa PostgreSQL 17, Drizzle ORM, Drizzle Kit e node-postgres. Vitest, Oxlint, ESLint, Prettier e GitHub Actions apoiam as verificações do projeto.

## Estrutura

| Caminho                    | Responsabilidade                                                     |
| -------------------------- | -------------------------------------------------------------------- |
| `apps/admin`               | Painel administrativo                                                |
| `apps/storefront`          | Vitrine pública                                                      |
| `apps/api`                 | API modular compartilhada, regras de negócio e persistência          |
| `packages`                 | Espaço para UI, tipos, cliente da API e configurações compartilhadas |
| `infra/docker/development` | Imagens de desenvolvimento e configuração de containers              |
| `docs`                     | Arquitetura, modelo de dados, ADRs e requisitos                      |
| `.github`                  | CI e templates de colaboração                                        |

## Pré-requisitos

- Node.js 24.15 ou superior na linha 24, usada no CI e no Docker. A linha 22 a partir de 22.22.3 também é compatível.
- pnpm 10.11.0 e Git.
- Docker e Docker Compose. Use Compose 2.32 ou superior para o fluxo Watch.

## Configuração local

Na raiz do monorepo, copie o exemplo para `.env` somente na primeira configuração. Em um workspace existente, acrescente as chaves que faltarem e preserve os valores em uso.

```bash
cp .env.example .env
pnpm install --frozen-lockfile
docker compose up -d --wait postgres
pnpm db:migrate
pnpm dev
```

| Variável                                            | Uso                                                                                                             |
| --------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD` | Banco e usuário do cluster de desenvolvimento. O PostgreSQL usa esses valores ao inicializar um volume vazio.   |
| `POSTGRES_PORT`                                     | Porta PostgreSQL publicada em loopback, padrão `5432`.                                                          |
| `DATABASE_URL`                                      | API e Drizzle na máquina, com PostgreSQL em `localhost:5432`.                                                   |
| `DOCKER_DATABASE_URL`                               | API em container, com PostgreSQL em `postgres:5432`.                                                            |
| `TEST_DATABASE_URL`, `TEST_POSTGRES_PORT`           | URL e porta do cluster separado de testes, padrão `5433`.                                                       |
| `NODE_ENV`, `HOST`, `PORT`                          | Modo da API, interface de escuta e porta local. Em container a API escuta em `0.0.0.0:3002`.                    |
| `API_PREFIX`, `API_VERSION`                         | Segmentos do caminho da API, padrões `api` e `1`.                                                               |
| `CORS_ORIGINS`                                      | Origens HTTP(S) exatas, separadas por vírgula. Uma lista vazia desativa CORS em execução local ou em container. |
| `STOREFRONT_PORT`, `ADMIN_PORT`, `API_PORT`         | Portas publicadas pelo Compose, padrões `3000`, `3001` e `3002`.                                                |

Codifique caracteres reservados de senhas na URL. Ajuste as URLs e origens em conjunto ao trocar uma porta. O Compose injeta `NEXT_PUBLIC_API_URL` para uso público no navegador, padrão `http://localhost:3002`, e `API_INTERNAL_URL` para uso no servidor Next.js, `http://api:3002` dentro da rede Docker. Na execução direta os front-ends alcançam a API por `http://localhost:3002`.

## Desenvolvimento com Docker

```bash
docker compose --profile app config --quiet
docker compose --profile app up -d --build
docker compose --profile app exec api pnpm db:migrate
docker compose --profile app ps
docker compose --profile app logs -f
```

Use `docker compose --profile app up --watch` para ativar sincronização e hot reload. O guia de infraestrutura detalha as regras de Watch e a preservação do volume. [Docker](infra/docker/README.md)

## Serviços e endpoints

| Serviço ou rota               | Endereço padrão                                 |
| ----------------------------- | ----------------------------------------------- |
| Storefront                    | `http://localhost:3000`                         |
| Admin                         | `http://localhost:3001`                         |
| API                           | `GET http://localhost:3002/api/v1`              |
| Liveness                      | `GET http://localhost:3002/api/v1/health`       |
| Readiness do PostgreSQL       | `GET http://localhost:3002/api/v1/health/ready` |
| Swagger em desenvolvimento    | `GET http://localhost:3002/docs`                |
| PostgreSQL de desenvolvimento | `localhost:5432`                                |
| PostgreSQL de testes          | `127.0.0.1:5433`                                |

O readiness executa `SELECT 1` pelo pool e retorna HTTP 503 se a consulta falhar. O liveness informa se a API responde. Aplique as migrações antes de desenvolver rotas que consultem tabelas.

## Migrações

```bash
pnpm db:generate --name descricao_da_mudanca
pnpm db:check
pnpm db:migrate
```

Revise e versione o SQL e os metadados em `apps/api/drizzle` juntos. Para bancos existentes, preserve as migrações aplicadas e investigue divergências antes de criar uma nova. O fluxo de migrações e as restrições estão documentados no modelo. [Modelo de dados](docs/database/schema.md)

## Testes e build

```bash
pnpm typecheck
pnpm lint
pnpm test
pnpm test:cov
docker compose --profile test up -d --wait postgres-test
pnpm db:migrate:test
pnpm test:e2e
pnpm build
```

Configure `TEST_DATABASE_URL` com o banco e o usuário `vitraflow_test` em loopback. A suíte confirma essas identidades no servidor antes de escrever, aplica as migrações versionadas e reverte as transações de fixtures. O serviço de testes usa armazenamento temporário. O CI provisiona um PostgreSQL vazio e executa as verificações em pushes e PRs para `main` e `develop`.

## Troubleshooting

- **Readiness 503**. Verifique o healthcheck e a porta do PostgreSQL com `docker compose ps`. Confira a URL apropriada para host ou container.
- **Falha de autenticação após mudar o `.env`**. Um volume já inicializado mantém as credenciais existentes. Confira a configuração do banco antes de alterar usuários ou senhas.
- **Porta ocupada**. Ajuste a porta do serviço que está em conflito e as URLs dependentes.
- **Falha nos testes de integração**. Confira se o serviço `postgres-test` está saudável e se a URL aponta para a porta publicada do cluster de testes.
- **Build Next.js em ambiente restrito**. O Turbopack usa uma porta interna de loopback para processar CSS. Os layouts usam `next/font/google`, que precisa acessar os arquivos das fontes Geist durante o build.

## Contribuição

Abra PRs pequenos usando o [fluxo de contribuição](CONTRIBUTING.md). Consulte a [arquitetura](docs/architecture/overview.md), as [decisões registradas](docs/decisions) e os [requisitos do MVP](docs/requirements/mvp.md).

Software proprietário. Todos os direitos reservados.
