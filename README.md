# PGM Auth API (NestJS + TypeORM + MySQL + JWT)

Backend listo para autenticación con JWT, refresh token, RBAC básico y despliegue vía Docker.

## Quick Start (Docker)
```bash
cp .env.example .env
docker compose up --build -d
```
API: `http://localhost:3000/api/v1`

## Quick Start (Local)
```bash
cp .env.example .env
npm i
npm run build
npm run start
```

## Seed dev (crear usuario admin)
```bash
npm run seed:dev
# Usuario: admin / Pass: Admin123!
```

## Endpoints
- `POST /api/v1/auth/login`
- `POST /api/v1/auth/refresh`
- `POST /api/v1/auth/logout`
- `GET  /api/v1/users/me` (protegido)

## Notas
- En `development` `DB_SYNCHRONIZE=true` crea tablas automáticamente.
- En producción recomienda `DB_SYNCHRONIZE=false` + migraciones.
