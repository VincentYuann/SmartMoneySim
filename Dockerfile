# Stage 1: Build Vite frontend and compile TypeScript backend
FROM node:22-bookworm-slim AS builder

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY tsconfig.json tsconfig.client.json vite.config.ts index.html ./
COPY public ./public
COPY client ./client
COPY src ./src

RUN ./node_modules/.bin/vite build \
 && ./node_modules/.bin/tsc -p tsconfig.json --noEmit false --outDir dist/server --rootDir src

# Stage 2: Lean production image (no Vite, TypeScript, Vitest, tsx, or devDependencies)
FROM node:22-bookworm-slim AS runner

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --omit=dev \
 && ./node_modules/.bin/playwright-core install chromium --with-deps \
 && npm cache clean --force \
 && rm -rf /var/lib/apt/lists/*

COPY --from=builder /app/dist/client ./dist/client
COPY --from=builder /app/dist/server ./dist/server
COPY docker/entrypoint.sh /usr/local/bin/entrypoint.sh
RUN sed -i 's/\r$//' /usr/local/bin/entrypoint.sh && chmod +x /usr/local/bin/entrypoint.sh

ENV NODE_ENV=production
ENV HOST=0.0.0.0
ENV PORT=5173
ENV CLIENT_PORT=5173
ENV SERVE_STATIC=true
ENV PLAYWRIGHT_HEADLESS=true
ENV DATA_DIR=/app/data
ENV XDG_CONFIG_HOME=/root/.config
ENV NODE_OPTIONS=--max-old-space-size=1024

EXPOSE 5173

ENTRYPOINT ["/usr/local/bin/entrypoint.sh"]
