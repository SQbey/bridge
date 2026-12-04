# BRIDGE

**Connect Everything. Automate Anything.**

<p>
  <img alt="License" src="https://img.shields.io/badge/license-Apache%202.0-blue">
  <img alt="Made by SQBEY" src="https://img.shields.io/badge/made%20by-SQBEY-8b5cf6">
  <img alt="Status" src="https://img.shields.io/badge/status-MVP-orange">
</p>

### 🧩 Built by **SQBEY**

![BRIDGE dashboard](docs/screenshots/screenshot-dashboard.jpg)

| Landing | Register |
|---|---|
| ![Landing page](docs/screenshots/screenshot-landing.jpg) | ![Register page](docs/screenshots/screenshot-register.jpg) |

| Login | Connections |
|---|---|
| ![Login page](docs/screenshots/screenshot-login.jpg) | ![Connections page](docs/screenshots/screenshot-connections.jpg) |

BRIDGE is an open-source, self-hostable platform for connecting your internet
accounts, services and APIs from a single control center. This repository is
the project's MVP: a real, working foundation — not a visual mockup. Every
button that is wired up performs a real backend action; features that are not
built yet are explicitly marked as **Planned** below instead of faked.

## What actually works today

- **Auth** — email/password registration & login, JWT session cookie, protected API routes.
- **Discord account connection** — real OAuth2 Authorization Code flow against Discord's API (requires your own Discord application credentials).
- **Dashboard** — shows your real connected-account count (no placeholder numbers).
- **Webhook Inspector (API)** — create a unique webhook URL, send it any HTTP request, and read back the stored method/headers/query/body. Sensitive headers are redacted automatically.
- **Self-hosting** — Docker Compose brings up Postgres, Redis, the API and the web app.

## Planned (not implemented yet — do not assume these work)

- GitHub / Google / GitLab / Slack OAuth connections (schema exists, routes don't yet)
- Integration Marketplace
- Visual Workflow Builder (React Flow)
- API Playground UI + saved collections
- Plugin SDK / sandboxed plugin runtime
- Webhook Inspector UI (the backend API exists; there is no frontend page for it yet)
- Notifications center
- 2FA / sessions management in Settings

## Tech stack

| Layer      | Choice                         |
|------------|--------------------------------|
| Frontend   | Next.js 14 (App Router) + TS + Tailwind |
| Backend    | Fastify + TypeScript           |
| Database   | PostgreSQL via Prisma          |
| Cache/Queue| Redis + BullMQ (wired for future workflow jobs) |
| Deployment | Docker Compose                 |

## Getting started

### 1. Configure environment

```powershell
Copy-Item .env.example .env
```

Fill in `DATABASE_URL`, `JWT_SECRET`, and — if you want Discord connections to
work — `DISCORD_CLIENT_ID` / `DISCORD_CLIENT_SECRET` from a Discord
application at https://discord.com/developers/applications, with redirect URI
`http://localhost:4000/integrations/discord/callback`.

### 2. Run with Docker Compose (recommended)

```powershell
docker compose up --build
```

- Web: http://localhost:3000
- API: http://localhost:4000

### 3. Or run locally without Docker

```powershell
npm install
npm run db:migrate --workspace apps/api
npm run dev:api
```

In a second terminal:

```powershell
npm run dev:web
```

Requires a local PostgreSQL and Redis instance matching `.env`.

## Project structure

```
apps/
  api/   Fastify backend (auth, integrations, webhooks, Prisma schema)
  web/   Next.js frontend (landing, auth, dashboard, connections)
docker-compose.yml
```

## Contributing

BRIDGE is licensed under [Apache License 2.0](LICENSE). Issues, discussions
and pull requests are welcome once this repository is pushed to GitHub.

## License

Apache License 2.0, © 2026 **SQBEY** — see [LICENSE](LICENSE).
