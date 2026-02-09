import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';
import { MultiFileStorage } from '../../src/storage/multi-file';
import { SingleFileStorage } from '../../src/storage/single-file';
import { Task } from '../../src/types/task';

function makeTask(id: number): Task {
  return {
    id,
    title: `Task ${id}`,
    status: 'todo',
    priority: 'p2',
    tags: ['test'],
    created: '2026-01-01T00:00:00Z',
    updated: '2026-01-01T00:00:00Z',
    by: 'test',
    activity: [],
  };
}

describe('MultiFileStorage', () => {
  let tmpDir: string;
  let storage: MultiFileStorage;

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'tsk-mf-'));
    fs.mkdirSync(path.join(tmpDir, '.tsk', 'tasks'), { recursive: true });
    storage = new MultiFileStorage(tmpDir);
  });

  afterEach(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  it('saves and loads a task', async () => {
    const task = makeTask(1);
    await storage.saveOne(task);
    const loaded = await storage.loadOne(1);
    expect(loaded?.title).toBe('Task 1');
  });

  it('loads all tasks sorted by id', async () => {
    await storage.saveOne(makeTask(3));
    await storage.saveOne(makeTask(1));
    await storage.saveOne(makeTask(2));
    const all = await storage.load();
    expect(all.map(t => t.id)).toEqual([1, 2, 3]);
  });

  it('deletes a task', async () => {
    await storage.saveOne(makeTask(1));
    await storage.deleteOne(1);
    const loaded = await storage.loadOne(1);
    expect(loaded).toBeUndefined();
  });

  it('returns undefined for missing task', async () => {
    const loaded = await storage.loadOne(999);
    expect(loaded).toBeUndefined();
  });
});

describe('SingleFileStorage', () => {
  let tmpDir: string;
  let storage: SingleFileStorage;

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'tsk-sf-'));
    fs.mkdirSync(path.join(tmpDir, '.tsk'), { recursive: true });
    storage = new SingleFileStorage(tmpDir);
  });

  afterEach(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  it('saves and loads tasks', async () => {
    await storage.saveOne(makeTask(1));
    await storage.saveOne(makeTask(2));
    const all = await storage.load();
    expect(all).toHaveLength(2);
  });

  it('updates existing task', async () => {
    const task = makeTask(1);
    await storage.saveOne(task);
    task.title = 'Updated';
    await storage.saveOne(task);
    const loaded = await storage.loadOne(1);
    expect(loaded?.title).toBe('Updated');
    const all = await storage.load();
    expect(all).toHaveLength(1);
  });

  it('deletes a task', async () => {
    await storage.saveOne(makeTask(1));
    await storage.saveOne(makeTask(2));
    await storage.deleteOne(1);
    const all = await storage.load();
    expect(all).toHaveLength(1);
    expect(all[0].id).toBe(2);
  });

  it('returns empty array for missing file', async () => {
    const all = await storage.load();
    expect(all).toEqual([]);
  });
});
