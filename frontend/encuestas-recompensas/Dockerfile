# Programado por Luis Andres.
# Node compila Angular. Nginx sirve los archivos que salen de la compilación.
FROM node:24-bookworm-slim AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# La imagen final copia los archivos compilados y los sirve con Nginx.
FROM nginx:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist/encuestas-recompensas/browser/ /usr/share/nginx/html/
