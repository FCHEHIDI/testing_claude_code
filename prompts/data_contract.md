# Data Contract

## Identifiers

- `UserId` — opaque string, non-empty.

## Entities

### User
| Field | Type     | Constraints        |
|-------|----------|--------------------|
| id    | UserId   | non-empty string   |
| name  | string   | —                  |
| email | string   | —                  |

### Event (raw input)
| Field     | Type         | Constraints                          |
|-----------|--------------|--------------------------------------|
| userId    | UserId       | non-empty string                     |
| type      | EventType    | one of: `"login"`, `"purchase"`      |
| timestamp | number       | finite epoch milliseconds            |
| payload   | EventPayload | optional                             |

### EventPayload
| Field  | Type   | Constraints                    |
|--------|--------|--------------------------------|
| amount | number | optional; must be finite when present |

> **Invariant:** when `type === "purchase"`, `payload.amount` must be present and be a finite number.

## Derived types (post-processing)

### EventSummaryBase
| Field      | Type   | Constraints |
|------------|--------|-------------|
| userId     | UserId | —           |
| occurredAt | Date   | derived from `Event.timestamp` |

### LoginEventSummary
`EventSummaryBase` with `type: "login"`. No additional fields.

### PurchaseEventSummary
`EventSummaryBase` with `type: "purchase"` and `amount: number` (required).

### EventSummary
Discriminated union: `LoginEventSummary | PurchaseEventSummary`.  
Discriminant field: `type`.

## Rules

### Validation Rules (enforced at ingestion boundary)
1. `UserId` must be a non-empty string. Whitespace-only strings are invalid.
2. `Event.timestamp` must be a finite number greater than `0`. `NaN`, `Infinity`, and negative values are rejected.
3. `Event.type` must be exactly `"login"` or `"purchase"`. Any other value causes the event to be **rejected** — never coerced or defaulted.
4. When `Event.type === "purchase"`: `payload` must be present and `payload.amount` must be a finite number ≥ 0. Missing or `NaN` amount rejects the entire event.
5. An invalid payload causes the **whole event** to be rejected. Partial payloads are never accepted.

### Transformation Rules (enforced at ETL boundary)
6. All `EventSummary` types are **readonly** (immutable after construction). No mutations post-creation.
7. `Event.timestamp` (epoch milliseconds, `number`) maps to `EventSummaryBase.occurredAt` (`Date`) via `new Date(timestamp)`.
8. The `type` field is the **sole discriminant** of the `EventSummary` union. No other field may be used to narrow the type.

### Persistence Rules (enforced at DB boundary)
9. A `User` record must have a unique `id` across the store. Duplicate `id` on create is an error, not a silent overwrite.
10. Deleting a non-existent `UserId` returns a `not_found` error — it is not a no-op.
11. Events are **append-only** in the raw store. No update or delete operations on raw events.

### API Rules (enforced at API boundary)
12. All API operations return a `Result<T>` — never throw to the caller.
13. The API never exposes raw `Event` objects. It only exposes `User` entities and `EventSummary` derived types.
14. `UserId` values in API requests must be validated before any DB call.

---

## Canonical Examples (from `data/`)

### Valid User (`data/mock/users.json`)
```json
{ "id": "u1", "name": "Alice", "email": "alice@test.com" }
```

### Valid Events (`data/raw/events.json`)
```json
{ "userId": "u1", "type": "login",    "timestamp": 1710000000 }
{ "userId": "u2", "type": "purchase", "timestamp": 1710000500, "payload": { "amount": 42 } }
```

### Derived EventSummary (expected output of ETL)
```json
{ "userId": "u1", "type": "login",    "occurredAt": "2024-03-09T22:13:20.000Z" }
{ "userId": "u2", "type": "purchase", "occurredAt": "2024-03-09T22:21:40.000Z", "amount": 42 }
```
