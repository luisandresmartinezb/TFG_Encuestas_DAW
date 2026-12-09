# Programado por Luis Andres.
# Instala las dependencias y ejecuta la API con un usuario sin privilegios.
FROM node:24-bookworm-slim
WORKDIR /app
COPY package*.json ./
# El lockfile fija las versiones. La imagen instala las dependencias necesarias para ejecutar el servicio.
RUN npm ci --omit=dev
COPY server.js rewards.js seed.js surveys.js ./
USER node
CMD ["npm", "start"]
