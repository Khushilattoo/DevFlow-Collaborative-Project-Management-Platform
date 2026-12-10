# Task activity timeline

The task activity screen is available at `/projects/:projectId/tasks/:taskId/activity`. Its reusable `ActivityTimeline` component can be embedded in other task views.

## API contract

The client uses the shared `apiRequest` helper and requests the versioned endpoint:

```http
GET /api/v1/tasks/:taskId/activity?page=1&limit=20
```

The response follows the collection envelope documented in [Pagination Guide](./PAGINATION.md):

```json
{
  "success": true,
  "data": {
    "items": [
      {
        "id": "activity-id",
        "type": "task.created | task.updated | task.assigned | comment.created | task.status_changed",
        "createdAt": "2026-12-10T10:30:00.000Z",
        "actor": { "displayName": "Alex", "isActive": true },
        "changedFields": ["title"],
        "previousStatus": "Todo",
        "status": "In progress",
        "assignee": { "displayName": "Alex", "isActive": true },
        "comment": { "body": "A short comment" }
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 34,
      "totalPages": 2,
      "hasNextPage": true,
      "hasPrevPage": false
    }
  }
}
```

The backend remains responsible for authentication, task access, and authorization. The frontend does not infer access from local user state. The client requests page 1 first, merges later pages by event ID, and sorts the loaded events oldest-to-newest for a stable timeline. The API should return pages newest-first, ordered by `createdAt DESC, id DESC`, and use the shared pagination metadata.

## Safe rendering

Only known event types and a small allowlist of changed field names are summarized. Arbitrary metadata, raw payloads, and internal IDs are never displayed. Comment text is rendered as plain React text and truncated for readability. Missing, deleted, or deactivated actors display as “Former member”. Dates are formatted using the browser locale and expose a full localized date/time through the time element's accessible label.

## States and accessibility

The timeline includes initial loading, empty, request error, retry, incremental loading, and end-of-history states. The “Load older activity” button remains available as a keyboard-accessible fallback when automatic loading via Intersection Observer is unavailable. Timeline events use an ordered list and timestamps use semantic `time` elements.
