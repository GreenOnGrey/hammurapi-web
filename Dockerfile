# Hammurapi web: React SPA on nginx (no root, port 8080).
#   API_BASE_URL: the API address in /config.json (empty means the same origin);
#   API_UPSTREAM: if set, nginx proxies /api, /admin/api, /hooks to this
#                 address (docker compose); without it only static files are served, and
#                 the API is on a domain of its own (Kubernetes, FTR.HMR.INFRA-0002).
FROM mirror.gcr.io/library/node:24-alpine AS build
WORKDIR /src
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
RUN npm run build

FROM mirror.gcr.io/nginxinc/nginx-unprivileged:1.29-alpine AS release
ARG VERSION=dev
USER root
RUN apk upgrade --no-cache
COPY deploy/proxy.conf.template deploy/static.conf.template /etc/nginx/hammurapi/
COPY --chmod=0755 deploy/05-hammurapi-config.sh /docker-entrypoint.d/05-hammurapi-config.sh
COPY --from=build /src/dist /usr/share/nginx/html
# The entrypoint writes config.json and picks the nginx template as the user nginx (101).
RUN mkdir -p /etc/nginx/templates && chown -R 101:101 /usr/share/nginx/html /etc/nginx/templates
LABEL org.opencontainers.image.title="hammurapi-web" \
      org.opencontainers.image.version="${VERSION}" \
      org.opencontainers.image.source="https://github.com/GreenOnGrey/hammurapi-web"
USER 101:101
EXPOSE 8080
