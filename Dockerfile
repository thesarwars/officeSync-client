# Stage 1: Dependencies
FROM node:22-alpine AS deps
RUN npm install -g pnpm
WORKDIR /app
COPY package.json pnpm-lock.yaml ./
RUN pnpm install

# Stage 2: Build
FROM node:22-alpine AS builder
RUN npm install -g pnpm
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN pnpm build

# Stage 3: Production
FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production

RUN addgroup --system --gid 1001 officesync && \
    adduser --system --uid 1001 osclient

COPY --from=builder /app/public ./public
COPY --from=builder --chown=osclient:officesync /app/.next/standalone ./
COPY --from=builder --chown=osclient:officesync /app/.next/static ./.next/static

USER osclient
EXPOSE 3000
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

CMD ["node", "server.js"]
