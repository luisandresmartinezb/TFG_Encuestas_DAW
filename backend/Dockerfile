FROM node:24-bookworm-slim
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY server.js rewards.js seed.js ./
USER node
CMD ["npm", "start"]
