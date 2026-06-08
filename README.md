# Mundial Predictivo

Aplicacion educativa para pronosticar partidos del Mundial 2026, crear salas por invitacion y acumular puntos segun la precision de las predicciones.

## Caracteristicas

- Registro e inicio de sesion con email y contrasena.
- Roles separados: `USER` y `ADMIN`.
- Salas/grupos con codigo de invitacion generado automaticamente.
- Predicciones para los 72 partidos de fase de grupos: 12 grupos, 48 equipos.
- Ranking por sala con puntaje acumulado.
- Bloqueo de predicciones cuando un partido finaliza.
- Feedback por prediccion: exacto, ganador, diferencia, cerca o fallida.
- Probabilidades tipo mercado: local, empate, visita, over 2.5 y marcador probable.
- Simulador admin de Mundial 48 equipos: grupos, ronda de 32 y fase final.
- Postgres compatible con Neon, Supabase, Railway, Render, Aiven o RDS.
- Docker, Docker Compose, Nginx y escalamiento horizontal con dos instancias.

## Reglas de puntuacion

- Resultado exacto: +5 puntos.
- Si no es exacto, ganador o empate correcto: +3 puntos.
- Si ademas acierta diferencia de goles: +2 puntos.
- Bonus por racha: +2 puntos por cada 3 partidos consecutivos acertando al menos el ganador.
- Prediccion anticipada: +1 punto si se registra con mas de 24 horas de anticipacion.

Archivo principal: `src/lib/scoring.ts`.

## Roles

- `USER`: participante. Se une a salas, predice marcadores y revisa ranking.
- `ADMIN`: administrador/simulador. Crea salas, comparte codigos, simula torneo y registra resultados reales.

El seed crea el usuario admin `jaime@demo.com` sin contrasena. Para activarlo, registrate en la app con ese mismo correo y define una contrasena.

## Instalacion local

Requisitos:

- Node.js 22 o superior.
- PostgreSQL local o una base Postgres como Neon.

Pasos:

```bash
npm install
cp .env.example .env
npm run db:push
npm run db:seed
npm run dev
```

Abre:

```text
http://localhost:3000
```

Si el puerto 3000 esta ocupado, Next usara otro puerto disponible, por ejemplo `http://localhost:3001`.

## Configuracion con Neon

1. Crea un proyecto en Neon.
2. Copia el connection string de Postgres.
3. Edita `.env`.
4. Reemplaza `DATABASE_URL` por la URL de Neon.

Ejemplo:

```env
DATABASE_URL="postgresql://usuario:password@ep-demo-pooler.region.aws.neon.tech/mundial?sslmode=require"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
WORLDCUP_API_PROVIDER="fallback"
BALLDONTLIE_API_KEY=""
WC2026_API_KEY=""
```

Luego ejecuta:

```bash
npm run db:push
npm run db:seed
npm run dev
```

## API de equipos

El proyecto soporta:

- Fallback local con 48 equipos oficiales configurados en `src/lib/official-teams.ts`.
- BALLDONTLIE FIFA World Cup API.
- WC2026 API.

Para BALLDONTLIE:

```env
WORLDCUP_API_PROVIDER="balldontlie"
BALLDONTLIE_API_KEY="tu_api_key"
```

Sincroniza equipos:

```bash
npm run teams:sync
```

## Docker local

Este modo levanta Postgres local, aplica Prisma, inserta seed, inicia dos instancias de Next.js y usa Nginx como balanceador.

```bash
docker compose up --build
```

Abre:

```text
http://localhost
```

Servicios:

- `db`: Postgres local.
- `migrate`: ejecuta `prisma db push` y `db:seed`.
- `app1`: instancia Next.js.
- `app2`: segunda instancia Next.js.
- `nginx`: balanceador en puerto 80.

Para detener:

```bash
docker compose down
```

Para borrar tambien la data de Postgres:

```bash
docker compose down -v
```

## Docker usando Neon

Si quieres usar Neon en vez de Postgres local, construye la imagen:

```bash
docker build -t mundial-predictivo .
```

Ejecuta:

```bash
docker run --rm -p 3000:3000 --env-file .env mundial-predictivo
```

Antes de correr la imagen, asegurese de aplicar:

```bash
npm run db:push
npm run db:seed
```

## Flujo de uso

1. El admin se registra con `jaime@demo.com`.
2. El admin crea una sala.
3. La app genera un codigo de invitacion.
4. Los usuarios se registran y se unen con el codigo.
5. Los usuarios predicen marcadores en la fase de grupos.
6. El admin registra resultados reales por grupo o por partido.
7. La app bloquea predicciones finalizadas.
8. La app recalcula ranking y muestra feedback de acierto/fallo.

## Arquitectura

```mermaid
flowchart LR
  U["Usuario"] --> UI["Next.js App"]
  UI --> SA["Server Actions"]
  SA --> P["Prisma ORM"]
  P --> DB["Postgres / Neon"]
```

Con Docker Compose:

```mermaid
flowchart LR
  U["Usuario"] --> N["Nginx"]
  N --> A1["app1"]
  N --> A2["app2"]
  A1 --> DB["Postgres"]
  A2 --> DB
```

## Pruebas

Build:

```bash
npm run build
```

Pruebas de puntuacion:

```bash
npm run test:scoring
```

Stress test con k6:

```bash
k6 run scripts/stress-test.js
```

Con URL especifica:

```bash
k6 run -e BASE_URL=http://localhost scripts/stress-test.js
```

## Subir al repositorio

Si el repositorio remoto ya existe:

```bash
git remote add origin https://github.com/USUARIO/REPO.git
git branch -M main
git push -u origin main
```

Si ya tienes remoto configurado:

```bash
git push
```

## Entregables cubiertos

- Propuesta de arquitectura: README y Docker Compose.
- Desarrollo de aplicacion: Next.js, Prisma y Postgres.
- Base de datos como servicio: compatible con Neon.
- Contenerizacion: Dockerfile.
- Escalamiento horizontal y balanceo: Docker Compose + Nginx.
- Pruebas de stress: `scripts/stress-test.js`.
- Sistema de puntuacion: `src/lib/scoring.ts`.
- Salas con invitacion: crear sala, copiar codigo, unirse por codigo.
