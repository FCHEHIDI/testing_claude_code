# my-first-claude-project

A hands-on project for learning **professional Claude Code CLI workflows** — context engineering, layered TypeScript architecture, and cognitive contract design.

> Personal insights and impressions from this session: [From "Unknown Command" to Cognitive Workflow: My First Real Project with Claude Code — Internal Didactics Log](https://www.fcidl.com/log.html?slug=from-unknown-command-to-cognitive-workflow-with-claude-code)

---

## What this project is

This is not a production app. It is a **learning environment** structured like a real engineering project, used to explore how Claude Code thinks, how it uses context, and how to architect prompts as first-class engineering artifacts.

The domain is a lightweight **event-driven data pipeline** in TypeScript:
- Raw events come in (login, purchase)
- They are validated, transformed, and persisted
- Analytics are computed from the derived data

The domain is simple on purpose — the real subject is the **workflow**, not the app.

---

## Project Structure

```
.
├── CLAUDE.md                  ← cognitive contract (read by Claude at session start)
├── prompts/
│   ├── system.md              ← agent role, invariants, reasoning protocol
│   ├── data_contract.md       ← single source of truth for all types & rules
│   ├── conventions.md         ← naming, module boundaries, import style
│   └── coding_standards.md   ← TypeScript strict patterns (Result<T>, branded types…)
├── src/
│   ├── ingestion/             ← parse unknown input → validated Event
│   ├── etl/                   ← Event → EventSummary (pure, no I/O)
│   ├── db/                    ← schema types + store client
│   ├── api/                   ← CRUD handlers (orchestration only)
│   └── analytics/             ← EventSummary[] → metrics (pure, no I/O)
├── data/
│   ├── mock/users.json        ← canonical User fixtures
│   ├── raw/events.json        ← canonical raw Event fixtures
│   └── db.sqlite              ← live SQLite database (via MCP)
├── .claude/
│   ├── settings.local.json    ← permissions & allowed tools
│   └── commands/              ← custom slash commands (/survey, /audit, /derive…)
└── session/
    ├── context.md             ← resume state across sessions
    └── history.md             ← key decisions log
```

**Layer dependency rule:** `ingestion → etl → db ← api`, `analytics ← db`. No circular imports.

---

## Key Concepts Explored

### 1. CLAUDE.md — The Cognitive Contract

Every Claude Code session starts by reading `CLAUDE.md`. It is not documentation — it is a **bounded context declaration**: what the agent is, what it must never do, and which prompt modules to load before acting.

![CLAUDE.md open in VS Code editor alongside the Claude Code REPL at session start](assets/CLAUDE01.png)

### 2. Context Modules in `prompts/`

Each file in `prompts/` is a **context module** — a reusable, injectable unit of knowledge. They are loaded chirurgically depending on the task:

| Prompt | Injected when |
|--------|--------------|
| `system.md` | Session start |
| `data_contract.md` | Before any type or function |
| `conventions.md` | Before naming or creating files |
| `coding_standards.md` | Before writing TypeScript |

This is the core practice of **context engineering**: controlling precisely *what enters the context window* and *when*.

![Claude injecting data_contract.md as context and analyzing the project structure](assets/CLAUDE02.png)

### 3. Custom Slash Commands

The `.claude/commands/` folder defines project-specific slash commands usable inside the REPL:

```
/survey src/        → structural overview of a module
/derive src/db/     → generate types from the data contract
/audit src/api/     → quality and risk analysis
/draft src/etl/     → generate a first implementation
```

![/derive src/db/schema.ts — Claude detects two contract violations and rewrites schema.ts](assets/CLAUDE03.png)

### 4. MCP Servers — Extended Tool Layer

Three MCP servers are configured for this project:

| MCP | What it unlocks |
|-----|----------------|
| `filesystem` | Claude navigates and edits files beyond the working directory |
| `sqlite` | Claude queries and writes `data/db.sqlite` as a native tool call |
| `github` | Claude reads/creates issues and PRs (requires `GITHUB_TOKEN`) |

![claude mcp list — filesystem, github and sqlite all Connected](assets/CLAUDE04.png)

### 5. The Agent Loop in Practice

```
User prompt
    ↓
[THINK]  Claude reads CLAUDE.md → routes to data_contract.md
    ↓
[TOOL]   filesystem.read("prompts/data_contract.md")
    ↓
[THINK]  derives types from contract
    ↓
[TOOL]   filesystem.write("src/db/schema.ts", generatedCode)
    ↓
[RESPOND] confirms what invariant was satisfied
```

Each step is observable in the REPL. This loop is the unit of reasoning to optimize.

![Agent loop in action — prompt sent, Claude enters Whirlpooling thinking state before tool calls](assets/CLAUDE05.png)

---

## Getting Started

### Prerequisites

- [Claude Code CLI](https://docs.anthropic.com/en/docs/claude-code) installed
- Node.js ≥ 18

### Run

```bash
# Start an interactive session
claude

# Headless mode (CI / scripting)
claude -p "Describe the ETL layer" --print

# Inject a specific context module
claude --context ./prompts/data_contract.md "Generate the TypeScript schema"

# Resume the last session
claude --continue
```

### First commands to try in the REPL

```
/survey src/
/derive src/db/schema.ts
/audit src/api/
```

---

## Design Principles

- **Prompts are code.** They live in version control, follow naming conventions, and have explicit contracts.
- **Context is a resource.** Load only what is needed for the current task. Use `/compact` to reclaim context when the window gets heavy.
- **Errors are values.** `Result<T>` at every layer boundary — no exceptions thrown across modules.
- **Types before implementation.** The data contract is read before any function is written.

---

## Learning Log

A set of personal impressions and insights gathered while building this. What clicked, what surprised me, what I'd do differently.

> [From "Unknown Command" to Cognitive Workflow: My First Real Project with Claude Code](https://www.fcidl.com/log.html?slug=from-unknown-command-to-cognitive-workflow-with-claude-code)
