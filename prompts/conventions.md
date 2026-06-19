# Conventions — Naming, Structure & Module Rules

## File & Folder Naming

| Scope | Convention | Example |
|-------|-----------|---------|
| Source files | `snake_case.ts` | `ingest_events.ts` |
| Type-only files | `snake_case.ts` with suffix `_types` if standalone | `event_types.ts` |
| Test files | `<module>.test.ts` | `transform_events.test.ts` |
| Mock data | `snake_case.json` | `users.json` |
| Prompt modules | `snake_case.md` | `data_contract.md` |

## Identifier Naming (TypeScript)

| Kind | Convention | Example |
|------|-----------|---------|
| Type / Interface | `PascalCase` | `User`, `EventSummary` |
| Branded type alias | `PascalCase` | `UserId` |
| Enum-like union values | `"snake_case"` string literals | `"login"`, `"purchase"` |
| Functions | `camelCase`, verb-first | `transformEvent`, `computeMetrics` |
| Constants (module-level) | `SCREAMING_SNAKE_CASE` | `MAX_BATCH_SIZE` |
| Local variables | `camelCase` | `rawEvent`, `userId` |
| Boolean variables | `is` / `has` prefix | `isValid`, `hasPayload` |

## Module & Layer Boundaries

```
ingestion  →  etl  →  db
               ↓
            analytics
api        ←  db
```

**Rules:**
- A layer may only import from layers to its **left** in the dependency graph above.
- `api/` imports from `db/` only — never from `etl/` or `ingestion/` directly.
- `analytics/` imports from `db/` or processes `EventSummary` directly — never raw events.
- **No circular imports.** Ever.

## Import Style

```typescript
// 1. Node built-ins first
import fs from "node:fs";

// 2. External packages
import { z } from "zod";

// 3. Internal — absolute from src root (use path aliases if configured)
import type { User } from "../db/schema";

// 4. Types-only imports must use `import type`
import type { EventSummary } from "../etl/transform_events";
```

## Function Shape

- Prefer **named exports** over default exports.
- Every public function must have an **explicit return type**.
- Functions at layer boundaries return `Result<T>` (see `coding_standards.md`), never throw.
- Pure functions (no I/O, no side effects) are labelled with a JSDoc `@pure` tag.

## Comments & Documentation

- **No redundant comments.** Do not comment what the code already says.
- Use comments only for **why**, never **what**.
- Complex invariants get a `// INVARIANT:` comment inline.
- TODOs follow the format: `// TODO(@owner): description — #issue`
