FROM node:22-alpine AS base

FROM base AS installer
WORKDIR /app
COPY ./dist-server ./dist-server
COPY ./migrations ./migrations
COPY ./dist ./dist
COPY ./data ./data
WORKDIR /app/dist-server
RUN npm install --omit=dev && npm cache clean --force

FROM base AS runner
WORKDIR /app
RUN addgroup --system --gid 1001 nodejs 
RUN adduser --system --uid 1001 wdtool
USER wdtool

EXPOSE 3001
COPY --from=installer --chown=wdtool:nodejs /app/migrations ./app/migrations
COPY --from=installer --chown=wdtool:nodejs /app/dist ./app/dist
COPY --from=installer --chown=wdtool:nodejs /app/dist-server ./app/dist-server
COPY --from=installer --chown=wdtool:nodejs /app/data ./app/data

CMD ["node", "app/dist-server/server.js"]
