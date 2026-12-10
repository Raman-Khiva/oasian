FROM node:24-bookworm-slim AS builder

WORKDIR /app

RUN npm install -g pnpm 

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./

COPY apps/api/package.json ./apps/api/package.json

RUN pnpm --filter api install --frozen-lockfile

RUN pnpm --filter @oasian/api build

RUN pnpm --filter @oasian/api deploy --prod --legacy /production

FROM node:24-bookworm-slim AS runner

WORKDIR /app

ENV NODE_ENV=production

COPY --from=builder --chown=node:node /production .

USER node

EXPOSE 4000

CMD ["node", "dist/index.js"]