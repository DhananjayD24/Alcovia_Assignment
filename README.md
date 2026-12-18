# Alcovia assistant tools

Eight Express tools backed by the original JSON files. No database, model, API keys or external notifications.

## Run from the repository root

| Environment | Start from a fresh checkout | Run tests |
| --- | --- | --- |
| Docker Compose | `docker compose up --build` | In another terminal, `docker compose exec api npm test` |
| Node.js 24 with npm | `npm ci && npm start` | `npm test` |

In Windows PowerShell 5, run `npm ci` and `npm start` on separate lines. Tests use Node's built-in runner and Supertest with isolated logs. Stop Compose with `docker compose down`.

Open [GET /tools](http://localhost:3000/tools) for descriptions and JSON argument schemas. Send JSON to `POST /tools/<name>`, for example `{"caller_id":"P004","role":"parent","args":{}}` to `/tools/list_students`. See [the eight examples](data/sample_calls.json). Check `ok` before reading `data` or `error.code`.

## Access and state

- The app must supply authenticated identity. Zod rejects extra arguments. Teens see themselves, parents and coaches need reciprocal links. Unknown and inaccessible IDs both return `forbidden` to avoid revealing enrollment. P004 has siblings under different coaches, ST008 has two parents, and C02 has two Aaravs. Ask which ID to use when names overlap.
- Keep this service on a trusted network. It listens on all interfaces (default port 3000, configurable via `PORT`). Compose publishes only on localhost. **POST /reset is an unauthenticated test endpoint** that reloads the dataset and clears the private `actions_log.jsonl`.
- One process holds changes in memory. The log records successful actions before applying changes and may contain sensitive text. Restarting does not replay it. Removing the container discards its log.

## Data decisions

- Use `meta.now` (21 Dec 2026, 10 AM IST). Compare instants across UTC and IST. Collapse duplicate S057. S006 is past despite its scheduled label. Unfiltered lists include cancellations. Only family summaries are exposed, even to coaches. Internal notes include private details and an injected instruction.
- Normalize lowercase student references and day/month/year progress dates. Bounds are inclusive. ST015 has no roadmap (`not_found`) or progress (empty list). L057 explicitly disputes ST002's completed prototype, so the roadmap requests clarification.
- FAQ search ranks keywords after audience filtering and keeps the newest answer per question. Only coaches see internal FAQs. Unmatched queries return an empty list.
- F017 supersedes F002. Require 12 hours before both starts and count three successful moves per student per calendar month of request. Reject paused students' moves, overlaps for either participant and new bookings during Dec 30 through Jan 3 IST (F016). Keep existing S068 visible despite that conflict. Paused students retain reads and support access.
