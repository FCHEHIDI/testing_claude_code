import type { EventSummary, User } from "../db/schema";

export type EnrichedEvent = EventSummary & {
  readonly userName: string;
  readonly userEmail: string;
};

/** @pure */
export function enrichEvent(summary: EventSummary, user: User): EnrichedEvent {
  return { ...summary, userName: user.name, userEmail: user.email };
}

/** @pure */
export function enrichEvents(
  summaries: readonly EventSummary[],
  users: ReadonlyMap<string, User>,
): {
  readonly enriched: readonly EnrichedEvent[];
  readonly errors: readonly string[];
} {
  const enriched: EnrichedEvent[] = [];
  const errors: string[] = [];

  for (const summary of summaries) {
    const user = users.get(summary.userId);
    if (!user) {
      errors.push(`no user found for userId=${summary.userId}`);
    } else {
      enriched.push(enrichEvent(summary, user));
    }
  }

  return { enriched, errors };
}
