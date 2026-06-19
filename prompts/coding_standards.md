# Coding Standards — TypeScript

## Core Constraints

- **Target:** TypeScript strict mode (`"strict": true`). No exceptions.
- **Runtime:** Node.js with `tsx` or `ts-node`. No browser-specific APIs.
- **No `any`:** Use `unknown` at trust boundaries, then narrow explicitly.
- **No non-null assertion (`!`)** unless justified by a `// INVARIANT:` comment immediately above.
- **No `as` casting** except when narrowing from `unknown` with a validated guard.

---

## Result Type — Error as Value

All functions that can fail at layer boundaries must return `Result<T>`:

```typescript
export type Result<T> =
  | { ok: true;  value: T }
  | { ok: false; error: string };

export const ok  = <T>(value: T): Result<T> => ({ ok: true,  value });
export const err = (error: string): Result<never> => ({ ok: false, error });
```

**Usage pattern:**
```typescript
function findUser(id: UserId): Result<User> {
  const user = store.get(id);
  if (!user) return err(`user not found: ${id}`);
  return ok(user);
}

// At call site — exhaustive handling required:
const result = findUser(id);
if (!result.ok) return result; // propagate
const user = result.value;     // narrowed
```

Never use `try/catch` to propagate domain errors across module boundaries.
Reserve `try/catch` for unexpected runtime failures (parsing JSON, file I/O), and immediately convert to `Result`.

---

## Type Guards

Prefer type guard functions over inline `typeof` chains:

```typescript
function isFiniteNumber(v: unknown): v is number {
  return typeof v === "number" && Number.isFinite(v);
}

function isEventType(v: unknown): v is EventType {
  return v === "login" || v === "purchase";
}
```

Type guards must be **pure** and have no side effects.

---

## Branded Types

Use branded types for domain identifiers to prevent mix-ups at compile time:

```typescript
type UserId = string & { readonly _brand: "UserId" };

function toUserId(raw: string): Result<UserId> {
  if (!raw || raw.trim().length === 0) return err("UserId cannot be empty");
  return ok(raw as UserId);
}
```

Never construct a branded type with `as` outside its dedicated factory function.

---

## Function Signatures

```typescript
// ✅ Explicit return type always
export function transformEvent(raw: Event): Result<EventSummary> { ... }

// ✅ Pure function — labelled
/** @pure */
export function toOccurredAt(timestamp: number): Date {
  return new Date(timestamp);
}

// ❌ Implicit return type
export function transformEvent(raw: Event) { ... }

// ❌ Throws across boundary
export function findUser(id: UserId): User {
  if (!store.has(id)) throw new Error("not found"); // wrong
}
```

---

## Immutability

- All `EventSummary` subtypes must use `Readonly<T>` or `readonly` field modifiers.
- Prefer `const` over `let` everywhere. Use `let` only when mutation is genuinely required.
- Never mutate function arguments.

```typescript
// ✅
export type PurchaseEventSummary = Readonly<{
  userId:     UserId;
  type:       "purchase";
  occurredAt: Date;
  amount:     number;
}>;
```

---

## Layer-specific Patterns

### `ingestion/` — Parse & Validate
- Input is `unknown`. Always validate with a type guard before creating domain types.
- Reject invalid records individually; collect valid ones. Never stop the batch on one bad record.
- Return `Result<EventSummary[]>` with a partial-failure report if needed.

### `etl/` — Transform (pure)
- All functions are `@pure`. No I/O.
- Input: validated domain type (`Event`). Output: derived type (`EventSummary`).

### `db/` — Persist
- `schema.ts` contains type definitions only. No logic.
- `client.ts` contains all store interactions. Returns `Result<T>` for all operations.
- The store is the single source of truth for `User` entities.

### `api/` — Orchestrate
- Each file exports exactly one public handler function: `createUser`, `readUser`, `updateUser`, `deleteUser`.
- Handlers call `db/client.ts` functions and return `Result<T>`.
- No business logic in handlers — delegate to `etl/` or `db/`.

### `analytics/` — Compute
- Input: `EventSummary[]`. Output: plain metric objects (no side effects).
- All functions are `@pure`.
