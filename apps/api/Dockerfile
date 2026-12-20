FROM node:22-bookworm-slim

WORKDIR /app

COPY . .

RUN npm ci

RUN npm run build --workspace @peeer/api

EXPOSE 3001

CMD ["npm", "run", "start:api"]