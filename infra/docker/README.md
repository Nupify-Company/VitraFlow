# Docker de desenvolvimento

O Compose na raiz usa `postgres:17` e três imagens de desenvolvimento Node.js 24 com pnpm 10.11.0. Consulte os comandos de inicialização e as variáveis no [README da raiz](../../README.md).

As portas são publicadas em loopback. O Compose aguarda o PostgreSQL antes de iniciar a API e aguarda o readiness da API antes de iniciar os front-ends. O volume `postgres_data` preserva o banco de desenvolvimento. O serviço `postgres-test` usa armazenamento temporário separado.

`docker compose --profile app up --watch` sincroniza as fontes de cada aplicação, os assets públicos e os pacotes compartilhados. Os processos Nest e Next recarregam o código. Mudanças nos manifests, lockfile, Dockerfiles ou configurações das aplicações acionam rebuild. Ao adicionar um pacote ao workspace ou alterá-lo, atualize e versione o lockfile. Para alterar variáveis do Compose, execute novamente `docker compose --profile app up -d`.

Use `docker compose --profile app stop` para parar os serviços preservando o banco. Para trabalhar com menor consumo de recursos, inicialize somente `postgres` e execute os aplicativos com `pnpm dev` na máquina.
