import type { User, UserId } from "./schema";
import { ok, err } from "./schema";
import type { Result } from "./schema";

export function toUserId(raw: string): Result<UserId> {
  if (!raw || raw.trim().length === 0) return err("UserId cannot be empty");
  return ok(raw as UserId);
}

const store = new Map<UserId, User>();

export function createUser(user: User): Result<User> {
  if (store.has(user.id)) return err(`user already exists: ${user.id}`);
  store.set(user.id, user);
  return ok(user);
}

export function readUser(id: UserId): Result<User> {
  const user = store.get(id);
  if (!user) return err(`user not found: ${id}`);
  return ok(user);
}

export function updateUser(user: User): Result<User> {
  if (!store.has(user.id)) return err(`user not found: ${user.id}`);
  store.set(user.id, user);
  return ok(user);
}

export function deleteUser(id: UserId): Result<void> {
  if (!store.has(id)) return err(`user not found: ${id}`);
  store.delete(id);
  return ok(undefined);
}
