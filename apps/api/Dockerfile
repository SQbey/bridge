FROM node:20-alpine AS base
WORKDIR /app

COPY package.json package-lock.json* ./
COPY apps/api/package.json apps/api/package.json
RUN npm install --workspace apps/api --include-workspace-root

COPY apps/api apps/api
RUN npm run db:generate --workspace apps/api
RUN npm run build --workspace apps/api

EXPOSE 4000
CMD ["sh", "-c", "npm run db:migrate:deploy --workspace apps/api && npm run start --workspace apps/api"]
