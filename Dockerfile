FROM node:24-alpine3.21 AS frontend
WORKDIR /app/browser

RUN npm install -g pnpm@10.28.0

COPY browser/package.json browser/pnpm-lock.yaml browser/pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile

COPY browser .
RUN pnpm build

FROM nginx:1.29.1-alpine

RUN apk add tzdata

COPY nginx.conf /etc/nginx/nginx.conf
COPY --from=frontend /app/browser/dist /usr/share/nginx/html
EXPOSE 80
ENTRYPOINT ["nginx", "-g", "daemon off;"]
