# ============================================
# Stage 1: Builder - Build de l'application
# ============================================
FROM node:20-alpine AS builder

# Installer les dépendances système nécessaires (certaines deps natives)
RUN apk add --no-cache libc6-compat

# Activer pnpm via corepack (inclus dans Node 20+)
RUN corepack enable && corepack prepare pnpm@10 --activate

# Définir le répertoire de travail
WORKDIR /app

# Copier les fichiers de lockfile en premier pour profiter du cache Docker
COPY package.json pnpm-lock.yaml ./

# Installation reproductible (échoue si le lockfile est désynchronisé)
RUN pnpm install --frozen-lockfile

# Copier le reste des sources (filtrées par .dockerignore)
COPY . .

# Build de production
ARG VITE_API_URL
ARG VITE_SITE_URL
ARG VITE_PAYMENT_ENV=sandbox
ARG VITE_NOINDEX=true
ARG VITE_GTM_CONTAINER_ID
ENV VITE_API_URL=$VITE_API_URL \
    VITE_SITE_URL=$VITE_SITE_URL \
    VITE_PAYMENT_ENV=$VITE_PAYMENT_ENV \
    VITE_NOINDEX=$VITE_NOINDEX \
    VITE_GTM_CONTAINER_ID=$VITE_GTM_CONTAINER_ID
RUN test -n "$VITE_API_URL"
RUN pnpm build

# ============================================
# Stage 2: Runtime - Serveur web léger (nginx)
# ============================================
FROM nginx:alpine AS runtime

# Installer les outils nécessaires pour le healthcheck
RUN apk add --no-cache \
    curl \
    && rm -rf /var/cache/apk/*

# Créer un utilisateur non-root pour la sécurité
RUN addgroup -g 1000 jeffrey && \
    adduser -D -u 1000 -G jeffrey jeffrey

# Copier les fichiers buildés depuis le stage builder
COPY --from=builder --chown=jeffrey:jeffrey /app/dist /usr/share/nginx/html

# Créer un fichier de configuration nginx optimisé pour SPA
# (port 8080 car nginx tourne en non-root et ne peut pas binder < 1024)
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Configuration nginx pour tourner en non-root :
#  - PID file dans /tmp (jeffrey a les droits)
#  - directive `user` retirée (warnings sinon, et inutile pour non-root)
#  - conf.d writable (l'entrypoint nginx modifie default.conf pour IPv6)
RUN sed -i 's|^pid .*|pid /tmp/nginx.pid;|' /etc/nginx/nginx.conf \
    && sed -i 's|^user .*|# user removed (running as non-root);|' /etc/nginx/nginx.conf \
    && mkdir -p /var/log/nginx /var/cache/nginx \
    && chown -R jeffrey:jeffrey \
        /usr/share/nginx/html \
        /var/log/nginx \
        /var/cache/nginx \
        /etc/nginx/conf.d

# Passer à l'utilisateur non-root
USER jeffrey

# Exposer le port (nginx en mode non-root nécessite un port > 1024)
EXPOSE 8080

# Commande de démarrage
CMD ["nginx", "-g", "daemon off;"]
