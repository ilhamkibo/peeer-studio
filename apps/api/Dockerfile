FROM node:22-bookworm-slim AS base

WORKDIR /app

RUN apt-get update \
    && apt-get install -y --no-install-recommends openssl \
    && rm -rf /var/lib/apt/lists/*

FROM base AS builder

COPY package.json package-lock.json ./

COPY apps/api/package.json ./apps/api/
COPY apps/web/package.json ./apps/web/
COPY apps/admin/package.json ./apps/admin/
COPY packages/shared/package.json ./packages/shared/

RUN npm ci \
    --workspace=@peeer/api \
    --workspace=@peeer/shared

COPY apps/api ./apps/api
COPY packages/shared ./packages/shared

RUN npm run build --workspace @peeer/api

FROM base AS prod-deps

COPY package.json package-lock.json ./

COPY apps/api/package.json ./apps/api/
COPY apps/web/package.json ./apps/web/
COPY apps/admin/package.json ./apps/admin/
COPY packages/shared/package.json ./packages/shared/

RUN npm ci \
    --omit=dev \
    --workspace=@peeer/api \
    --workspace=@peeer/shared

FROM base AS runner

ENV NODE_ENV=production

COPY --from=prod-deps /app/package.json ./package.json
COPY --from=prod-deps /app/node_modules ./node_modules
COPY --from=prod-deps /app/apps/api ./apps/api
COPY --from=prod-deps /app/packages/shared ./packages/shared

COPY --from=builder /app/apps/api/dist ./apps/api/dist
COPY --from=builder /app/packages/shared/src ./packages/shared/src

USER node

EXPOSE 3001

CMD ["node", "apps/api/dist/main.js"]