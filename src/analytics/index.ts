import type { EventSummary } from "../db/schema";

export type AnalyticsSummary = {
  readonly totalEvents: number;
  readonly loginCount: number;
  readonly purchaseCount: number;
  readonly totalRevenue: number;
};

/** @pure */
export function computeMetrics(events: readonly EventSummary[]): AnalyticsSummary {
  let loginCount = 0;
  let purchaseCount = 0;
  let totalRevenue = 0;

  for (const event of events) {
    if (event.type === "login") {
      loginCount++;
    } else {
      purchaseCount++;
      totalRevenue += event.amount;
    }
  }

  return { totalEvents: events.length, loginCount, purchaseCount, totalRevenue };
}
