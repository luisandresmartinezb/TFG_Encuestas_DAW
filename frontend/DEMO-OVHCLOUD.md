# Demo de Encuestados en OVHcloud

Para la presentación, un VPS-1 con Ubuntu LTS x86-64 y 4 GB de RAM basta para ejecutar Angular, Node.js y MongoDB con Docker Compose.

## Preparar el VPS

1. Crea el VPS en OVHcloud con tu clave pública SSH. En MobaXterm abre una sesión SSH con la IP del VPS, el usuario indicado por OVHcloud y tu clave privada.
2. Instala Docker Engine y Compose con la [guía de Docker para Ubuntu](https://docs.docker.com/engine/install/ubuntu/). Comprueba el acceso con `sudo docker compose version`.
3. Lleva al VPS una copia del repositorio con esta configuración, el frontend y el backend. Desde la raíz entra en `frontend` y crea el archivo de variables.

```bash
cd frontend
cp .env.example .env
chmod 600 .env
nano .env
```

Configura `ADMIN_EMAIL` y una `ADMIN_PASSWORD` propia de al menos 12 caracteres. Usa el resultado de `openssl rand -hex 24` como `MONGO_PASSWORD`. Mantén `REWARD_GOAL=8` o usa `10` si esa es la meta acordada. `SEED_DEMO=true` prepara 12 encuestas y dos recompensas.

```bash
sudo docker compose up -d --build
sudo docker compose ps
curl -fsS http://127.0.0.1:8080/api/health
```

La respuesta esperada es `{"ok":true}`. Si falla, consulta `sudo docker compose logs --tail=80 api mongo web`. MongoDB conserva los datos en el volumen `mongo-data`.

## Abrir la web y la base de datos desde Windows

En **Tunneling → New SSH tunnel** de MobaXterm, crea dos redirecciones locales al mismo VPS. En ambas, el servidor SSH es la IP pública del VPS, en el puerto 22, con tu usuario y clave.

| Uso | Puerto en tu PC | Destino desde el VPS |
|---|---:|---|
| Encuestados | 8080 | `127.0.0.1:8080` |
| MongoDB Compass | 27018 | `127.0.0.1:27017` |

Con los túneles activos, abre `http://localhost:8080` en el navegador. En MongoDB Compass introduce esta URI con tu contraseña de MongoDB.

```text
mongodb://encuestados:TU_CONTRASEÑA@127.0.0.1:27018/encuestados?authSource=admin&directConnection=true
```

Si el tribunal necesita abrir la web desde otros equipos, pon un proxy HTTPS delante del puerto 8080 y activa `COOKIE_SECURE=true`. La configuración inicial mantiene ambos servicios accesibles a través de SSH.

## Guion de presentación

1. Registra una cuenta de usuario. Abre otra sesión del navegador y entra con la cuenta de administrador.
2. Muestra cómo el administrador publica o pausa una encuesta y cambia el rol o el acceso de una cuenta.
3. Responde una encuesta con 0 o 1 estrella. El saldo se mantiene. Responde otra con 2 o 3 estrellas y confirma los 5 € en el panel.
4. Completa ocho encuestas con 4 o 5 estrellas y comentario para demostrar cómo se suma el cheque de 20 €. La demo considera válido un comentario con texto tras eliminar espacios.
5. Canjea el saldo por una recompensa y marca su entrega desde administración. Muestra el cambio en el historial y la persistencia en MongoDB.

Los importes representan saldo interno de la demo. La entrega de un producto o descuento la confirma el administrador.

## Ejecutar las pruebas

En `frontend/encuestas-recompensas`, ejecuta `npm ci` y luego `npm test`. Angular ejecuta las pruebas con **Vitest**. Usa `npm run test:watch` para repetirlas al guardar un archivo y pulsa **Ctrl+C** para salir.

Las pruebas del frontend simulan las respuestas de la API. Comprueban la sesión, las valoraciones, el saldo y los canjes. En `backend`, `npm test` comprueba las reglas de recompensas con el ejecutor de Node.js. Estas pruebas pueden ejecutarse sin arrancar Docker ni MongoDB.

## Desarrollar en el PC con Angular CLI

Con Docker Desktop abierto, configura el archivo `.env` de `frontend` como se indica arriba. Desde `frontend` ejecuta:

```powershell
docker compose -f compose.yaml -f compose.dev.yaml up -d --wait api
cd encuestas-recompensas
ng serve -o
```

Si no tienes `ng` como comando global, usa `npm start -- --open`. La web se abre en el puerto 4200 y Angular reenvía `/api` al puerto local 3000.
