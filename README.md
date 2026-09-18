# General Assembly Hub

Production-grade monorepo foundation for the General Assembly Hub platform.

## Tech Stack

| Layer          | Technology                                           |
| -------------- | ---------------------------------------------------- |
| Web            | Next.js 15 (App Router), TypeScript, Tailwind CSS v4 |
| API            | NestJS 11, TypeScript                                |
| Database       | MySQL 8.4 via Prisma ORM                             |
| Cache          | Redis 7                                              |
| Monorepo       | pnpm workspaces + Turborepo                          |
| Quality        | ESLint 9, Prettier, Husky, lint-staged               |
| Infrastructure | Docker Compose (dev / staging / production)          |

## Repository Structure

```
general-assembly-hub/
├── apps/
│   ├── web/                 # Next.js frontend
│   └── api/                 # NestJS backend + Prisma
├── packages/
│   ├── config/              # ESLint, Prettier, TS configs, env validation
│   ├── types/               # Shared TypeScript contracts
│   └── ui/                  # Shared React component library
├── docker/                  # Docker Compose overlays + Dockerfiles
└── docs/                    # Architecture and setup documentation
```

## Quick Start

### Prerequisites

- Node.js 20+
- pnpm 9+
- Docker Desktop (for MySQL and Redis)

### 1. Install dependencies

```bash
pnpm install
```

### 2. Configure environment

```bash
cp apps/web/.env.example apps/web/.env.local
cp apps/api/.env.example apps/api/.env.local
cp docker/.env.example docker/.env
```

Update secrets in `apps/api/.env.local` (especially `JWT_SECRET`).

### 3. Start infrastructure

```bash
pnpm docker:dev
```

### 4. Initialize database

```bash
pnpm db:generate
pnpm db:migrate
pnpm db:seed
```

### 5. Start development servers

```bash
pnpm dev
```

| Service      | URL                                 |
| ------------ | ----------------------------------- |
| Web          | http://localhost:3000               |
| API          | http://localhost:4000/api/v1        |
| Health check | http://localhost:4000/api/v1/health |

## Scripts

| Command               | Description                        |
| --------------------- | ---------------------------------- |
| `pnpm dev`            | Start all apps in development mode |
| `pnpm build`          | Build all packages and apps        |
| `pnpm lint`           | Run ESLint across the monorepo     |
| `pnpm format`         | Format code with Prettier          |
| `pnpm typecheck`      | Run TypeScript checks              |
| `pnpm db:migrate`     | Run Prisma migrations (dev)        |
| `pnpm db:seed`        | Seed the database                  |
| `pnpm docker:dev`     | Start MySQL + Redis for local dev  |
| `pnpm docker:staging` | Start full staging stack           |
| `pnpm docker:prod`    | Start full production stack        |

## Documentation

- [Architecture Overview](./docs/ARCHITECTURE.md)
- [Local Setup Guide](./docs/SETUP.md)
- [Environment Configuration](./docs/ENVIRONMENTS.md)

## Environments

Three first-class environments are supported:

| Environment   | Purpose                   | Config                      |
| ------------- | ------------------------- | --------------------------- |
| `development` | Local development         | `.env.local` + Docker infra |
| `staging`     | Pre-production validation | `.env.staging.example`      |
| `production`  | Live deployment           | `.env.production.example`   |

See [docs/ENVIRONMENTS.md](./docs/ENVIRONMENTS.md) for full details.

## What's Included (Foundation Only)

- Monorepo scaffolding with shared packages
- Environment validation (Zod) for web and API
- Prisma schema, initial migration, and seed system
- Health check endpoint (MySQL + Redis)
- Docker development environment
- Git hooks (Husky + lint-staged)
- ESLint and Prettier configuration

## What's Not Included Yet

Feature modules (auth, user management, business domains) are intentionally out of scope for this foundation phase.
