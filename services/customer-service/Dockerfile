FROM node:18-alpine

WORKDIR /app

COPY package*.json ./

RUN npm ci --omit=dev

RUN mkdir -p logs

COPY . .

EXPOSE 3000

CMD ["node", "server.js"]