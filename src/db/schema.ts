// Identifiers

export type UserId = string & { readonly _brand: "UserId" };

// Result type — error as value (shared across all layers)

export type Result<T> =
  | { ok: true;  readonly value: T }
  | { ok: false; readonly error: string };

export const ok  = <T>(value: T): Result<T> => ({ ok: true,  value });
export const err = (error: string): Result<never> => ({ ok: false, error });

// Raw input types

export type EventType = "login" | "purchase";

export type EventPayload = {
  amount?: number;
};

export type Event = {
  userId: UserId;
  type: EventType;
  timestamp: number;
  payload?: EventPayload;
};

export type User = {
  id: UserId;
  name: string;
  email: string;
};

// Derived types (post-ETL)

export type EventSummaryBase = {
  readonly userId: UserId;
  readonly occurredAt: Date;
};

export type LoginEventSummary = EventSummaryBase & {
  readonly type: "login";
};

export type PurchaseEventSummary = EventSummaryBase & {
  readonly type: "purchase";
  readonly amount: number;
};

export type EventSummary = LoginEventSummary | PurchaseEventSummary;
