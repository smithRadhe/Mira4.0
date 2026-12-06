# Architecture & protocol notes

## Runtime flow
```mermaid
flowchart TD
 U[Browser / PWA] --> A[Auth.js session]
 A --> UI[Chat UI + IndexedDB outbox]
 UI --> API[Next.js API]
 API --> ACL[User / companion ownership guard]
 ACL --> F[Fast filter: intent, sentiment, urgency]
 F --> MEM[Short + medium + vector memory retrieval]
 MEM --> EXPECT[Expectation & modality classifier]
 EXPECT --> ROUTE{Response modality}
 ROUTE -->|Text| FLASH[Gemini Flash / Pro]
 ROUTE -->|Image| IMG[Image generation provider]
 ROUTE -->|Voice| TTS[Speech generation provider]
 FLASH --> SAVE[Persist message]
 IMG --> SAVE
 TTS --> SAVE
 SAVE --> UI
 SAVE --> WORKER[Async memory + psyche updater]
 WORKER --> DB[(PostgreSQL + pgvector)]
```

## WebSocket event envelope (gateway implementation)
All events include `eventId` (UUID), `conversationId`, `sentAt` (ISO-8601), and an authenticated server-derived `userId`. Never trust a userId sent by the client.

### Client -> server
```json
{"type":"message.send","eventId":"uuid","conversationId":"c_123","clientMessageId":"local_uuid","payload":{"text":"Hello","replyTo":"msg_8","media":[]}}
{"type":"message.read","eventId":"uuid","conversationId":"c_123","payload":{"throughMessageId":"msg_9"}}
{"type":"typing.set","eventId":"uuid","conversationId":"c_123","payload":{"active":true}}
```
### Server -> client
```json
{"type":"message.ack","eventId":"uuid","conversationId":"c_123","payload":{"clientMessageId":"local_uuid","messageId":"msg_10","status":"sent"}}
{"type":"message.delivered","eventId":"uuid","conversationId":"c_123","payload":{"messageId":"msg_10","deliveredAt":"2026-01-01T12:00:00Z"}}
{"type":"message.read.receipt","eventId":"uuid","conversationId":"c_123","payload":{"throughMessageId":"msg_10","readAt":"2026-01-01T12:01:00Z"}}
{"type":"typing.state","eventId":"uuid","conversationId":"c_123","payload":{"userId":"u_2","active":true,"expiresInMs":5000}}
```

## REST surface to implement
- `GET /api/profile/:id?since=<etag>`: return `304` when unchanged; otherwise `{ profile, etag }`. Enforce visibility using privacy ACLs on the server.
- `GET /api/companions/:id/memories`: paginated, owner-scoped mind map.
- `PATCH /api/companions/:id/notes/:noteId`: owner-only note edit.
- `POST /api/stories`: create story; enforce `expiresAt <= createdAt + 24h`.
- `GET /api/stories/feed`: fan-out-on-read initially; filter expired rows and privacy audience.
- `POST /api/stories/:id/views`: idempotent view receipt, one per viewer/story.
- `POST /api/media/presign`: return short-lived signed upload URL; upload bytes directly to object storage, not over WebSocket.

## Offline-first message lifecycle
1. Create a local message with UUID and status `pending`.
2. Persist to IndexedDB/SQLite before attempting network send.
3. Send using `clientMessageId` as idempotency key.
4. Server commits message and returns `message.ack`.
5. Mark local message `sent`; recipient ACK marks `delivered`; read receipt marks `read`.
6. On reconnect, replay pending messages in creation order; server deduplicates by `(senderId, clientMessageId)`.

## Gemini processing pipeline
- Flash extracts intent, sentiment, urgency, expectation, and candidate memories in strict JSON.
- Retrieve top-K memories with both `user_id` and `companion_id` constraints.
- Deterministic expectation router chooses text / image / voice; model cannot bypass consent, policy, or budget limits.
- Pro model synthesizes the response with identity core, baseline traits, current psyche, shared notes, selected memories, and last 40 messages.
- Background worker extracts candidate memory facts; user can inspect, edit, and delete them.
- Never infer hidden mental states as facts. Store confidence and provenance for extracted memories.

## Psyche state contract
The 19 axes are normalized to 0–100. Store `baseline` separately from `current`; use bounded updates and exponential reversion to baseline for volatile dimensions:
`current(t+dt) = baseline + (current(t)-baseline) * exp(-lambda*dt) + delta`.
Clamp after each transition. Treat the scores as fictional character-state controls, not measurements of the user.
