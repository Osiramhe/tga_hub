# General Assembly Hub — Architecture

## Overview

General Assembly Hub (GAH) is a full-stack platform built as a **pnpm monorepo** orchestrated by **Turborepo**. The architecture separates concerns into deployable applications (`apps/`) and reusable libraries (`packages/`), with infrastructure defined in Docker Compose overlays for each environment.

```
┌─────────────────────────────────────────────────────────────────┐
│                         Client Browser                          │
└────────────────────────────┬────────────────────────────────────┘
                             │ HTTPS
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│  apps/web — Next.js 15 (App Router)                             │
│  • Server & Client Components                                   │
│  • Tailwind CSS v4                                              │
│  • Consumes @gah/ui, @gah/types, @gah/config                    │
└────────────────────────────┬────────────────────────────────────┘
                             │ REST (NEXT_PUBLIC_API_URL)
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│  apps/api — NestJS 11                                           │
│  • Modular domain architecture (modules/controllers/services)     │
│  • Prisma ORM → MySQL                                           │
│  • ioredis → Redis                                                │
│  • Zod env validation via @gah/config                           │
└──────────────┬──────────────────────────────┬───────────────────┘
               │                              │
               ▼                              ▼
        ┌─────────────┐                ┌─────────────┐
        │   MySQL 8   │                │  Redis 7    │
        └─────────────┘                └─────────────┘
```

## Monorepo Layout

### Applications

| App | Package    | Port | Responsibility                            |
| --- | ---------- | ---- | ----------------------------------------- |
| Web | `@gah/web` | 3000 | User-facing UI, SSR/SSG via App Router    |
| API | `@gah/api` | 4000 | Business logic, data access, integrations |

### Shared Packages

| Package       | Purpose                                               |
| ------------- | ----------------------------------------------------- |
| `@gah/config` | ESLint, Prettier, TypeScript configs; Zod env schemas |
| `@gah/types`  | Shared API contracts and domain types                 |
| `@gah/ui`     | Shared React components and design tokens             |

### Dependency Flow

```
@gah/config  ──►  @gah/types  ──►  @gah/ui  ──►  @gah/web
       │                │
       └────────────────┴──────────────►  @gah/api
```

Packages never depend on applications. Applications depend on packages.

## API Architecture (NestJS)

The API follows NestJS modular conventions:

```
apps/api/src/
├── config/           # Runtime env validation
├── prisma/           # Database service (global module)
├── redis/            # Cache service (global module)
├── health/           # Health check module
└── main.ts           # Bootstrap + CORS + global prefix
```

### Design Decisions

1. **Global Prisma & Redis modules** — injected everywhere without re-importing; suitable for cross-cutting infrastructure.
2. **Environment validation at bootstrap** — API fails fast if required env vars are missing or invalid.
3. **Health endpoint** — `/api/v1/health` reports MySQL and Redis connectivity; used by Docker and load balancers.
4. **API prefix** — all routes under `api/v1` for versioning from day one.

## Web Architecture (Next.js 15)

```
apps/web/src/
├── app/              # App Router pages and layouts
├── env.ts            # Validated environment (Zod)
└── ...
```

### Design Decisions

1. **App Router** — file-based routing with server components by default.
2. **Standalone output** — optimized Docker deployment.
3. **Shared UI package** — components live in `@gah/ui`; web imports and styles via CSS.
4. **Env validation** — `src/env.ts` validates at build/runtime; invalid config fails early.

## Data Layer (Prisma + MySQL)

```
apps/api/prisma/
├── schema.prisma     # Data model
├── migrations/       # Version-controlled SQL migrations
└── seed.ts           # Idempotent seed script
```

### Seed System

- Seeds are **idempotent** (upsert-based).
- Tracked via `SeedStatus` model for auditability.
- Run with `pnpm db:seed` or automatically via `prisma migrate reset`.
- Foundation seed marks the database as initialized; feature seeds will be added per domain module.

## Caching Layer (Redis)

Redis is provisioned from day one for:

- Session storage (future auth module)
- Rate limiting
- Cache-aside patterns for hot reads
- Background job queues (future)

The `RedisService` wraps `ioredis` and is available globally in the API.

## Environment Strategy

Each environment is isolated by configuration, not code branching:

| Variable  | Dev                | Staging       | Production       |
| --------- | ------------------ | ------------- | ---------------- |
| `APP_ENV` | `development`      | `staging`     | `production`     |
| Database  | `gah_dev`          | `gah_staging` | `gah_production` |
| Secrets   | Local `.env.local` | CI/CD secrets | CI/CD secrets    |

See [ENVIRONMENTS.md](./ENVIRONMENTS.md) for configuration details.

## Docker Architecture

Docker Compose uses a **base + overlay** pattern:

| File                         | Purpose                              |
| ---------------------------- | ------------------------------------ |
| `docker-compose.yml`         | Base services (MySQL, Redis)         |
| `docker-compose.dev.yml`     | Dev ports and database name          |
| `docker-compose.staging.yml` | Full stack on staging ports          |
| `docker-compose.prod.yml`    | Full stack, no public DB/Redis ports |

### Development Workflow

In development, only **infrastructure** runs in Docker. Apps run natively via `pnpm dev` for fast HMR and debugging.

### Staging / Production Workflow

Full stack (web + api + mysql + redis) runs in containers using multi-stage Dockerfiles.

## Code Quality Pipeline

```
Developer commit
      │
      ▼
  Husky pre-commit
      │
      ▼
  lint-staged
      ├── ESLint --fix (TS/TSX/JS)
      └── Prettier --write (all supported files)
```

Shared configs live in `@gah/config` so every package and app uses the same rules.

## Security Foundations

- Environment secrets are never committed (`.gitignore` blocks `.env`, `.env.local`).
- JWT secret requires minimum 32 characters (validated by Zod).
- CORS is explicitly configured per environment.
- Production Docker overlay does not expose MySQL or Redis ports.
- API runs as non-root user in production containers.

## Extension Points (Future Features)

When building features, follow these conventions:

| Feature          | Location                        | Pattern                              |
| ---------------- | ------------------------------- | ------------------------------------ |
| New API domain   | `apps/api/src/<domain>/`        | NestJS module                        |
| New page/route   | `apps/web/src/app/`             | App Router segment                   |
| Shared type      | `packages/types/src/`           | Export from index                    |
| Shared component | `packages/ui/src/components/`   | Export from index                    |
| DB model         | `apps/api/prisma/schema.prisma` | Migration + seed update              |
| Env variable     | `packages/config/env/`          | Add to Zod schema + `.env.*.example` |

## Technology Versions

| Technology   | Version |
| ------------ | ------- |
| Node.js      | 20 LTS  |
| Next.js      | 15.x    |
| NestJS       | 11.x    |
| Prisma       | 6.x     |
| MySQL        | 8.4     |
| Redis        | 7.x     |
| TypeScript   | 5.8.x   |
| Tailwind CSS | 4.x     |
