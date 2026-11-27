# Development image. Build context must be the monorepo root.
FROM node:24-bookworm-slim
RUN apt-get update && apt-get install -y --no-install-recommends ca-certificates && rm -rf /var/lib/apt/lists/*
RUN corepack enable && corepack prepare pnpm@10.11.0 --activate
WORKDIR /workspace
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/admin/package.json apps/admin/
COPY apps/api/package.json apps/api/
COPY apps/storefront/package.json apps/storefront/
COPY packages/ packages/
RUN --mount=type=cache,target=/root/.local/share/pnpm/store,sharing=locked pnpm install --frozen-lockfile --prefer-offline
COPY . .
WORKDIR /workspace/apps/api
EXPOSE 3002
CMD ["node", "node_modules/@nestjs/cli/bin/nest.js", "start", "--watch", "--no-shell"]
