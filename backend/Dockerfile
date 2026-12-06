FROM node:22-bookworm-slim

WORKDIR /app

COPY package*.json ./

RUN npm ci --omit=dev

COPY . .

RUN mkdir -p uploads logs && chown -R node:node /app

USER node

EXPOSE 8081

CMD ["node", "server.js"]