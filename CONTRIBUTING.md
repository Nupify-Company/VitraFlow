# Contribuindo

| Branch      | Uso                            |
| ----------- | ------------------------------ |
| `main`      | Produção                       |
| `develop`   | Integração                     |
| `feature/*` | Funcionalidades                |
| `fix/*`     | Correções                      |
| `chore/*`   | Configurações                  |
| `hotfix/*`  | Correções urgentes de produção |

Abra branches de trabalho a partir de `develop` e envie PRs para `develop`. Integre versões prontas em `main`. Abra hotfixes a partir de `main` e propague a correção para `develop` após a integração.

Use Conventional Commits em inglês.

- `feat(api): add product registration`
- `fix(storefront): validate selected size`
- `chore(infra): configure local database`

Execute as verificações relevantes do [README](README.md) e inclua SQL e metadados das migrações no mesmo PR. Preserve os arquivos de ambiente locais e mantenha segredos e artefatos gerados fora do Git.
