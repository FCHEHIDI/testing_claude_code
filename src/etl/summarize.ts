import type { Event, EventSummary, Result } from "../db/schema";
import { ok, err } from "../db/schema";

/** @pure */
export function summarizeEvent(event: Event): Result<EventSummary> {
  const base = {
    userId: event.userId,
    occurredAt: new Date(event.timestamp),
  } as const;

  if (event.type === "login") {
    return ok({ ...base, type: "login" } as const);
  }

  if (event.type === "purchase") {
    const amount = event.payload?.amount;
    if (amount === undefined || !Number.isFinite(amount)) {
      return err(`purchase event for userId=${event.userId} is missing a finite amount`);
    }
    return ok({ ...base, type: "purchase", amount } as const);
  }

  // INVARIANT: EventType is a closed union — this branch is unreachable at runtime
  // if schema.ts and isEventType guard are kept in sync.
  const _exhaustive: never = event.type;
  return err(`unknown event type: ${_exhaustive}`);
}

/** @pure */
export function summarizeEvents(events: readonly Event[]): {
  readonly summaries: readonly EventSummary[];
  readonly errors: readonly string[];
} {
  const summaries: EventSummary[] = [];
  const errors: string[] = [];

  for (const event of events) {
    const result = summarizeEvent(event);
    if (result.ok) {
      summaries.push(result.value);
    } else {
      errors.push(result.error);
    }
  }

  return { summaries, errors };
}
