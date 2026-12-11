# ---------- Stage 1: build the static files ----------
FROM node:24-alpine AS build

WORKDIR /app

# Copy the package files first, so the install layer is cached.
COPY package.json package-lock.json ./
RUN npm ci

COPY . .

# The API address is baked into the build. "/api" means "same address as the site".
ARG VITE_API_URL=/api
ENV VITE_API_URL=$VITE_API_URL
RUN npm run build


# ---------- Stage 2: serve the files with Nginx (non-root) ----------
FROM nginxinc/nginx-unprivileged:stable-alpine

# Install the latest Alpine security patches. The base image can lag behind.
USER root
RUN apk upgrade --no-cache
USER nginx

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
CMD wget -qO- http://127.0.0.1:8080/healthz || exit 1