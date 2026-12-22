# Companion Messenger

A GitHub-ready PWA starter for a WhatsApp-inspired messenger with an AI-companion layer. It includes a responsive chat-first UI, story/status rail, companion profile drawer, server-side Gemini route scaffold, Google OAuth configuration, and a PostgreSQL/pgvector data model.

> This is a launchable **starter**, not a finished production messaging network. Real-time delivery, durable offline sync, media storage, E2EE, payments, and moderation require deployment-specific infrastructure and security review. The UI runs with seeded demo conversations before credentials are configured. PWA installation is enabled in production builds; offline shell caching and an IndexedDB message outbox are included as starter primitives.

## Stack
- Next.js App Router + React + TypeScript
- Auth.js v5 Google OAuth (server-side session)
- PostgreSQL + Prisma; SQL extension for pgvector
- Gemini API called only from a server route
- Tailwind CSS v4 + Lucide icons
- Installable PWA manifest + service worker shell cache
- IndexedDB pending-message outbox scaffold

## Run locally
1. Install Node.js 20.9+ and PostgreSQL 15+.
2. Copy `.env.example` to `.env` and fill values.
3. Create a database, then run:
   ```bash
   npm install
   npx prisma generate
   npx prisma db push
   npm run dev
   ```
4. Open http://localhost:3000.

Without Google OAuth credentials, the chat UI still loads in demo mode; sign-in will require valid Google credentials.

## Google OAuth setup
In Google Cloud Console, create an OAuth 2.0 Web application credential. Add:
- Authorized JavaScript origin: `http://localhost:3000`
- Authorized redirect URI: `http://localhost:3000/api/auth/callback/google`
For production, add your exact HTTPS domain and matching callback URI. Auth.js requests the standard `openid email profile` identity scopes. Set `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET`, and a strong `AUTH_SECRET`.

## Deploy
- Push this folder to GitHub.
- Import the repository into Vercel (or another Node hosting provider).
- Provision PostgreSQL and set all required environment variables.
- Set the production OAuth redirect URI to `https://YOUR_DOMAIN/api/auth/callback/google`.
- Run Prisma migrations as part of deployment.

## Important production hardening
- Add a dedicated WebSocket gateway (Socket.IO/ws) with authenticated handshake and per-conversation ACL checks.
- Implement durable outbox/inbox queues (Redis + BullMQ) and idempotency keys; do not rely on browser memory as a message queue.
- Use IndexedDB/SQLite for client offline persistence and a sync cursor protocol.
- Implement E2EE with audited libraries and a reviewed key lifecycle. Do not invent your own cryptography.
- Use private object storage with short-lived signed upload/download URLs and lifecycle rules.
- Apply PostgreSQL RLS or strict tenant-scoped repository methods to every query. The included schema stores `userId` on tenant-owned rows; enforce it in every production query.
- Add abuse controls, rate limits, audit logs, backups, deletion/export workflows, consent controls for proactive messages, and observability.
- AI companion scores are fictional interaction-state controls, not clinical or psychological assessments. Keep user safety, consent, and boundaries above persona behavior.

## Included API
- `GET /api/health` – health check
- `POST /api/companion/respond` – authenticated Gemini response scaffold; requires `GEMINI_API_KEY`
- Auth.js endpoints under `/api/auth/*`

## AI Core 3.0

The response route now uses a best-effort Gemini Flash routing pass, a fast/deep model selection step, and a deterministic 19-axis fictional persona-state engine. See [docs/AI_CORE.md](docs/AI_CORE.md) for the request flow and important persistence/security gaps. The psyche state is currently recalculated from baseline per request; persistent per-companion state and owner-scoped memory retrieval remain future work.

## Data model
`prisma/schema.prisma` contains users, sessions, companions, psyche state, shared notes, memories, messages, groups, stories, media, and schedule logs. Enable pgvector using `prisma/extensions/enable-pgvector.sql` before using vector search.


## PWA notes
Build with `npm run build` and run with `npm start` to test installation. In Chrome/Edge, use the browser install icon or menu. The service worker caches the app shell and static assets; authenticated API responses are deliberately never cached. The IndexedDB helper persists an outbox record before the UI treats a message as queued. A production sync worker and server idempotency endpoint are still required to deliver queued messages after reconnect.

## Mobile-first behavior
The interface uses a responsive layout and mobile bottom navigation. For a native Android/iOS store release, package the PWA using Capacitor or build a native shell after the backend APIs and permissions have been completed.


## Mira 4.0 — Persistent Memory & Identity

See [`docs/AI_CORE_4.md`](docs/AI_CORE_4.md) for persistent conversation history, owner-scoped companion identity, 19-axis psyche persistence, and shared-note APIs. This is a development milestone; see the limitations in that document before production use.
