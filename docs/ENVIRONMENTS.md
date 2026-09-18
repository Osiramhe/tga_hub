# Environment Configuration

General Assembly Hub supports three first-class environments. Each environment is configured through environment variables — never through code branches.

## Environment Matrix

| Setting        | Development              | Staging                      | Production                |
| -------------- | ------------------------ | ---------------------------- | ------------------------- |
| `APP_ENV`      | `development`            | `staging`                    | `production`              |
| `NODE_ENV`     | `development`            | `production`                 | `production`              |
| MySQL database | `gah_dev`                | `gah_staging`                | `gah_production`          |
| Web port       | 3000                     | 3001                         | 3000                      |
| API port       | 4000                     | 4001                         | 4000                      |
| Docker overlay | `docker-compose.dev.yml` | `docker-compose.staging.yml` | `docker-compose.prod.yml` |
| Apps in Docker | No (infra only)          | Yes (full stack)             | Yes (full stack)          |

## Configuration Files

Each app ships example files for every environment:

```
apps/web/
├── .env.example
├── .env.development.example
├── .env.staging.example
└── .env.production.example

apps/api/
├── .env.example
├── .env.development.example
├── .env.staging.example
└── .env.production.example
```

### Local Development

Use `.env.local` (git-ignored) for overrides:

```bash
cp apps/web/.env.example apps/web/.env.local
cp apps/api/.env.example apps/api/.env.local
```

Next.js loads `.env.local` automatically. NestJS loads it via `ConfigModule` (`envFilePath` in `app.module.ts`).

## Validated Variables

### Web (`@gah/config/env/web`)

| Variable               | Required | Description                                    |
| ---------------------- | -------- | ---------------------------------------------- |
| `APP_ENV`              | Yes      | `development` \| `staging` \| `production`     |
| `NODE_ENV`             | No       | Defaults to `development`                      |
| `NEXT_PUBLIC_APP_NAME` | No       | Display name (default: "General Assembly Hub") |
| `NEXT_PUBLIC_APP_URL`  | Yes      | Public web URL                                 |
| `NEXT_PUBLIC_API_URL`  | Yes      | Public API base URL                            |

### API (`@gah/config/env/api`)

| Variable         | Required | Description                                |
| ---------------- | -------- | ------------------------------------------ |
| `APP_ENV`        | Yes      | `development` \| `staging` \| `production` |
| `NODE_ENV`       | No       | Defaults to `development`                  |
| `PORT`           | No       | API port (default: `4000`)                 |
| `API_PREFIX`     | No       | Route prefix (default: `api/v1`)           |
| `DATABASE_URL`   | Yes      | MySQL connection string (`mysql://...`)    |
| `REDIS_URL`      | Yes      | Redis connection string (`redis://...`)    |
| `CORS_ORIGIN`    | Yes      | Allowed web origin                         |
| `JWT_SECRET`     | Yes      | Min 32 characters                          |
| `JWT_EXPIRES_IN` | No       | Token TTL (default: `7d`)                  |

Invalid variables cause the application to **fail at startup** with a descriptive Zod error.

Web and API each parse env vars locally using Zod schemas exported from `@gah/config`. This avoids CJS/ESM interop issues between Next.js and NestJS while keeping a single source of truth for variable definitions.

## Docker Commands by Environment

### Development (infrastructure only)

```bash
pnpm docker:dev
# MySQL: localhost:3306, Redis: localhost:6379
# Run apps locally: pnpm dev
```

### Staging (full stack)

```bash
pnpm docker:staging
# Web: localhost:3001, API: localhost:4001
```

Before first run, copy and customize staging env files:

```bash
cp apps/api/.env.staging.example apps/api/.env.staging
cp apps/web/.env.staging.example apps/web/.env.staging
```

Update secrets (`JWT_SECRET`, `MYSQL_PASSWORD`) before deploying.

### Production (full stack)

```bash
pnpm docker:prod
# Web: localhost:3000, API: localhost:4000
# MySQL and Redis are NOT exposed publicly
```

Production secrets must be injected via your deployment platform (CI/CD secrets manager, not committed files).

## Database Per Environment

MySQL init script (`docker/mysql/init/01-create-databases.sql`) creates all three databases on first container startup:

- `gah_dev`
- `gah_staging`
- `gah_production`

Each environment's `DATABASE_URL` points to the appropriate database.

## Deployment Checklist

### Staging

- [ ] Copy and fill `.env.staging` files for web and API
- [ ] Set strong `JWT_SECRET` (32+ chars)
- [ ] Set `MYSQL_PASSWORD` in Docker env
- [ ] Run `pnpm docker:staging`
- [ ] Run migrations: `pnpm db:migrate:deploy`
- [ ] Run seed: `pnpm db:seed`
- [ ] Verify health endpoint returns `"status": "ok"`

### Production

- [ ] All staging checklist items
- [ ] Secrets stored in credential manager (not in repo)
- [ ] CORS origin set to production domain
- [ ] SSL/TLS terminated at reverse proxy or load balancer
- [ ] Database backups configured
- [ ] Monitoring on `/api/v1/health`

## Adding New Environment Variables

When introducing a new variable:

1. Add to the Zod schema in `packages/config/env/web.ts` or `api.ts`
2. Add to all four `.env.*.example` files for the affected app
3. Document in this file
4. Rebuild config package: `pnpm --filter @gah/config build`
