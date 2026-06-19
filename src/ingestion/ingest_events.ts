import * as fs from "fs";
import * as path from "path";
import type { Event, EventType, EventPayload } from "../db/schema";
import { toUserId } from "../db/client";

type Ok<T> = { readonly ok: true; readonly value: T };
type Err<E> = { readonly ok: false; readonly error: E };
type Result<T, E> = Ok<T> | Err<E>;

const ok = <T>(value: T): Ok<T> => ({ ok: true, value });
const err = <E>(error: E): Err<E> => ({ ok: false, error });

type ParseError = {
  readonly row: number;
  readonly reason: string;
};

type IngestResult = {
  readonly valid: readonly Event[];
  readonly errors: readonly ParseError[];
};

const VALID_TYPES = new Set<EventType>(["login", "purchase"]);

function isEventType(value: unknown): value is EventType {
  return typeof value === "string" && VALID_TYPES.has(value as EventType);
}

function isEventPayload(value: unknown): value is EventPayload {
  if (typeof value !== "object" || value === null) return false;
  const { amount } = value as Record<string, unknown>;
  return amount === undefined || (typeof amount === "number" && Number.isFinite(amount));
}

function parseEvent(raw: unknown, row: number): Result<Event, ParseError> {
  if (typeof raw !== "object" || raw === null) {
    return err({ row, reason: "not an object" });
  }

  const { userId: rawUserId, type, timestamp, payload } = raw as Record<string, unknown>;

  if (typeof rawUserId !== "string") {
    return err({ row, reason: "userId must be a non-empty string" });
  }
  const userIdResult = toUserId(rawUserId);
  if (!userIdResult.ok) {
    return err({ row, reason: userIdResult.error });
  }
  const userId = userIdResult.value;

  if (!isEventType(type)) {
    return err({ row, reason: `type must be one of: ${[...VALID_TYPES].join(", ")}` });
  }

  // Rule 2: timestamp must be a finite number greater than 0
  if (typeof timestamp !== "number" || !Number.isFinite(timestamp) || timestamp <= 0) {
    return err({ row, reason: "timestamp must be a finite number greater than 0" });
  }

  // Rule 4: purchase events require payload.amount as a finite number ≥ 0
  if (type === "purchase") {
    const amount = (payload as Record<string, unknown> | undefined)?.amount;
    if (typeof amount !== "number" || !Number.isFinite(amount) || amount < 0) {
      return err({ row, reason: "purchase event must have payload.amount as a finite number ≥ 0" });
    }
  } else if (payload !== undefined && !isEventPayload(payload)) {
    return err({ row, reason: "payload.amount must be a finite number when present" });
  }

  return ok({ userId, type, timestamp, ...(payload !== undefined ? { payload } : {}) });
}

function parseRawEvents(data: unknown): IngestResult {
  if (!Array.isArray(data)) {
    return { valid: [], errors: [{ row: -1, reason: "root value must be an array" }] };
  }

  const valid: Event[] = [];
  const errors: ParseError[] = [];

  for (const [index, item] of data.entries()) {
    const result = parseEvent(item, index);
    if (result.ok) {
      valid.push(result.value);
    } else {
      errors.push(result.error);
    }
  }

  return { valid, errors };
}

export function ingestEvents(filePath: string): Result<IngestResult, string> {
  try {
    const resolved = path.resolve(filePath);
    const raw = JSON.parse(fs.readFileSync(resolved, "utf-8")) as unknown;
    return ok(parseRawEvents(raw));
  } catch (e) {
    return err(e instanceof Error ? e.message : String(e));
  }
}
