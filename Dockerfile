# syntax=docker/dockerfile:1

# ---- Cài thư viện ----
FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json prisma.config.ts ./
COPY prisma ./prisma
RUN npm ci

# ---- Môi trường dev (docker compose dùng stage này) ----
FROM deps AS dev
ENV NODE_ENV=development
ENV NEXT_TELEMETRY_DISABLED=1
COPY . .
EXPOSE 3000
CMD ["sh", "-c", "npx prisma generate && npx prisma migrate deploy && npm run dev -- --hostname 0.0.0.0"]

# ---- Build bản production ----
FROM deps AS builder
ENV NEXT_TELEMETRY_DISABLED=1
# Biến giả lúc build (các trang đọc CSDL đều nằm trong <Suspense>); khi chạy thật phải truyền lại qua `docker run -e`
ARG DATABASE_URL=postgresql://ci:ci@localhost:5432/ci
ARG SESSION_SECRET=ci-secret-key-for-github-actions-0123456789abcdef
ENV DATABASE_URL=$DATABASE_URL
ENV SESSION_SECRET=$SESSION_SECRET
COPY . .
RUN npx prisma generate && npm run build

# ---- Chạy production (image nhỏ gọn) ----
FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME=0.0.0.0
RUN addgroup -S nodejs -g 1001 && adduser -S nextjs -u 1001 -G nodejs
COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
USER nextjs
EXPOSE 3000
CMD ["node", "server.js"]
