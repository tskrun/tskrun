# tsk

Lightweight, file-based project tracker CLI. Tasks stored as YAML files in your project directory.

## Install

```bash
npm install -g tskrun
```

## Usage

```bash
tsk init                              # Initialize project
tsk add "Ship v1" --priority p1       # Create task
tsk ls                                # List tasks
tsk move 1 in_progress --by claude    # Move task
tsk note 1 "Started implementation"   # Add note
tsk web                               # Kanban dashboard
tsk summary                           # Status breakdown
```

## Agent Skill

```bash
npx skills add tskrun/tskrun
```

## Docs

[tsk.run/docs](https://tsk.run/docs)

## License

MIT
