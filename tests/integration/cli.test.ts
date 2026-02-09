import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { execSync } from 'child_process';
import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';

const TSK = path.resolve(__dirname, '../../bin/tsk.js');

function run(args: string, cwd: string): string {
  return execSync(`node ${TSK} ${args}`, { cwd, encoding: 'utf8' });
}

function runJson(args: string, cwd: string): any {
  return JSON.parse(run(args, cwd));
}

describe('CLI integration', () => {
  let tmpDir: string;

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'tsk-int-'));
    run('init --defaults', tmpDir);
  });

  afterEach(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  it('init creates .tsk directory', () => {
    expect(fs.existsSync(path.join(tmpDir, '.tsk', 'config.yml'))).toBe(true);
    expect(fs.existsSync(path.join(tmpDir, '.tsk', 'tasks'))).toBe(true);
  });

  it('init rejects double init', () => {
    expect(() => run('init', tmpDir)).toThrow();
  });

  it('add creates a task', () => {
    const task = runJson('add "Test task" --priority p1 --tag backend,api --json', tmpDir);
    expect(task.id).toBe(1);
    expect(task.title).toBe('Test task');
    expect(task.priority).toBe('p1');
    expect(task.tags).toEqual(['backend', 'api']);
    expect(task.status).toBe('todo');
  });

  it('view shows task details', () => {
    runJson('add "Task one" --json', tmpDir);
    const task = runJson('view 1 --json', tmpDir);
    expect(task.id).toBe(1);
    expect(task.title).toBe('Task one');
  });

  it('view accepts prefix-style IDs', () => {
    runJson('add "Task one" --json', tmpDir);
    const task = runJson('view TSK-1 --json', tmpDir);
    expect(task.id).toBe(1);
  });

  it('list returns all tasks', () => {
    runJson('add "One" --json', tmpDir);
    runJson('add "Two" --json', tmpDir);
    const tasks = runJson('ls --json', tmpDir);
    expect(tasks).toHaveLength(2);
  });

  it('list filters by status', () => {
    runJson('add "One" --json', tmpDir);
    runJson('add "Two" --json', tmpDir);
    run('move 1 in_progress', tmpDir);
    const tasks = runJson('ls --status todo --json', tmpDir);
    expect(tasks).toHaveLength(1);
    expect(tasks[0].id).toBe(2);
  });

  it('move changes task status', () => {
    runJson('add "Task" --json', tmpDir);
    const task = runJson('move 1 in_progress --json', tmpDir);
    expect(task.status).toBe('in_progress');
    expect(task.activity).toHaveLength(2); // created + moved
  });

  it('batch move changes multiple tasks', () => {
    runJson('add "One" --json', tmpDir);
    runJson('add "Two" --json', tmpDir);
    runJson('add "Three" --json', tmpDir);
    const tasks = runJson('move 1 2 3 done --json', tmpDir);
    expect(tasks).toHaveLength(3);
    expect(tasks.every((t: any) => t.status === 'done')).toBe(true);
  });

  it('edit updates task fields', () => {
    runJson('add "Original" --priority p2 --json', tmpDir);
    const task = runJson('edit 1 --title "Updated" --priority p0 --json', tmpDir);
    expect(task.title).toBe('Updated');
    expect(task.priority).toBe('p0');
  });

  it('note adds activity entry', () => {
    runJson('add "Task" --json', tmpDir);
    const task = runJson('note 1 "Working on it" --json', tmpDir);
    const notes = task.activity.filter((a: any) => a.action === 'note');
    expect(notes).toHaveLength(1);
    expect(notes[0].detail).toBe('Working on it');
  });

  it('archive marks task as archived', () => {
    runJson('add "Task" --json', tmpDir);
    const task = runJson('archive 1 --json', tmpDir);
    expect(task.archived).toBe(true);
  });

  it('archive --done archives all done tasks', () => {
    runJson('add "One" --json', tmpDir);
    runJson('add "Two" --json', tmpDir);
    run('move 1 done', tmpDir);
    const archived = runJson('archive --done --json', tmpDir);
    expect(archived).toHaveLength(1);
    expect(archived[0].id).toBe(1);
  });

  it('archive --undo restores archived task', () => {
    runJson('add "Task" --json', tmpDir);
    run('archive 1', tmpDir);
    const task = runJson('archive 1 --undo --json', tmpDir);
    expect(task.archived).toBe(false);
  });

  it('rm removes task', () => {
    runJson('add "Task" --json', tmpDir);
    run('rm 1', tmpDir);
    expect(() => run('view 1', tmpDir)).toThrow();
  });

  it('log shows activity entries', () => {
    runJson('add "Task" --json', tmpDir);
    run('move 1 in_progress', tmpDir);
    run('note 1 "WIP"', tmpDir);
    const log = runJson('log --json', tmpDir);
    expect(log.length).toBeGreaterThanOrEqual(3);
  });

  it('summary shows project stats', () => {
    runJson('add "One" --json', tmpDir);
    runJson('add "Two" --json', tmpDir);
    run('move 1 done', tmpDir);
    const summary = runJson('summary --json', tmpDir);
    expect(summary.total).toBe(2);
    expect(summary.statuses.todo).toBe(1);
    expect(summary.statuses.done).toBe(1);
  });

  it('rejects invalid priority', () => {
    expect(() => run('add "Bad" --priority p99', tmpDir)).toThrow();
  });

  it('rejects invalid status in move', () => {
    runJson('add "Task" --json', tmpDir);
    expect(() => run('move 1 nonexistent', tmpDir)).toThrow();
  });

  it('returns error for missing task', () => {
    expect(() => run('view 999', tmpDir)).toThrow();
  });

  it('--by flag records author', () => {
    runJson('add "Task" --json', tmpDir);
    const task = runJson('move 1 done --by agent --json', tmpDir);
    const moveEntry = task.activity.find((a: any) => a.action === 'moved');
    expect(moveEntry.by).toBe('agent');
  });

  it('sequential IDs increment correctly', () => {
    const t1 = runJson('add "One" --json', tmpDir);
    const t2 = runJson('add "Two" --json', tmpDir);
    const t3 = runJson('add "Three" --json', tmpDir);
    expect(t1.id).toBe(1);
    expect(t2.id).toBe(2);
    expect(t3.id).toBe(3);
  });
});
