# The image of the site (ADR 0005): the pages that `npm run build` wrote in `dist`, and nginx to serve them. It builds
# nothing: what goes in it is what the checks have just looked at. It is the same for every CPU, so the CI builds it for
# amd64 and arm64 without emulating either. To try it on this machine: `npm run e2e`, or
#
#   npm run build && docker compose --file compose.yaml --file compose.local.yaml up --build

# nginx, stable branch, set up to run as a user without privileges; pinned by the digest of its multi-platform index.
FROM nginxinc/nginx-unprivileged:1.30.6-alpine-slim@sha256:5d8bb9437d74a600ec5dbf90c035451c724dc33eac8d3a71078f6f8612c345f6
COPY nginx/site.conf /etc/nginx/conf.d/default.conf
COPY dist /srv/site
EXPOSE 8080
# Healthy when the page answers.
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD ["wget", "--quiet", "--spider", "http://127.0.0.1:8080/"]
# nginx itself, without the scripts of the base image, which rewrite its configuration at start: here nothing can.
ENTRYPOINT ["nginx", "-g", "daemon off;"]
