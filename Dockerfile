FROM node:24-alpine3.21 AS frontend
WORKDIR /app

RUN npm install -g pnpm@12.30.1

COPY package.json pnpm-workspace.yaml pnpm-lock.yaml .npmrc tsconfig.base.json ./
COPY packages ./packages
COPY apps/browser ./apps/browser

RUN pnpm install --frozen-lockfile --filter nanokvm --filter @nanokvm/browser...
RUN pnpm build

FROM nginx:1.29.1-alpine

RUN apk add tzdata

COPY nginx.conf /etc/nginx/nginx.conf
COPY --from=frontend /app/apps/browser/dist /usr/share/nginx/html
EXPOSE 80
ENTRYPOINT ["nginx", "-g", "daemon off;"]
