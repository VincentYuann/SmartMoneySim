FROM node:22-bookworm-slim

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

# Install Playwright Chromium + OS deps (supports linux/arm64 and linux/amd64)
RUN npx playwright-core install chromium --with-deps \
 && apt-get update \
 && apt-get install -y --no-install-recommends xvfb x11vnc novnc websockify \
 && rm -rf /var/lib/apt/lists/*

COPY tsconfig.json tsconfig.client.json vite.config.ts index.html ./
COPY client ./client
COPY src ./src
COPY docker/entrypoint.sh /usr/local/bin/entrypoint.sh
RUN sed -i 's/\r$//' /usr/local/bin/entrypoint.sh && chmod +x /usr/local/bin/entrypoint.sh

# Build React/Vite frontend into dist/client
RUN npm run build

ENV NODE_ENV=production
ENV HOST=0.0.0.0
ENV PORT=5173
ENV CLIENT_PORT=5173
ENV SERVE_STATIC=true
ENV PLAYWRIGHT_HEADLESS=false
ENV ENABLE_NOVNC=true
ENV DISPLAY=:99
ENV NOVNC_PORT=6080
ENV DATA_DIR=/app/data
ENV XDG_CONFIG_HOME=/root/.config
ENV NODE_OPTIONS=--max-old-space-size=1024

EXPOSE 5173 6080

ENTRYPOINT ["/usr/local/bin/entrypoint.sh"]
