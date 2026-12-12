# Mira 4.0 — Copy/Paste Starter

Mira is a Next.js companion messenger starter with Google sign-in, PostgreSQL persistence, Gemini responses, shared notes, and a fictional 19-axis persona state.

## Requirements
- Node.js 20 or newer
- PostgreSQL database
- Google OAuth credentials
- Gemini API key

## Run locally
1. Copy `.env.example` to `.env`.
2. Fill in `DATABASE_URL`, `AUTH_SECRET`, Google OAuth credentials, and `GEMINI_API_KEY`.
3. Install and prepare:

```bash
npm install
npx prisma generate
npx prisma db push
npm run dev
```

4. Open http://localhost:3000.

## Deploy
Push the complete repository to GitHub, import it into Vercel, add the same environment variables in Vercel Project Settings, then deploy. In Google Cloud OAuth settings, add your deployed domain to Authorized JavaScript origins and `https://YOUR_DOMAIN/api/auth/callback/google` to Authorized redirect URIs.

## Features
- Google sign-in using Auth.js
- Owner-scoped companion and note APIs
- Persistent conversation history in PostgreSQL
- Gemini-powered replies (server-side key)
- Persistent fictional persona-state axes
- Shared notes included in later AI context
- Responsive dark emerald interface

## Important limitations
This is a starter, not a finished production messenger. It does not yet include real-time human-to-human chat, media upload, end-to-end encryption, push notifications, automatic fact extraction, vector embeddings, or a fully replaying offline outbox. Do not store highly sensitive information until a proper security review and encryption design are implemented.
