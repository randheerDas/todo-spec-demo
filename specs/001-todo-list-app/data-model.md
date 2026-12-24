# Data Model: Simple To-Do List

**Feature**: [spec.md](./spec.md) | **Plan**: [plan.md](./plan.md) | **Date**: 2026-12-09

Schemas below are normative; the implementation defines them once with Zod and infers the
TypeScript types (Constitution Principle III). The persisted format is specified in
[contracts/storage-schema.md](./contracts/storage-schema.md).

## Task

| Field | Type | Rules |
|-------|------|-------|
| `id` | string | UUID v4 (from `crypto.randomUUID()`); unique within the list; immutable |
| `title` | string | Trimmed; length 1–200 (counted in characters); immutable after creation |
| `completed` | boolean | `false` on creation; toggled by the user |
| `createdAt` | string | ISO-8601 UTC timestamp set at creation; immutable |

**List-level rules**

- Tasks are kept in an ordered array; array order is display order (creation order, FR-004).
  `createdAt` is informational and not re-sorted on load.
- `id` values MUST be unique across the array; a duplicate makes saved data invalid.
- Duplicate titles are allowed.
- Maximum expected size: 500 tasks (SC-002); no hard cap is enforced.

### State transitions

```text
            add (valid title)
  (none) ─────────────────────▶ Active
                                 │  ▲
                  toggle         │  │  toggle
                                 ▼  │
                               Completed

  Active | Completed ──delete──▶ PendingUndo (in memory only, 5 s)
  PendingUndo ──undo──▶ previous state, at original index (clamped to list length)
  PendingUndo ──5 s elapse / another delete / reload──▶ (gone, permanent)
```

## Title input (transient, not persisted)

Validation of the text field in the add form (FR-002, FR-003):

| Condition (after trim) | Result | Message |
|------------------------|--------|---------|
| length = 0 | invalid: `empty` | "Task title cannot be empty." |
| length > 200 | invalid: `too-long` | "Task title must be 200 characters or fewer." |
| 1 ≤ length ≤ 200 | valid | — |

- Raw input is never truncated; the live counter shows `<trimmed length>/200` and is marked as
  over the limit when length > 200.
- Validation result is a discriminated union:
  `{ ok: true, title } | { ok: false, error: "empty" | "too-long" }`.

## Filter (transient, per tab)

- Type: `"all" | "active" | "completed"`; default `"all"`; not persisted (spec Assumptions).
- `all` → every task; `active` → `completed === false`; `completed` → `completed === true`.

## Pending deletion (transient, per tab)

| Field | Type | Rules |
|-------|------|-------|
| `task` | Task | Snapshot of the deleted task |
| `index` | number | Position in the list at deletion time |

At most one exists at a time; it expires 5 seconds after creation.

## App configuration

| Field | Source | Rules |
|-------|--------|-------|
| `storageKey` | `VITE_STORAGE_KEY` | Optional; non-empty string; default `todo-app.tasks` |

## Startup result

Discriminated union produced before first render:

- `{ status: "ok", config, initialTasks: Task[] }`
- `{ status: "error", reason, detail: string }` where `reason` ∈
  `config-invalid` | `storage-unavailable` | `crypto-unavailable` | `saved-data-invalid`

A missing storage key (first run) is **ok** with `initialTasks = []`.
