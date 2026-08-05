# syntax=docker/dockerfile:1

# Version figée, jamais `lts` ni `22`. Une image qui se met à jour toute seule
# casse toute seule, un matin, sans que rien n'ait changé dans le dépôt.
ARG NODE=node:22.23-alpine

# ─── Dépendances ──────────────────────────────────────────────────────────────
FROM ${NODE} AS deps
WORKDIR /app

# libc6-compat : sharp embarque des binaires précompilés liés à la glibc, et
# Alpine tourne sur musl. Sans cette couche, l'image se construit sans une
# plainte et le premier envoi de photo échoue à l'exécution.
RUN apk add --no-cache libc6-compat

RUN corepack enable
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile

# ─── Construction ─────────────────────────────────────────────────────────────
FROM ${NODE} AS build
WORKDIR /app
RUN apk add --no-cache libc6-compat
RUN corepack enable

COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Une valeur de remplissage, uniquement pour que la configuration se charge
# pendant la construction. Le vrai secret arrive par l'environnement à
# l'exécution, et il n'entre dans aucune couche de l'image.
ENV PAYLOAD_SECRET=construction
ENV NEXT_TELEMETRY_DISABLED=1

# Aucune base de données n'écoute ici. Les pages publiques sont écrites pour
# le supporter : la requête échoue, la liste est vide, la construction passe.
RUN pnpm build

# ─── Exécution ────────────────────────────────────────────────────────────────
FROM ${NODE} AS runtime
WORKDIR /app

RUN apk add --no-cache libc6-compat
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

# Le serveur ne tourne pas en root. Il écrit dans `media`, et un processus qui
# écrit sur un volume monté est le premier endroit où regarder après une
# compromission.
RUN addgroup -g 1001 -S nodejs && adduser -u 1001 -S nextjs -G nodejs

COPY --from=build --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=build --chown=nextjs:nodejs /app/.next/static ./.next/static

# `public` n'est pas embarqué par la sortie autonome, il faut le copier à la
# main. Sans cette ligne, l'image d'ouverture et celles de la page atelier
# répondent 404 dans le conteneur, alors que tout est correct en développement.
COPY --from=build --chown=nextjs:nodejs /app/public ./public

# Les images du jeu d'exemple. Le suivi de fichiers de Next ne les voit pas :
# elles sont lues par un chemin calculé à l'exécution, pas importées.
COPY --from=build --chown=nextjs:nodejs /app/exemple ./exemple

RUN mkdir -p /app/media && chown -R nextjs:nodejs /app/media
VOLUME ["/app/media"]

USER nextjs
EXPOSE 3000

# Le serveur autonome écrit par Next. Ni `next start`, ni pnpm : le paquet
# n'est pas installé dans cette étape, et c'est tout l'intérêt.
CMD ["node", "server.js"]
