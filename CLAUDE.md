# CLAUDE.md — Project Cognitive Contract

This file is read automatically by Claude Code at the start of every session.
It defines the bounded context, loaded modules, and operating rules for this project.

---

## Project Identity

**Name:** my-first-claude-project  
**Domain:** Event-driven data pipeline (TypeScript, Node.js)  
**Purpose:** Learning professional Claude Code workflows — context engineering, layered architecture, typed pipelines.

---

## Context Modules (load before acting)

These files are the source of truth. Read the relevant one before producing any output.

| File | When to read |
|------|-------------|
| `prompts/system.md` | At session start — defines agent role and invariants |
| `prompts/data_contract.md` | Before writing any type, function, or data shape |
| `prompts/conventions.md` | Before naming anything or creating any file |
| `prompts/coding_standards.md` | Before writing any TypeScript code |

---

## Architecture Snapshot

```
src/
├── ingestion/    ← parse unknown input → validated Event
├── etl/          ← Event → EventSummary  (pure, no I/O)
├── db/           ← schema types + store client
├── api/          ← CRUD handlers (orchestration only)
└── analytics/    ← EventSummary[] → metrics (pure, no I/O)

data/
├── mock/users.json     ← canonical User fixtures
└── raw/events.json     ← canonical raw Event fixtures

prompts/            ← context modules (see table above)
session/            ← session context and history
.claude/commands/   ← custom slash commands
```

**Dependency rule:** `ingestion → etl → db ← api`, `analytics ← db`. No circular imports.

---

## Non-Negotiable Invariants

1. `prompts/data_contract.md` is the single source of truth for all types and shapes.
2. No `any`. No implicit `any`. Use `unknown` at trust boundaries, narrow explicitly.
3. Errors are values — `Result<T>` at every layer boundary. Never throw across modules.
4. Pure functions (`etl/`, `analytics/`) have zero side effects and zero I/O.
5. `data/mock/users.json` and `data/raw/events.json` are the canonical valid dataset. All examples must stay consistent with them.

---

## Session Hygiene

- Use `/compact` when the context window feels heavy (long back-and-forth, many file reads).
- Use `/clear` only to start a completely new task unrelated to the current one.
- Log key decisions in `session/history.md` at the end of a work session.
- Use `session/context.md` to resume where you left off across sessions.

---

## Custom Commands Available

| Command | Purpose |
|---------|---------|
| `/survey <target>` | Structural overview of a folder or module |
| `/audit <target>` | Quality and risk analysis |
| `/map <target>` | Dependency and relationship map |
| `/draft <target>` | Generate a first implementation |
| `/derive <target>` | Derive types or logic from the data contract |
| `/extend <target>` | Add a feature to an existing module |
| `/stabilize <target>` | Harden, validate, and clean up a module |
| `/synthesize <target>` | Aggregate and summarize across multiple files |
