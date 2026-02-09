# tsk Command Reference

## Global Options

These flags can be added to any command:

| Flag      | Effect                    |
|-----------|---------------------------|
| `--json`  | Force JSON output         |
| `--yaml`  | Force YAML output         |
| `--quiet` | Minimal output (IDs only) |

---

## `tsk init`

Initialize a new tsk project in the current directory.

```bash
tsk init [options]
```

| Option              | Description                                |
|---------------------|--------------------------------------------|
| `--defaults`        | Use default config without prompting       |
| `--prefix <prefix>` | Task ID prefix (default: TSK)              |
| `--storage <type>`  | `multi-file` (default) or `single-file`    |

Creates `.tsk/` directory with `config.yml` and task storage.

- `multi-file`: Each task is a separate YAML file in `.tsk/tasks/`
- `single-file`: All tasks in `.tsk/tasks.yml`

Fails if `.tsk/` already exists.

---

## `tsk add <title>`

Create a new task.

```bash
tsk add "Task title" [options]
```

| Option                | Description                          |
|-----------------------|--------------------------------------|
| `-p, --priority <p>`  | Priority: p0, p1, p2, p3            |
| `-t, --tag <tags>`    | Comma-separated tags                 |
| `-s, --status <s>`    | Initial status (default: todo)       |
| `--parent <id>`       | Parent task ID                       |
| `--template <name>`   | Apply a named template from config   |
| `--by <name>`         | Author name (default: $USER)         |

Returns the created task object.

---

## `tsk view <id>`

View full task details including activity log.

```bash
tsk view 1
tsk view TSK-1
```

Accepts numeric IDs or prefix-style IDs.

---

## `tsk list` / `tsk ls`

List tasks with optional filtering, sorting, and grouping.

```bash
tsk ls [options]
```

| Option              | Description                              |
|---------------------|------------------------------------------|
| `-s, --status <s>`  | Filter by status                         |
| `-p, --priority <p>`| Filter by priority                       |
| `-t, --tag <tag>`   | Filter by tag                            |
| `--parent <id>`     | Filter by parent task ID                 |
| `--archived`        | Show archived tasks                      |
| `--sort <field>`    | Sort by: id, priority, status, created, updated |
| `--desc`            | Sort descending                          |
| `--group`           | Group by status                          |

Pretty output groups by status by default. JSON/YAML output returns a flat array unless `--group` is specified.

---

## `tsk move <id...> <status>`

Move one or more tasks to a new status. The **last argument** is always the target status.

```bash
tsk move 1 in_progress              # Single task
tsk move 1 2 3 done                 # Batch move
tsk move 1 2 3 done --by agent      # With attribution
```

| Option        | Description                  |
|---------------|------------------------------|
| `--by <name>` | Author name (default: $USER) |

---

## `tsk edit <id>`

Update task fields.

```bash
tsk edit 1 [options]
```

| Option                | Description                 |
|-----------------------|-----------------------------|
| `--title <title>`     | New title                   |
| `-p, --priority <p>`  | New priority                |
| `-t, --tag <tags>`    | Set tags (comma-separated)  |
| `-s, --status <s>`    | New status                  |
| `--parent <id>`       | New parent task ID          |
| `--by <name>`         | Author name                 |

---

## `tsk note <id> <message>`

Add a note (activity entry) to a task.

```bash
tsk note 1 "Found a bug in the parser"
tsk note 1 "Blocked on API changes" --by claude
```

| Option        | Description                  |
|---------------|------------------------------|
| `--by <name>` | Author name (default: $USER) |

---

## `tsk log`

Show activity log across all tasks, sorted newest first.

```bash
tsk log [options]
```

| Option             | Description                         |
|--------------------|-------------------------------------|
| `-n, --limit <n>`  | Number of entries to show (default: 20) |

---

## `tsk archive [id]`

Archive a single task or all completed tasks.

```bash
tsk archive 1               # Archive task 1
tsk archive --done           # Archive all done tasks
tsk archive 1 --undo         # Unarchive task 1
```

| Option        | Description                       |
|---------------|-----------------------------------|
| `--done`      | Archive all tasks with done status|
| `--undo`      | Unarchive the specified task      |
| `--by <name>` | Author name                       |

Archived tasks are excluded from `tsk ls` by default. Use `tsk ls --archived` to see them.

---

## `tsk rm <id>`

Permanently remove a task. This cannot be undone.

```bash
tsk rm 1
```

---

## `tsk summary`

Show project summary with status breakdown and counts.

```bash
tsk summary
tsk summary --json
```

JSON output shape:
```json
{
  "total": 5,
  "statuses": {
    "todo": 2,
    "in_progress": 1,
    "review": 1,
    "done": 1
  }
}
```

---

## Error Exit Codes

| Code | Meaning         |
|------|-----------------|
| 0    | Success         |
| 1    | General error   |
| 2    | Task not found  |
| 3    | Invalid field   |
| 4    | Config error    |

---

## Storage Format

Tasks are stored as YAML. Example task file (`.tsk/tasks/1.yml`):

```yaml
id: 1
title: Implement feature X
status: in_progress
priority: p1
tags:
  - backend
  - api
created: "2026-01-15T10:30:00.000Z"
updated: "2026-01-15T14:20:00.000Z"
by: vikas
activity:
  - timestamp: "2026-01-15T10:30:00.000Z"
    action: created
    by: vikas
  - timestamp: "2026-01-15T12:00:00.000Z"
    action: moved
    by: claude
    detail: "todo → in_progress"
  - timestamp: "2026-01-15T14:20:00.000Z"
    action: note
    by: claude
    detail: "Started implementation, found edge case in parser"
```

Config is at `.tsk/config.yml` with project-level settings (prefix, statuses, templates, counter).
