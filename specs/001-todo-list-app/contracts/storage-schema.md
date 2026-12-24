# Contract: Persisted Task Storage (localStorage)

**Version**: 1 | **Key**: value of `config.storageKey` (default `todo-app.tasks`)

## Format

The value is a JSON string of this envelope:

```json
{
  "version": 1,
  "tasks": [
    {
      "id": "3f1c2a9e-8b7d-4e6f-9a01-2b3c4d5e6f70",
      "title": "Buy milk",
      "completed": false,
      "createdAt": "2026-12-09T10:15:00.000Z"
    }
  ]
}
```

| Path | Rule |
|------|------|
| `version` | Literal `1` |
| `tasks` | Array (may be empty) |
| `tasks[].id` | UUID string; unique within `tasks` |
| `tasks[].title` | String; equals its trimmed form; length 1–200 |
| `tasks[].completed` | Boolean |
| `tasks[].createdAt` | ISO-8601 datetime string with `Z` offset |
| extra properties | Not allowed at any level (strict objects) |

## Read behavior

| Stored value | Outcome |
|--------------|---------|
| Key absent | Valid; empty list |
| Valid envelope | Valid; tasks in stored order |
| Not JSON, wrong `version`, schema violation, duplicate `id` | `saved-data-invalid` (startup error screen; or, for a cross-tab event, the same error screen) |

Reads never repair, coerce, or partially accept data.

## Write behavior

- After every state change, the full envelope is written with `JSON.stringify`.
- Only data that passes the schema is written (the reducer only produces valid tasks).
- If `setItem` throws (e.g., quota exceeded), the app shows a persistent, non-blocking alert
  "Your changes could not be saved." and logs `{ event: "save-failed", detail }`.
- "Start fresh" (after confirmation) calls `removeItem(key)` then reloads.

## Cross-tab events

- Other tabs react to the `storage` event for this key only; `newValue` is read using the same
  read behavior; `newValue === null` means an empty list.

## Contract tests (required)

- Accepts: empty list; single task; 500 tasks; 200-character title; emoji/markup titles.
- Rejects: invalid JSON; `version` ≠ 1; missing field; extra field; empty or untrimmed title;
  201-character title; non-boolean `completed`; non-UUID `id`; duplicate `id`; bad `createdAt`.
- Round-trip: any valid list written then read is deep-equal to the original.
