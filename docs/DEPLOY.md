# Guía de deploy — Voltia PM

Deploy del sistema a producción (VPS con Docker Compose). El deploy en sí se
ejecuta en un turno aparte; este documento es el runbook para hacerlo sin
depender de nadie. Runbook de emergencia: [ROLLBACK.md](ROLLBACK.md).

## 1. Prerequisitos en el VPS

- Ubuntu 24.04 (o similar), acceso SSH con sudo.
- **Docker** + **Docker Compose v2** (`docker compose version`).
- **Caddy** (o el reverse proxy elegido) para TLS + subdominios. El compose de
  prod **no** expone puertos al host público: publica en `127.0.0.1:4000`
  (server) y `127.0.0.1:5173` (client), y Caddy proxea internamente.
  El client de producción es la aplicación **compilada** servida por nginx
  (`client/Dockerfile.prod` + `client/nginx.conf`); `VITE_API_URL` se fija al
  compilar (build arg desde `BASE_URL`). El `client/Dockerfile` común levanta el
  servidor de desarrollo de Vite y es solo para desarrollo.
- Git configurado con acceso al repo.
- Espacio en disco para el volumen `voltia_storage` (uploads) y `postgres_data`.

## 2. Variables de entorno de producción

Copiar `.env.example` a `.env` en la raíz y completar. Claves críticas:

| Variable | Qué es |
|---|---|
| `POSTGRES_USER` / `POSTGRES_PASSWORD` / `POSTGRES_DB` | credenciales de la DB (las usa el compose de prod) |
| `DATABASE_URL` | `postgresql://USER:PASS@postgres:5432/DB` (host `postgres` = servicio) |
| `JWT_SECRET` | **secreto fuerte y único** (no reusar el de dev) |
| `STORAGE_PATH` | `/app/storage` (montado en el volumen `voltia_storage`) |
| `BASE_URL` | URL pública del backend (para links en emails/PDFs) |
| `ANTHROPIC_API_KEY` | IA (Claude) |
| `OPENAI_API_KEY` | transcripción de audios (Whisper) |
| `SMTP_ENCRYPTION_KEY` | **cifra las credenciales SMTP por usuario** (AES-256-GCM). Sin esto, guardar el SMTP falla y no se puede mandar mail. Generar con `openssl rand -base64 32` y **no cambiarla nunca** (rompe lo ya cifrado). |
| `SMTP_*` / `TWILIO_*` | email / WhatsApp (opcionales: si faltan, se loguea y no rompe) |
| `BUNNY_STREAM_LIBRARY_ID` | id de la biblioteca de Bunny Stream (módulo Capacitación) |
| `BUNNY_STREAM_API_KEY` | alcanza la **Read-only API Key** de la biblioteca (la app solo lista videos) |
| `BUNNY_STREAM_TOKEN_KEY` | *Token authentication key* (Stream → Security). La biblioteca tiene prendido *Embed view token authentication*: **sin esto los videos no reproducen** |
| `BUNNY_STREAM_CDN_HOSTNAME` | `vz-xxxx.b-cdn.net`, de donde se bajan las miniaturas |
| `BILLER_TOKEN` | token de la API de Biller (facturación electrónica). Trae las facturas que nos emiten los proveedores a Finanzas → Cuentas por pagar. Vacío = el job no corre y la bandeja avisa que no está configurada |
| `BILLER_URL` | `https://biller.uy` en producción (default del compose de prod); `https://test.biller.uy` es la cuenta de prueba |
| `BILLER_SUCURSAL` | ID de la sucursal de Voltia en Biller productivo (Ajustes → Sucursales). Sin esto no se emiten facturas a clientes. En test es la 889 |
| `GROWATT_WEB_USER` / `GROWATT_WEB_PASS` | usuario y contraseña de la **web** de Growatt (server.growatt.com, cuenta de Voltia). Los usa la herramienta `historial_inversor` del conector MCP para traer el detalle cada 5 minutos por string. Sin esto la herramienta avisa que falta configurarla. **Secreto** |
| `BANCO_LECTOR_TOKEN` | token con el que el lector del banco manda sus lecturas a `POST /api/banco/lectura`. Sin esto la ruta responde 404 |
| `CRON_BILLER_RECIBIDOS` | opcional; por defecto `*/30 * * * *` (facturas de proveedores cada media hora) |
| `WHATSAPP_TOKEN` | token permanente del usuario del sistema `voltia-pm` de Meta (permisos de mensajes y de administración de WhatsApp). **Secreto** |
| `META_APP_SECRET` | clave secreta de la aplicación "Voltia PM" (developers.facebook.com → Configuración → Básica). Valida la firma de cada aviso de Meta: sin ella el webhook rechaza todo. **Secreto** |
| `WHATSAPP_VERIFY_TOKEN` | texto al azar que se inventa uno (`openssl rand -hex 24`) y se carga igual en Meta al guardar el webhook |
| `WHATSAPP_PHONE_NUMBER_ID` | id del número de WhatsApp en Meta por el que se manda |
| `WHATSAPP_WABA_ID` | id de la cuenta de WhatsApp Business (plantillas y suscripción) |
| `GRAPH_API_VERSION` | opcional; vacío = `v26.0` |
| `FERIADOS_EXTRA` | opcional; días no laborables sueltos (puentes), `AAAA-MM-DD` separados por coma. Los feriados fijos, Carnaval y Turismo ya están en el código |
| `BUNNY_STREAM_REFERER` | opcional. Referer con el que el server pide las miniaturas; default `BASE_URL`. Tiene que estar en los *Allowed domains* de Bunny |

> ⚠️ **Gap conocido del compose de prod**: el bloque `server.environment` de
> La imagen se buildea sin `.env` (está en `.dockerignore`), así que **una
> variable que no esté en el bloque `environment:` del compose no llega al
> contenedor**, por más que esté en el `.env`. Al agregar una variable nueva hay
> que sumarla ahí (`VAR: ${VAR:-}`) y recrear: `docker compose -f
> docker-compose.prod.yml up -d server`. Hoy forwardea 41 (SMTP, Anthropic,
> OpenAI, Growatt, Huawei, monitoreo FV, MCP, novedades, Bunny y Biller).

> **NODE_ENV=production** en prod: activa el guard del seed (aborta), apaga la
> redirección de mails de dev (ver abajo) y el modo productivo. El compose de
> prod ya lo defaultea a `production` (`NODE_ENV: ${NODE_ENV:-production}`), así
> que aunque el `.env` no lo defina queda en producción; igual conviene setearlo
> explícito.

> ⚠️ **`DEV_EMAIL_REDIRECT_TO` es SOLO de desarrollo — NUNCA en prod.** En local
> (`docker-compose.yml`) el default es **vacío = no se manda ningún mail**: el
> envío se corta antes del SMTP y solo queda un log. Si se la setea a una
> casilla, **todos** los mails salientes se redirigen ahí con un banner "CORREO
> DE PRUEBA", para testear sin spamear al equipo (ni llenar la casilla propia el
> resto del tiempo). Dos barreras impiden que llegue a prod:
> (1) **no** está en el `server.environment` de `docker-compose.prod.yml` (ni hay
> `env_file`), así que aunque alguien la ponga en el `.env` de prod **no se pasa
> al contenedor**; y (2) el código la ignora si `NODE_ENV=production`. **No
> agregar `DEV_EMAIL_REDIRECT_TO` al compose de prod bajo ninguna circunstancia.**

### Correo saliente

El dominio se migró a **Google Workspace + Zoho Mail** (18-19 de agosto de 2026).
Los MX apuntan a Google, pero la casilla que usa Voltia PM para enviar,
`reportes@voltia.com.uy`, quedó en **Zoho**:

```
SMTP_HOST=smtppro.zoho.com
SMTP_PORT=465                 # SSL implícito: el código pone secure=true si el puerto es 465
SMTP_USER=reportes@voltia.com.uy
SMTP_FROM=Voltia PM <reportes@voltia.com.uy>
```

Dos cosas que muerden:

- **La contraseña tiene un `$`.** Docker Compose interpola `$` en los `.env`, así
  que después de cambiarla hay que confirmar que llega **entera** al contenedor,
  no fiarse de que el archivo se vea bien:
  `docker compose -f docker-compose.prod.yml exec -T server node -e 'console.log(process.env.SMTP_PASS.length)'`
- **Hay un segundo camino de correo**, independiente de estas variables: las
  credenciales SMTP **por usuario** (`user_smtp_configs`, cifradas con
  `SMTP_ENCRYPTION_KEY`), que se usan cuando alguien manda un mail desde su propia
  casilla. Cambiar el `.env` **no** las arregla: hay que actualizarlas aparte (se
  hizo el 19/8/2026, ver `docs/pendientes/smtp-por-usuario-migracion.md`). Esas
  casillas también van por Zoho, cada una con su propia dirección y contraseña.

## 3. Volumen de storage

`voltia_storage` (uploads de usuario + PDFs generados) y `postgres_data` (base)
son **volúmenes nombrados** de Docker. **Nunca** correr `docker compose down -v`
(el `-v` borra ambos). Para frenar sin perder datos: `docker compose stop`.

### Respaldo off-site del storage

El servicio `backup` del compose de prod sincroniza `voltia_storage` a Backblaze
B2 cada 6 horas con `rclone`. Es lo que sostiene la promesa de retención de los
uploads que **no se pueden regenerar** (fotos de obra, videos de ensayos,
documentación firmada); los PDFs de las herramientas sí se re-emiten desde su
snapshot.

Variables en el `.env` del VPS:

| Variable | Valor |
|---|---|
| `B2_ACCOUNT_ID` | Key ID de la application key de B2 |
| `B2_APPLICATION_KEY` | Secret de la application key |
| `B2_BUCKET` | Nombre del bucket (default `voltia-storage`) |
| `BACKUP_INTERVAL_SECONDS` | Opcional, default `21600` (6 h) |

Puesta en marcha:

1. En Backblaze, crear el bucket **privado** `voltia-storage` y una *application
   key* restringida a ese bucket. Crear también `voltia-storage-deleted`, donde se
   archivan los borrados.
2. Cargar las variables en el `.env` del VPS y levantar: `docker compose -f
   docker-compose.prod.yml --env-file .env up -d backup`.
3. Seguir el primer sync (el inicial arrastra todo lo existente, conviene fuera de
   horario): `docker compose -f docker-compose.prod.yml logs -f backup`.
4. **Probar una restauración** antes de darlo por terminado — ver ROLLBACK.md §6.

Si faltan las credenciales el servicio no rompe el deploy: loguea el aviso y queda
inactivo. Verificar con `docker compose -f docker-compose.prod.yml logs backup`
que **no** diga "sin configurar".

> **`--backup-dir` no es opcional.** Sin ese flag, `rclone sync` borra en B2 lo que
> se borró localmente, y el respaldo replicaría la pérdida de evidencia en lugar de
> protegerla.

## 4. Deploy paso a paso

> **En producción ya existe `~/voltia-pm/deploy.sh`** (en el VPS `voltia@Voltia1`),
> que encapsula estos pasos. **No está versionado en el repo** (vive solo en el
> server). Nicolás deploya con `./deploy.sh`. Su flujo (con `set -eo pipefail` +
> `trap ERR` de rollback automático): (1) aborta si hay cambios sin commitear en el
> server, (2) backup DB pre-deploy a `/home/voltia/backups/` (retención 14 días),
> (3) `git pull --ff-only`, (4) `docker compose -f docker-compose.prod.yml --env-file
> .env up -d --build`, (5) `prisma migrate deploy`, (6) health check a
> `https://app.voltia.com.uy` (si falla → restaura el backup y aborta).
>
> Cubre `--build` **y** `migrate deploy`, así que para features **aditivas** alcanza
> con `./deploy.sh`. Como hace `git pull` de `origin/main`, **todo lo nuevo tiene que
> estar pusheado antes** (`save.sh` local; verificar `git status` sin commits sin
> pushear). Ver §9 para cuándo NO alcanza (migraciones riesgosas).

Equivalente manual (si no se usa el script):

```bash
# 0. Backup PRE-deploy de la DB (imprescindible, ver §5)
bash scripts/backup-db.sh   # o el pg_dump manual de §5

# 1. Traer el código nuevo
git pull origin main

# 2. Build + levantar (prod)
docker compose -f docker-compose.prod.yml up -d --build

# 3. Aplicar migraciones (NUNCA migrate dev en prod)
docker compose -f docker-compose.prod.yml exec server npx prisma migrate deploy

# 4. Seed SOLO en la primera instalación (idempotente en claves; NO en prod ya poblado)
#    docker compose -f docker-compose.prod.yml exec server npm run db:seed

# 5. Correr los grant scripts pendientes (ver §6)

# 6. Health check (ver §7)
```

## 5. Backup automático de BD antes del deploy

Siempre antes de migrar. `pg_dump` comprimido del Postgres dockerizado:

```bash
docker compose -f docker-compose.prod.yml exec -T postgres \
  pg_dump -U "$POSTGRES_USER" "$POSTGRES_DB" | gzip > backup_pre_deploy_$(date +%Y%m%d_%H%M).sql.gz
```

Guardar el backup fuera del VPS (OneDrive / Backblaze). `save.sh` ya hace un
`pg_dump` + commit + push en el entorno de dev; en prod usar el comando de
arriba (o su equivalente en `deploy.sh`).

## 6. Scripts de grant (variables de calculadora y permisos)

Idempotentes: se pueden correr múltiples veces. Correr los que apliquen tras el
deploy que los introduce:

```bash
# Defaults de propuestas (equipamiento trifásico, mano de obra, BBVA)
docker compose -f docker-compose.prod.yml exec server npx tsx prisma/scripts/grant-fix-gonzalez-defaults.ts
# Factores de ahorro por tarifa (Simple/Doble/Triple)
docker compose -f docker-compose.prod.yml exec server npx tsx prisma/scripts/grant-fix-factores-tarifa.ts
# Markup a porcentaje (0.2 → 20)
docker compose -f docker-compose.prod.yml exec server npx tsx prisma/scripts/grant-markup-porcentaje.ts
# Permiso de memoria de cálculo (ADMIN → VENTAS:ACCESS_MEMORIA)
docker compose -f docker-compose.prod.yml exec server npx tsx prisma/scripts/grant-permission-access-memoria.ts
# Permiso del drawer de debug de calculadora (ADMIN → VENTAS:DEBUG_CALCULADORA)
docker compose -f docker-compose.prod.yml exec server npx tsx prisma/scripts/grant-permission-debug-calculadora.ts
# Permisos de Comisiones (ADMIN/FINANZAS/ASESOR → COMISIONES:VIEW) + subcategoría "Comisiones ventas"
docker compose -f docker-compose.prod.yml exec server npx tsx prisma/scripts/grant-comisiones-permissions.ts
# Nuevos defaults de calculadora (rendimiento anual, m²/panel, factores estacionales):
# re-correr el seed de defaults (idempotente, solo agrega las claves que falten).
docker compose -f docker-compose.prod.yml exec server npx tsx prisma/scripts/seed-proposal-defaults.ts

# Plantilla de email "Consulta UTE": crear si no está + aplicar la firma dinámica.
# El seed general no corre en prod (guard NODE_ENV) y es create-if-absent, así que
# hay que correr estos dos a mano (viven en server/scripts/, no en prisma/scripts/):
docker compose -f docker-compose.prod.yml exec server npx tsx scripts/seed-email-templates.ts
docker compose -f docker-compose.prod.yml exec server npx tsx scripts/update-consulta-ute-template.ts

# Fotos de referencia del catálogo de materiales. Las imágenes viajan en el repo
# (server/prisma/scripts/fotos-materiales/) y este script las aplica al storage y
# a la base de este entorno. Idempotente: solo toca los ítems cuya foto cambió.
# Correrlo en CADA deploy que traiga fotos nuevas.
docker compose -f docker-compose.prod.yml exec server npx tsx prisma/scripts/seed-fotos-materiales.ts --dry-run
docker compose -f docker-compose.prod.yml exec server npx tsx prisma/scripts/seed-fotos-materiales.ts

# Módulo Capacitación: CAPACITACION:VIEW a todos los roles internos, EDIT a ADMIN,
# y las 6 áreas iniciales con sus roles (solo si todavía no hay ninguna).
docker compose -f docker-compose.prod.yml exec server npx tsx scripts/seed-capacitacion.ts
```

> **Capacitación, además de las envs y el seed**: en Bunny → Stream →
> biblioteca → Security, *Allowed domains* tiene que incluir el dominio de
> producción (y `localhost` si se quiere probar en local; si falta, el
> reproductor muestra 403 dentro del video).

> Tras un grant de **permisos**, reiniciar el server para invalidar el cache de
> permisos (TTL 5 min): `docker compose -f docker-compose.prod.yml restart server`.

## 6b. Conector MCP (Voltia PM dentro del chat de Claude)

El conector expone rutas **fuera de `/api`**, así que hay tres cosas a
verificar más allá del deploy normal. Detalle de cómo funciona:
[`docs/manual/13-conector-mcp.md`](manual/13-conector-mcp.md).

### 1. Variables en el `.env` del VPS

```bash
MCP_PUBLIC_URL=https://app.voltia.com.uy
MCP_ALLOWED_EMAILS=alguien@voltia.com.uy,otro@voltia.com.uy
```

- `MCP_PUBLIC_URL` **sin barra final** y **idéntica** a la dirección que se tipea
  al agregar el conector. Se publica en el documento de descubrimiento y Claude
  compara los dos strings: si difieren, la conexión falla sin decir por qué.
- `MCP_ALLOWED_EMAILS` vacía **deshabilita el conector entero**. Es el default
  deseado hasta que se decida quién entra.

Ya están en `docker-compose.prod.yml`. Después de cargarlas hay que **recrear**
el contenedor, no solo reiniciarlo:

```bash
docker compose -f docker-compose.prod.yml --env-file .env up -d server
```

### 2. Ruteo en Caddy — **el punto que rompe el deploy**

Caddy tiene que mandar al backend (`127.0.0.1:4000`) estas rutas, que **no
empiezan con `/api`**:

```
/mcp*
/oauth/*
/.well-known/oauth-protected-resource*
/.well-known/oauth-authorization-server*
/webhooks/*
```

Si el `Caddyfile` rutea solo `/api/*` al server y todo lo demás al frontend,
esas rutas caen en la SPA y el conector no funciona. Ejemplo del bloque:

```
app.voltia.com.uy {
    handle /api/* {
        reverse_proxy 127.0.0.1:4000
    }
    handle /auth/* {
        reverse_proxy 127.0.0.1:4000
    }
    # Webhook de WhatsApp (Meta). Sin esto Meta cae en la SPA y la verificación falla.
    handle /webhooks/* {
        reverse_proxy 127.0.0.1:4000
    }
    # Conector MCP
    handle /mcp* {
        reverse_proxy 127.0.0.1:4000
    }
    handle /oauth/* {
        reverse_proxy 127.0.0.1:4000
    }
    handle /.well-known/oauth-* {
        reverse_proxy 127.0.0.1:4000
    }
    handle {
        reverse_proxy 127.0.0.1:5173
    }
}
```

Ojo con el orden: en Caddy, `handle` toma el primero que matchea.

### 3. Verificación

```bash
# Tiene que devolver 401 CON el header WWW-Authenticate
curl -i -X POST https://app.voltia.com.uy/mcp \
  -H 'Content-Type: application/json' -d '{}' | head -5

# Tiene que devolver JSON con "resource": "https://app.voltia.com.uy/mcp"
curl -s https://app.voltia.com.uy/.well-known/oauth-protected-resource

# Tiene que devolver JSON con code_challenge_methods_supported: ["S256"]
curl -s https://app.voltia.com.uy/.well-known/oauth-authorization-server
```

Si alguno devuelve HTML, es el frontend contestando: falta el ruteo en Caddy.

Después, desde Claude en la web: Configuración → Conectores → agregar
`https://app.voltia.com.uy/mcp`. Se abre la pantalla de autorización de Voltia
PM, se entra con email y contraseña, y queda. **Desde el celular no se puede
agregar, pero sí usar** una vez agregado desde la computadora.

## 6c. WhatsApp (Cloud API de Meta)

Detalle en `docs/manual/15-whatsapp.md`. Después del primer deploy con WhatsApp:

1. Cargar en el `.env` del VPS las variables de §2 (`WHATSAPP_*`, `META_APP_SECRET`)
   y reiniciar el server.
2. Confirmar que Caddy manda `/webhooks/*` al backend (§6b.2). Probar:
   `curl -s -o /dev/null -w "%{http_code}" "https://app.voltia.com.uy/webhooks/whatsapp?hub.mode=subscribe&hub.verify_token=x&hub.challenge=1"`
   tiene que dar **403** (llegó al server y rechazó el token). Si da 200 con HTML,
   está cayendo en el frontend.
3. En developers.facebook.com → Voltia PM → WhatsApp → Configuración → Webhook:
   URL `https://app.voltia.com.uy/webhooks/whatsapp` y el `WHATSAPP_VERIFY_TOKEN` →
   Verificar y guardar → suscribir el campo `messages`.
4. Suscribir la aplicación a la cuenta de WhatsApp:
   `docker compose -f docker-compose.prod.yml exec server npx tsx scripts/whatsapp-suscribir-app.ts`
   (con `--ver` lista las suscriptas).
5. Prueba punta a punta: desde Administración → WhatsApp, mandar `hello_world` al
   celular de prueba, contestar desde el celular y ver la respuesta y las tildes.
6. **Conectar números reales** (migración `whatsapp_numeros_coexistencia`, aditiva):
   - En Meta, "Inicio de sesión con Facebook para empresas" → Configuraciones →
     crear una del tipo **registro integrado de WhatsApp**; copiar su id.
   - En la configuración de ese inicio de sesión: `app.voltia.com.uy` en
     "Dominios permitidos" y en "URI de redireccionamiento de OAuth válidos";
     inicio de sesión con el SDK de JavaScript activado.
   - En el `.env`: `META_APP_ID=1426990818884893` y
     `WHATSAPP_SIGNUP_CONFIG_ID=<id>`; `SMTP_ENCRYPTION_KEY` tiene que estar.
     Recrear el server (`up -d server`).
   - En el webhook de la app, suscribir además `history`, `smb_message_echoes`,
     `smb_app_state_sync` y `account_update`.

## 6d. Avisos push (Voltia instalable con notificaciones)

Detalle en `docs/manual/12-infraestructura.md`, *Avisos push*. Una sola vez:

1. Generar las claves **en el VPS** (no copiar las de dev):
   `docker compose -f docker-compose.prod.yml exec -T server npx web-push generate-vapid-keys`
2. Cargarlas en el `.env` del VPS: `VAPID_PUBLIC_KEY=…`, `VAPID_PRIVATE_KEY=…` y
   `VAPID_SUBJECT=mailto:nicolas@voltia.com.uy`. Recrear el server
   (`docker compose -f docker-compose.prod.yml up -d server`).
3. Verificar: `curl -s https://app.voltia.com.uy/api/push/estado` con sesión da
   `"habilitado":true`. Sin las claves la pantalla no ofrece activar avisos y no
   se manda nada (no rompe).

**No cambiar las claves después**: todas las suscripciones quedan inservibles y
cada persona tiene que volver a activar los avisos en cada dispositivo.

## 6e. Soporte (mesa de monitoreo)

Detalle en `docs/manual/19-soporte.md`. Después del deploy con las migraciones
`soporte_mesa`, `soporte_llave` y `soporte_huawei` (aditivas):

1. Permisos: `docker compose -f docker-compose.prod.yml exec -T server npx tsx prisma/scripts/seed-soporte-permissions.ts`
   y reiniciar el server (caché de permisos).
2. La revisión automática (el "vigía") arranca sola en producción, cada media hora de 7:00 a 20:30. Para
   apagarlo: `SOPORTE_VIGIA=0` en el `.env`.

## 6f. Marketing → Instagram (asistente, lead magnets, comentarios)

Detalle y pasos de la migración en `docs/manual/20-marketing.md`. Migraciones
`marketing_instagram`, `marketing_permisos` (crea el rol MARKETING) e
`instagram_contestador`, todas aditivas. Las automatizaciones se siembran solas
al arrancar el server.

1. Variables en el `.env` (ya están en el compose): `INSTAGRAM_MODO=sombra` para
   el primer deploy, `INSTAGRAM_APP_SECRET` (la clave de la app "Voltia
   Indicadores", la misma que `META_APP_SECRET` del `.env` del conector de
   indicadores), `INSTAGRAM_VERIFY_TOKEN` (`openssl rand -hex 24`),
   `INSTAGRAM_CONECTOR_URL=https://indicadores.voltia.com.uy` e
   `INSTAGRAM_CONECTOR_SECRETO` (`openssl rand -hex 32`; el mismo va como
   `VOLTIA_PM_SECRETO` en el conector). Recrear el server.
2. Probar: `curl -s -o /dev/null -w "%{http_code}" "https://app.voltia.com.uy/webhooks/instagram?hub.mode=subscribe&hub.verify_token=x&hub.challenge=1"`
   tiene que dar **403**.
3. Historial (una vez, y de nuevo al hacer el cambio): copiar
   `~/indicadores-voltia/datos/instagram/conversaciones/` y
   `contactos.json` al contenedor y correr
   `npx tsx scripts/instagram-importar.ts conversaciones <carpeta>` y
   `... contactos <archivo>`.
4. El cambio a `INSTAGRAM_MODO=envio` y el webhook de Meta van juntos con el
   apagado del conector: ver «La migración» en el manual. **Cada paso, con el
   OK de Nicolás.**

## 7. Verificar que el deploy salió bien

```bash
# Health del backend
curl -s http://127.0.0.1:4000/health   # → {"status":"ok",...}

# Logs (ver que arrancó sin errores)
docker compose -f docker-compose.prod.yml logs -f server
```

Luego, en el navegador (vía el dominio de Caddy): login como admin, abrir un
proyecto, armar una propuesta y publicar una versión de prueba. Checklist visual
completo: [QA_CHECKLIST_PRE_DEPLOY.md](QA_CHECKLIST_PRE_DEPLOY.md).

## 8. Aplicar migraciones nuevas (deploys posteriores)

```bash
docker compose -f docker-compose.prod.yml exec server npx prisma migrate deploy
```

`migrate deploy` aplica solo migraciones pendientes, sin generar nuevas ni
resetear. **Nunca** usar `migrate dev` ni `migrate reset` en producción.

## 9. Criterio de migraciones: aditiva vs. riesgosa

`./deploy.sh` es confiable para migraciones **aditivas / compatibles hacia atrás**
(el 90% de los casos): tablas nuevas, columnas **nullable** o con **default**,
índices, enums nuevos. El código viejo sigue andando mientras se aplica.

Es **riesgoso** (puede fallar o dejar estado inconsistente) cuando la migración:

- agrega una columna **NOT NULL sin default** a una tabla ya poblada,
- pone un **unique** sobre datos con duplicados,
- **borra / renombra / cambia el tipo** de columnas o tablas,
- requiere **backfill** de datos para no romper.

Límites del rollback automático del script en esos casos: restaura la **DB** pero
**no el código** (queda código nuevo + base vieja); el restore (`gunzip | psql` sin
`--clean`) puede fallar si el objeto ya existe; y una migración a medio aplicar
queda marcada *failed* en `_prisma_migrations` → hay que resolverla a mano
(`prisma migrate resolve`).

Para cambios riesgosos: probar la migración sobre una **copia** primero, hacerla en
dos pasos (**expand/contract**: agregar → backfill → luego quitar lo viejo), y tener
el backup a mano. Quien prepare el cambio debe **avisar explícitamente** que la
migración es riesgosa antes del deploy.


## Deploy de Finanzas del 21-oct-2026 (conciliación, ajustes, cierre, tarjetas)

Detalle de lo que entra: `docs/pendientes/finanzas-noche-21oct-hecho.md`.

1. `./deploy.sh` — aplica las migraciones (todas aditivas; `compras_neto_iva_nc` rellena neto/IVA de las facturas ya confirmadas; `categorias_personales` solo agrega valores de enum y va sola a propósito).
2. `docker compose -f docker-compose.prod.yml exec server npx tsx scripts/seed-cierre-mes-permiso.ts` y reiniciar el server (cache de permisos).
3. En el `.env` de prod: `BANCO_LECTOR_TOKEN` (si se va a usar el lector del banco).
4. En Finanzas → Cuentas: número de banco de BROU Pesos (`110875272-00001`) y BROU Dólares (`110875272-00002`).
5. Avisar: los totales de ingresos y egresos del estado de resultados bajan en los meses con transferencias entre cuentas (el resultado neto no cambia).

## Deploy de Finanzas del 22-oct-2026 (cobros por momento de la obra y qué se le factura)

1. `./deploy.sh` — aplica tres migraciones:
   - `20261022200000_hito_cobro` (aditiva: enum `HitoCobro` + columna `finance_movements.hitoCobro`, nula);
   - `20261022210000_monto_a_facturar` (aditiva: `projects.facturacionNormal` y `projects.facturarSinIvaUsd`, nulas);
   - `20261022210100_facturacion_normal_existentes` (datos: pone facturación normal a los proyectos que llevaban factura sin nota; idempotente).
2. Simular el paso de los planes viejos y revisar la lista:
   `docker compose -f docker-compose.prod.yml exec server npx tsx scripts/backfill-hitos-cobro.ts`
   Ata a su momento las cuotas sin cobrar con los nombres del plan por defecto viejo, las renombra y les saca la fecha (al 22-oct, unas 27). Las de otros nombres quedan con su fecha (unas 13): pasarle la lista a Finanzas para que las revise.
3. Si la simulación está bien, aplicar: el mismo comando con `--apply`.
4. Avisar: desde ese momento algunas señas viejas nunca cobradas aparecen como "Cuota vencida" en Cobros y en "Para hacer hoy".
4b. Segundo deploy del 22-oct: migración `20261022230000_pago_otra_moneda` (aditiva: `payments.montoCuenta` y `payments.tipoCambio`, nulas).
4d. 29-oct: migraciones `20261029130000_banco_asunto` y `20261029140000_banco_sugerencia_ia` (aditivas). Después del deploy, el robot manda el asunto en la próxima corrida (o `node leer.mjs --reenviar` desde `~/Dev/lector-banco`).
4c. Migración `20261023000000_factura_contemplada` (aditiva: `facturas_recibidas.notaRegistro`, nula).
5. Avisar a Finanzas: los proyectos que llevaban factura **con** nota (al 22-oct, 3; dos sin emitir) quedan "A definir" en Finanzas → Facturación; hay que cargarles el monto con **Definir**. Desde el deploy, crear un proyecto desde un lead ganado exige definir qué se le factura.
