# Restaurante Aurora · Backend

API RESTful construida con **NestJS + TypeORM + PostgreSQL** para gestionar mesas, clientes y reservas con lógica de negocio completa (validaciones, reportes, puntos y notificaciones por email).

## Características

- Autenticación JWT con roles administrativos.
- CRUD de mesas, clientes y reservas (incluye historial por cliente).
- Validaciones de negocio:
  - Capacidad vs. número de personas.
  - Prevención de solapes en el mismo horario.
  - Bloqueo fuera de horario laboral configurable.
- Consultas especiales:
  - Disponibilidad de mesas por fecha/hora/personas.
  - Reservas del día / por rango.
  - Historial completo del cliente.
- Funcionalidades extra:
  - Confirmaciones por correo y recordatorios automáticos (cron).
  - Sistema de puntos para clientes frecuentes.
  - Reporte de ocupación (horas de mayor demanda, porcentaje de uso).

## Requisitos

- Node.js ≥ 18
- npm ≥ 9
- Docker + Docker Compose (para PostgreSQL)

## Instalación

```bash
git clone https://github.com/<tu-usuario>/restaurant-reservations-backend.git
cd restaurant-reservations-backend
npm install
```

## Configuración de entorno

1. Copia `.env.example` a `.env` y ajusta valores:

```bash
cp .env.example .env
```

Campos principales:

```
DB_HOST=localhost
DB_PORT=5433
DB_USER=postgres
DB_PASSWORD=postgres
DB_NAME=restaurant
JWT_SECRET=dev_secret
POINTS_PER_RESERVATION=100
EMAIL_FROM=reservas@example.com
# Opcional: SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD
```

2. Levanta PostgreSQL con Docker:

```bash
docker compose up -d
```

3. Ejecuta el seed inicial (usuarios, mesas demo, etc.):

```bash
npm run seed
```

## Scripts útiles

| Comando            | Descripción                                   |
|--------------------|-----------------------------------------------|
| `npm run start`    | Levanta NestJS en modo desarrollo (ts-node)   |
| `npm run build`    | Compila a TypeScript -> JavaScript (dist)     |
| `npm run start:prod` | Ejecuta la versión compilada (`dist/main.js`) |
| `npm run seed`     | Inserta datos de prueba (admin, mesas, etc.)  |

La API corre por defecto en `http://localhost:3000`.

## Arquitectura

- **NestJS** módulos: `auth`, `users`, `tables`, `clients`, `reservations`, `config`, `notifications`, `reports`.
- **TypeORM** con entidades `Table`, `Client`, `Reservation`, `User`, `Setting`.
- **JWT + Guards** para proteger rutas (solo `auth`, `availability` y `config:GET` son públicas).
- **Cron jobs**:
  - `FinalizeReservationsJob`: marca como FINALIZED reservas vencidas y suma puntos.
  - `ReservationReminderJob`: envía recordatorios 24 h antes.

## Endpoints principales

- `POST /api/auth/login`
- `POST /api/tables` · `GET /api/tables` · `PATCH /api/tables/:id` · `DELETE /api/tables/:id`
- `POST /api/clients` · `GET /api/clients` · `GET /api/clients/:id/reservations`
- `POST /api/reservations` · `GET /api/reservations` · `PATCH /api/reservations/:id/status`
- `GET /api/reservations/availability`
- `GET /api/reports/occupation?startDate=...&endDate=...`
- `GET /api/config` · `PATCH /api/config`

## Notas finales

- Se utiliza **nodemailer**; si no configuras SMTP, el servicio cae en modo `jsonTransport` (solo log).
- Los valores de horario laboral y duración default se almacenan en la tabla `settings` (editable desde `/api/config`).
- Seed inicial crea usuario `admin / admin123`.

¡Listo para desplegar en el proveedor de tu preferencia (Railway, Render, etc.)!
