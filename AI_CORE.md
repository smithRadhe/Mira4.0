# Mira AI Core 3.0 — first implementation slice

This release adds a server-side two-pass Gemini response pipeline and a deterministic 19-axis interaction-state engine.

## Request flow

1. Auth.js session is required.
2. Zod validates the request and bounds message/history sizes.
3. Gemini Flash classifies intent and response depth (best-effort; a classifier failure falls back to a normal chat response).
4. The server evolves the fictional persona state using deterministic interaction signals and gentle homeostasis.
5. Flash handles brief turns; the configured Pro model handles deep or care-sensitive turns.
6. The response includes the reply, routing metadata, mood labels, and 19-axis state for future UI instrumentation.

## Psyche axes

Affection, trust, curiosity, joy, calm, energy, playfulness, confidence, empathy, creativity, openness, focus, patience, warmth, assertiveness, sensitivity, humor, independence, and longing.

These values are fictional character-behavior controls. They are not a diagnosis, clinical assessment, or measurement of the user.

## Current limitations

- The state currently starts from a baseline for each API request. Persisting and loading state per authenticated owner/companion is the next backend step.
- `characterId` is validated but not yet loaded from PostgreSQL. Before production, fetch the companion with both `id` and `userId = session.user.id`; load its identity core, notes, and memory under the same tenant boundary.
- The current memory context is only the bounded recent-message window sent by the client. No embeddings or retrieval are active yet.
- No proactive scheduler, image generation, TTS, WebSocket delivery, or E2EE is implemented by this slice.
- Gemini API calls require a valid server-side `GEMINI_API_KEY`. Never expose it as a `NEXT_PUBLIC_` variable.
- This route requires a valid Auth.js session. Configure Google OAuth before testing the authenticated API.

## Configuration

`GEMINI_MODEL_FAST=gemini-2.5-flash` and `GEMINI_MODEL_DEEP=gemini-2.5-pro` are defaults in `.env.example`. Use model names available to your Google AI Studio / Vertex AI project.
