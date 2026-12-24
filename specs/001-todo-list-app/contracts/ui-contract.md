# Contract: User Interface (accessible roles and names)

This contract fixes the accessible structure that component and end-to-end tests query
(by role and accessible name, per Constitution Principle IV). Visual styling is not part of it.

## Main screen

| Element | Role | Accessible name / content |
|---------|------|---------------------------|
| Page heading | `heading` (level 1) | "To-Do List" |
| Add form | `form` | "Add task" |
| Title input | `textbox` | "Task title" |
| Character counter | text, linked to input via `aria-describedby` | "`n`/200"; has `data-over-limit="true"` when n > 200 |
| Add button | `button` | "Add" (Enter in the input also submits) |
| Validation message | `alert` | "Task title cannot be empty." or "Task title must be 200 characters or fewer." |
| Filter group | `group` | "Filter tasks" |
| Filter buttons | `button` with `aria-pressed` | "All", "Active", "Completed" |
| Task list | `list` | "Tasks" |
| Task row | `listitem` | Contains the title as plain text |
| Completion toggle | `checkbox` | "Mark \"<title>\" as completed"; checked when completed |
| Delete button | `button` | "Delete \"<title>\"" |
| Items left | `status` | "1 item left" / "`n` items left" (active count, regardless of filter) |
| Empty state | text | All: "No tasks yet."; Active: "No active tasks."; Completed: "No completed tasks." |
| Save error | `alert` | "Your changes could not be saved." |

Behavior:

- Successful add clears the input and keeps focus in it; validation messages clear once the
  input changes.
- Completed rows carry `data-completed="true"` (styled with strike-through).
- After deleting, focus moves to the next row's checkbox, else the previous row's, else the
  title input.

## Undo notice

| Element | Role | Accessible name / content |
|---------|------|---------------------------|
| Notice | `status` (polite live region) | "Task deleted" |
| Undo button | `button` | "Undo" |

Visible for 5 seconds; replaced by a newer deletion; Undo returns focus to the restored row.

## Startup error screen

| Element | Role | Accessible name / content |
|---------|------|---------------------------|
| Heading | `heading` (level 1) | "Something went wrong" |
| Message | `alert` | Reason-specific text (below) |
| Start fresh button | `button` | "Start fresh" — only for `saved-data-invalid` |
| Confirm dialog | `alertdialog` | "Delete saved tasks?" with buttons "Delete and start fresh" and "Cancel" |

Messages by reason:

- `config-invalid`: "The app is misconfigured and cannot start."
- `storage-unavailable`: "Your browser is blocking storage, so tasks cannot be saved."
- `crypto-unavailable`: "Your browser is missing features this app needs."
- `saved-data-invalid`: "Your saved tasks could not be loaded."
