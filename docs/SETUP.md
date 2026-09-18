# Local Setup Guide

Step-by-step instructions for running General Assembly Hub on your machine.

## Prerequisites

| Tool           | Version | Verify      |
| -------------- | ------- | ----------- |
| Node.js        | 20+     | `node -v`   |
| pnpm           | 9+      | `pnpm -v`   |
| Docker Desktop | Latest  | `docker -v` |
| Git            | Latest  | `git -v`    |

Install pnpm if needed:

```bash
corepack enable
corepack prepare pnpm@10.6.5 --activate
```

## Step 1 — Clone and Install

```bash
git clone <repository-url> general-assembly-hub
cd general-assembly-hub
pnpm install
```

Husky hooks are installed automatically via the `prepare` script. Prisma client generation runs via the API package `postinstall` script.

If Prisma client is missing after install, run:

```bash
pnpm db:generate
```

## Step 2 — Environment Files

Create local environment files from the examples:

```bash
cp apps/web/.env.example apps/web/.env.local
cp apps/api/.env.example apps/api/.env.local
cp docker/.env.example docker/.env
```

### Required: JWT Secret

Generate a secure JWT secret for the API:

```bash
# macOS / Linux
openssl rand -base64 48

# Windows (PowerShell)
[Convert]::ToBase64String((1..48 | ForEach-Object { Get-Random -Maximum 256 }))
```

Paste the output into `JWT_SECRET` in `apps/api/.env.local`.

## Step 3 — Start Docker Infrastructure

```bash
pnpm docker:dev
```

This starts:

- **MySQL** on port `3306` (database: `gah_dev`)
- **Redis** on port `6379`

Verify containers are healthy:

```bash
docker compose -f docker/docker-compose.yml -f docker/docker-compose.dev.yml ps
```

## Step 4 — Database Setup

```bash
# Generate Prisma client
pnpm db:generate

# Apply migrations
pnpm db:migrate

# Seed foundation data
pnpm db:seed
```

Expected seed output:

```
🌱 Seeding General Assembly Hub database...
✅ Seed completed successfully
```

## Step 5 — Start Development

```bash
pnpm dev
```

Turborepo starts both apps concurrently:

| Service | URL                                 |
| ------- | ----------------------------------- |
| Web     | http://localhost:3000               |
| API     | http://localhost:4000/api/v1        |
| Health  | http://localhost:4000/api/v1/health |

## Step 6 — Verify

1. Open http://localhost:3000 — you should see the foundation landing page.
2. Open http://localhost:4000/api/v1/health — response should show `"status": "ok"` with database and redis `"up"`.

## Optional Tools

### Prisma Studio

Visual database browser:

```bash
pnpm db:studio
```

Opens at http://localhost:5555

### Linting and Formatting

```bash
pnpm lint          # Check all packages
pnpm lint:fix      # Auto-fix ESLint issues
pnpm format        # Format with Prettier
pnpm format:check  # Check formatting without writing
pnpm typecheck     # TypeScript validation
```

## Troubleshooting

### Port already in use

Change ports in your `.env.local` files:

```
# apps/api/.env.local
PORT=4001

# docker/.env
MYSQL_PORT=3307
REDIS_PORT=6380
```

### MySQL connection refused

Ensure Docker containers are running and healthy:

```bash
pnpm docker:dev:down
pnpm docker:dev
```

Wait 30 seconds for MySQL initialization, then retry migrations.

### Prisma migration errors

Reset the development database (destroys local data):

```bash
pnpm --filter @gah/api db:reset
```

### Environment validation errors

The app fails fast with a clear Zod error listing missing or invalid variables. Cross-check your `.env.local` against the corresponding `.env.example` file.

## Stopping Services

```bash
# Stop dev servers: Ctrl+C in the terminal running pnpm dev

# Stop Docker infrastructure
pnpm docker:dev:down
```
