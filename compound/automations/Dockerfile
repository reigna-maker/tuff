# Compound Automations (compound/automations/README.md). No packages: Node alone.
FROM node:22-alpine
WORKDIR /app
COPY api.mjs rules.mjs slack.mjs main.mjs rules.json ./
USER node
CMD ["node", "main.mjs"]
