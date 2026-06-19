import type { User, UserId, Result } from "../db/schema";
import { createUser, readUser, updateUser, deleteUser } from "../db/client";

export function handleCreate(user: User): Result<User> {
  return createUser(user);
}

export function handleRead(id: UserId): Result<User> {
  return readUser(id);
}

export function handleUpdate(user: User): Result<User> {
  return updateUser(user);
}

export function handleDelete(id: UserId): Result<void> {
  return deleteUser(id);
}
