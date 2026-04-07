# waypoint-events

Event processing service for the Waypoint project tracking platform. Receives webhook events from [waypoint-api](https://github.com/jennamansueto/waypoint-api) and handles notifications, digests, and async processing.

## Architecture

```
waypoint-api
      │
      ▼  POST /webhooks/ingest
waypoint-events (this service)
      │
      ├── Email notifications (mock)
      ├── Slack messages (mock)
      └── Daily digest aggregation
```

## Tech Stack

- **Runtime:** Node.js + TypeScript
- **Framework:** Express
- **Notifications:** In-memory mock (email + Slack)

## Getting Started

```bash
npm install
npm run dev     # start on http://localhost:4000
```

## Webhook Events

The service processes these events from waypoint-api:

| Event | Handler | Description |
|-------|---------|-------------|
| `task.created` | `taskCreated.ts` | Notifies assignee, adds to digest |
| `task.assigned` | `taskAssigned.ts` | Notifies new/previous assignee via email + Slack |
| `task.updated` | *(logged only)* | Logs task changes |
| `comment.added` | `commentAdded.ts` | Notifies task assignee of new comment |

### Webhook Payload Format

```json
{
  "event": "task.created",
  "timestamp": "2025-01-15T10:30:00.000Z",
  "payload": {
    "task": { "id": "...", "title": "...", "assignee_id": "..." }
  }
}
```

## Known Issues

- **Duplicate notifications on team assignment:** When a task is assigned to a team, each team member receives an individual notification instead of a single grouped notification. See `taskAssigned.ts` and the corresponding test case.

## Testing

```bash
npm test          # run tests with coverage
```

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `4000` | Server port |
| `API_BASE_URL` | `http://localhost:3001` | waypoint-api URL for member lookups |
| `DIGEST_INTERVAL_MS` | `3600000` | Digest send interval (ms) |
