ARG NODE_VERSION=26.13.0

FROM node:${NODE_VERSION}-alpine AS base

ARG PNPM_VERSION=12.23.0

RUN npm install --global pnpm@${PNPM_VERSION}

FROM base AS packages-build

WORKDIR /app

COPY pnpm-workspace.yaml package.json pnpm-lock.yaml ./
COPY packages ./packages
RUN pnpm install --frozen-lockfile --filter @4gaboards/*...
RUN pnpm packages:build

FROM base AS server-dependencies

WORKDIR /app

COPY pnpm-workspace.yaml package.json pnpm-lock.yaml ./
COPY server/package.json server/package.json
COPY --from=packages-build /app/packages ./packages
RUN pnpm install --frozen-lockfile --filter server... --prod
RUN pnpm deploy --filter server --prod --config.inject-workspace-packages=true output

FROM base AS client

WORKDIR /app

COPY pnpm-workspace.yaml package.json pnpm-lock.yaml ./
COPY client/package.json client/package.json
COPY --from=packages-build /app/packages ./packages
RUN pnpm install --frozen-lockfile --filter client... --prod

COPY client ./client
RUN DISABLE_ESLINT_PLUGIN=true pnpm client:build

FROM node:${NODE_VERSION}-alpine

RUN apk -U upgrade
RUN apk add --no-cache bash ffmpeg poppler-utils shadow su-exec

USER node
WORKDIR /app

COPY --chown=node:node --chmod=775 start.sh .
COPY --chown=node:node server .

RUN mv .env.sample .env

COPY --from=server-dependencies --chown=node:node /app/output/node_modules node_modules

COPY --from=client --chown=node:node /app/client/build public
COPY --from=client --chown=node:node /app/client/build/index.html views/index.ejs

VOLUME /app/public/user-avatars
VOLUME /app/public/project-background-images
VOLUME /app/private/attachments

HEALTHCHECK --interval=5s --timeout=5s --start-period=5s --retries=50 CMD wget -q --spider http://localhost:1337 || exit 1
EXPOSE 1337
CMD ["./start.sh"]
