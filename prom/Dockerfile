FROM node:24.22.3

WORKDIR /app

COPY package.json yarn.lock .yarnrc.yml prom/server.js ./
COPY .yarn ./.yarn

EXPOSE 8080

RUN corepack enable && \
    corepack prepare yarn@4.5.3 --activate && \
    yarn install --immutable

CMD ["node", "server.js"]





