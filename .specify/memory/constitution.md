<!--
Sync Impact Report
==================
Version change: 1.0.0 → 1.1.0
Bump rationale: MINOR. Adds a new principle (VI) and expands the code review gate; no existing
principle is removed or redefined.

Modified principles: none (I–V unchanged)

Added principles:
- VI. Specification Traceability: `@spec` JSDoc tags on every `src/` export, and a
  "Test & Requirement Traceability" section in every feature spec.

Modified sections:
- Development Workflow & Quality Gates: code review now checks `@spec` tags and the
  traceability section (Principle VI).

Removed sections: none

Templates:
- .specify/templates/plan-template.md: ✅ no change needed (Constitution Check gates are read
  from this file)
- .specify/templates/spec-template.md: ✅ updated 2026-12-23. Adds a mandatory
  "Test & Requirement Traceability" section with the E2E table and a "Source Code Traceability"
  subsection. Both tables start with placeholder rows. /speckit-specify must keep the section,
  and /speckit-implement fills it in.
- .specify/templates/tasks-template.md: ✅ updated 2026-12-23. The Format section explains
  `@spec` tags. Generated task lists must include a traceability task at the end of the
  Foundational phase and of each user story phase (tag the exports and add table rows), plus a
  Polish-phase completeness check. Sample task IDs were renumbered to make room for them.

Impact on existing code (feature 001-todo-list-app): already compliant. All 62 exports in `src/`
have `@spec` tags, and spec.md has the traceability section with E2E and source tables. No
migration needed.

Deferred TODOs: none
-->

# Todo Spec Demo Constitution

## Core Principles

### I. Code Quality & Maintainability

- All code MUST pass ESLint (with `@typescript-eslint` strict and React Hooks rules) and Prettier
  formatting with zero errors and zero warnings; lint suppressions (`eslint-disable`) MUST include
  an inline justification and are reviewed as exceptions.
- React components MUST be function components with hooks; each component MUST have a single,
  clearly named responsibility. Business logic MUST live in pure functions or custom hooks, not
  inline in JSX.
- Modules MUST NOT exceed reasonable size limits: functions over 50 lines or components over
  200 lines MUST be split or justified in review.
- Dead code, commented-out code, and unused exports MUST NOT be merged.
- Names MUST be descriptive; abbreviations are permitted only for widely understood terms.

**Rationale**: Consistent, small, single-purpose units are easier to type precisely, test
exhaustively, and review—directly supporting every other principle.

### II. Strict TypeScript Typing (NON-NEGOTIABLE)

- `tsconfig.json` MUST enable `strict: true`, `noUncheckedIndexedAccess`,
  `exactOptionalPropertyTypes`, `noImplicitOverride`, `noFallthroughCasesInSwitch`, and
  `noUnusedLocals`/`noUnusedParameters`.
- The `any` type MUST NOT be used. `unknown` MUST be used for untrusted values and narrowed via
  type guards or schema validation.
- Non-null assertions (`!`), `@ts-ignore`, and unchecked type assertions (`as T`) MUST NOT be
  used; `@ts-expect-error` is allowed only in tests with a justification comment.
- All exported functions, hooks, and component props MUST have explicit types. Domain states
  MUST be modeled with discriminated unions rather than loosely related booleans/optionals.
- `tsc --noEmit` MUST pass with zero errors as a merge gate.

**Rationale**: The type system is the first line of defense; escape hatches silently remove the
guarantees the rest of the codebase relies on.

### III. Contract-First Design

- Every boundary—API calls, persistence (e.g., localStorage), environment configuration, and
  shared component/hook public interfaces—MUST have its contract defined before implementation.
- Contracts MUST be expressed as runtime-validated schemas (e.g., Zod) from which TypeScript types
  are inferred; hand-written duplicate types for the same contract MUST NOT exist.
- All data crossing a boundary into the app MUST be parsed against its schema; invalid data MUST
  produce a typed error, never a silently coerced value.
- Contract changes MUST be documented in the feature's `contracts/` artifacts and reviewed before
  dependent code changes; breaking contract changes MUST be called out explicitly.
- Each contract MUST have contract tests covering valid and invalid inputs.

**Rationale**: Defining contracts first aligns the spec, the types, and the tests on a single
source of truth and prevents drift between what the UI expects and what it receives.

### IV. 100% Automated Test Coverage (NON-NEGOTIABLE)

- Coverage thresholds MUST be configured at 100% for statements, branches, functions, and lines,
  and CI MUST fail when any threshold is not met.
- Tests MUST be written before or alongside implementation (Red-Green-Refactor); a feature is not
  complete until its acceptance scenarios are automated.
- Required layers: unit tests for pure logic and hooks; component tests using React Testing
  Library that assert user-visible behavior (queries by role/label, not implementation details);
  contract tests per Principle III; end-to-end tests for each primary user story.
- Coverage exclusions (`istanbul ignore` / `c8 ignore`) MUST be limited to genuinely untestable
  code (e.g., the bare entry-point bootstrap) and MUST carry a justification comment.
- Tests MUST be deterministic: no reliance on real network, wall-clock time, or random values
  without injection or mocking. Flaky tests MUST be fixed or quarantined within one working day.

**Rationale**: Full automated coverage makes refactoring safe and turns the spec's acceptance
criteria into executable guarantees; coverage is a floor, not a substitute for meaningful
assertions.

### V. Fail-Fast Startup Checks

- The application MUST validate all required configuration (environment variables, feature
  flags, build-time constants) against a schema before rendering the React tree.
- If any startup check fails, the app MUST NOT render a partially working UI; it MUST render a
  clear, dedicated error screen and log a structured error describing exactly which check failed.
- Startup checks MUST cover: configuration validity, availability of required browser APIs
  (e.g., storage), and integrity of persisted data against its contract (with a defined
  migration or reset path for incompatible data).
- Errors detected at runtime MUST surface immediately (top-level error boundaries, no swallowed
  promise rejections, no empty `catch` blocks).
- Startup checks MUST themselves be covered by automated tests for both passing and failing paths.

**Rationale**: Misconfiguration discovered at startup is cheap and obvious; misconfiguration
discovered mid-session corrupts data and confuses users.

### VI. Specification Traceability

- Every exported component, hook, function, type, and constant in `src/` MUST have a concise
  JSDoc comment: a one-line description followed by an `@spec` tag in the form
  `@spec USx, FR-xxx (Tasks Txxx)`. The tag MUST list the export's user stories, then its
  functional requirements, then the task IDs that created or changed it. Each list is
  comma-separated, for example `@spec US1, FR-002, FR-003 (Tasks T043, T087)`.
- An export that serves no single user story MUST name its `tasks.md` phase (`Setup` or
  `Foundational`) in place of `USx`, for example `@spec Foundational, FR-011 (Tasks T024)`.
- Every feature's `spec.md` MUST include a "Test & Requirement Traceability" section. It MUST map
  each user story and `FR-xxx` ID to the `e2e/` test cases that verify it, and to the `src/`
  source files that implement it.
- `@spec` tags and the traceability section MUST be updated in the same change that adds, moves,
  or re-scopes the code or tests they describe. A stale tag or table row counts as a defect.

**Rationale**: Linking each export and each end-to-end test back to the spec shows reviewers what
a change affects. It also shows which requirements have no implementation or no test.

## Technology & Architecture Constraints

- Stack: React (function components + hooks) with TypeScript in strict mode, built with Vite.
- Testing: Vitest (unit/component, with V8 coverage), React Testing Library, and Playwright for
  end-to-end tests.
- Validation: Zod (or an equivalent schema library approved via amendment) for all contracts.
- Linting/formatting: ESLint with `@typescript-eslint` strict-type-checked config and Prettier.
- New runtime dependencies MUST be justified in the feature plan (purpose, size, maintenance
  status) and MUST ship their own types or have maintained `@types` packages.
- Accessibility: interactive UI MUST be keyboard operable and expose accessible names, which
  also enables role-based test queries.

## Development Workflow & Quality Gates

Every change MUST pass the following gates in CI before merge, in order:

1. `tsc --noEmit` — zero type errors.
2. ESLint and Prettier check — zero errors and warnings.
3. Unit, component, and contract tests — all passing, 100% coverage thresholds met.
4. End-to-end tests — all primary user stories passing.
5. Production build succeeds, including startup-check validation against the target
   environment's configuration.

Feature work follows the Spec Kit flow: specify → clarify (as needed) → plan → tasks →
implement. Plans MUST include a Constitution Check confirming compliance with each principle;
any deviation MUST be recorded in the plan's Complexity Tracking with justification and a
simpler alternative that was rejected. Code review MUST verify principle compliance, not only
functional correctness, including that `@spec` tags and the spec's traceability section match
the change (Principle VI).

## Governance

- This constitution supersedes all other project practices and guidelines. Where a conflict
  exists, the constitution wins until amended.
- Amendments MUST be proposed in writing (PR modifying this file), include a rationale and an
  impact assessment on existing code and templates, and include a migration plan when existing
  code becomes non-compliant.
- Versioning follows semantic versioning: MAJOR for removing or redefining a principle in a
  backward-incompatible way; MINOR for adding a principle/section or materially expanding
  guidance; PATCH for clarifications and wording fixes.
- Compliance is reviewed on every PR and during each `/speckit-plan` Constitution Check.
  NON-NEGOTIABLE principles (II and IV) MUST NOT be waived per-feature; they can change only
  through amendment.

**Version**: 1.1.0 | **Ratified**: 2026-12-02 | **Last Amended**: 2026-12-23
