# Quickstart & Validation Guide: Simple To-Do List

**Feature**: [spec.md](./spec.md) | **Plan**: [plan.md](./plan.md)

## Prerequisites

- Node.js 22 LTS and npm
- Playwright browsers: `npx playwright install` (first run only)

## Setup and run

```bash
npm install
npm run dev          # http://localhost:5173
```

Optional: set `VITE_STORAGE_KEY` in `.env.local` to use a different storage key.

## Quality gates (constitution order)

```bash
npm run typecheck    # tsc --noEmit — zero errors
npm run lint         # ESLint + Prettier check — zero errors/warnings
npm run test:cov     # Vitest unit/component/contract — 100% coverage thresholds
npm run test:e2e     # Playwright — all user stories
npm run build        # production build
```

All five MUST pass before merge.

## Manual validation scenarios

Element names follow [contracts/ui-contract.md](./contracts/ui-contract.md).

| # | Story / Req | Steps | Expected |
|---|-------------|-------|----------|
| 1 | US1, FR-001 | Type "Buy milk", press Enter | Task appears; input cleared; "1 item left" |
| 2 | FR-002 | Submit "   " | "Task title cannot be empty."; no task added |
| 3 | FR-003 | Paste 205 characters | Counter "205/200" flagged; Add blocked with limit message; text intact |
| 4 | US2, FR-005/006 | Check the task's checkbox | Row shown completed, still visible; "0 items left" |
| 5 | US3, FR-007 | Add 2 tasks, complete 1; click each filter | All: 2, Active: 1, Completed: 1; pressed filter indicated |
| 6 | US4, FR-008a | Delete a task, click "Undo" within 5 s | Task returns at the same position and state |
| 7 | FR-008a | Delete a task, wait 5 s | Notice disappears; task stays gone after reload |
| 8 | FR-011 | Reload the page | All tasks and completion states preserved; filter back to "All" |
| 9 | FR-011a | Open a second tab; add/toggle/delete in tab 1 | Tab 2 updates within 1 s without reload |
| 10 | FR-012/012a | In DevTools set `localStorage["todo-app.tasks"] = "{bad"`; reload | Error screen; "Start fresh" → confirm → empty list; Cancel leaves data |
| 11 | FR-012 | Block site storage in browser settings; reload | "Your browser is blocking storage…" screen, no list |
| 12 | FR-013 | Do scenarios 1, 4, 5, 6 with keyboard only | All operable; focus visible |
| 13 | FR-014 | Add `<b>hi</b>` | Displayed literally |

Each scenario is also automated in `e2e/` (scenario 11 via a context with storage disabled).

## Validation run — 2026-12-10

Scenarios were validated through their automated equivalents on Chromium, Firefox, and WebKit
(90/90 Playwright runs passed). No manual click-through has been recorded yet.

| # | Automated in | Result |
|---|--------------|--------|
| 1, 2, 3, 13 | `e2e/us1-add-tasks.spec.ts` | Pass |
| 4 | `e2e/us2-complete-tasks.spec.ts` | Pass |
| 5 | `e2e/us3-filter-tasks.spec.ts` | Pass |
| 6, 7 | `e2e/us4-delete-tasks.spec.ts` (7 uses a controlled clock) | Pass |
| 8 | `us1` reload test + `us3` filter-reset test | Pass |
| 9 | Second-page tests in `us1`, `us2`, `us4` | Pass |
| 10 | `e2e/startup.spec.ts` | Pass |
| 11 | `e2e/startup.spec.ts` — storage access made to throw `SecurityError`, simulating blocked site data rather than changing real browser settings | Pass |
| 12 | `e2e/accessibility.spec.ts` (WebKit uses Alt+Tab, its convention for reaching buttons) | Pass |

Quality gates on the same date: `typecheck` 0 errors · `lint` 0 errors/warnings ·
`test:cov` 144 tests, 100% statements/branches/functions/lines · `build` succeeded ·
`test:e2e` 90/90.
