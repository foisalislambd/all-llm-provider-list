# Build from the repository root so the catalog snapshot can be bundled:
#   docker build -t all-llm-provider-list-mcp -f mcp/Dockerfile .
#   docker run -i --rm all-llm-provider-list-mcp                          # stdio
#   docker run --rm -p 3333:3333 all-llm-provider-list-mcp --http --host 0.0.0.0
FROM node:20-alpine AS build
WORKDIR /app/mcp
COPY mcp/package.json mcp/package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY mcp/ ./
COPY data/providers.json data/static_models.json data/models.json /app/data/
RUN npm run build && npm prune --omit=dev

FROM node:20-alpine
WORKDIR /app
ENV NODE_ENV=production \
    LLM_PROVIDERS_CACHE_DIR=/tmp/llm-providers-cache
COPY --from=build /app/mcp/package.json ./package.json
COPY --from=build /app/mcp/node_modules ./node_modules
COPY --from=build /app/mcp/dist ./dist
COPY --from=build /app/mcp/snapshot ./snapshot
USER node
EXPOSE 3333
ENTRYPOINT ["node", "dist/index.js"]
