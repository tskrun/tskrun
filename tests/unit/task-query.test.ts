import { describe, it, expect } from 'vitest';
import { filterTasks, sortTasks, groupByStatus } from '../../src/core/task-query';
import { Task } from '../../src/types/task';
import { DEFAULT_STATUSES } from '../../src/types/config';

function makeTask(overrides: Partial<Task>): Task {
  return {
    id: 1,
    title: 'Test',
    status: 'todo',
    priority: 'p2',
    tags: [],
    created: '2026-01-01T00:00:00Z',
    updated: '2026-01-01T00:00:00Z',
    by: 'test',
    activity: [],
    ...overrides,
  };
}

describe('task-query', () => {
  describe('filterTasks', () => {
    const tasks = [
      makeTask({ id: 1, status: 'todo', priority: 'p0', tags: ['backend'] }),
      makeTask({ id: 2, status: 'in_progress', priority: 'p1', tags: ['frontend'] }),
      makeTask({ id: 3, status: 'done', priority: 'p2', archived: true }),
    ];

    it('filters by status', () => {
      expect(filterTasks(tasks, { status: 'todo' })).toHaveLength(1);
    });

    it('filters by priority', () => {
      expect(filterTasks(tasks, { priority: 'p0' })).toHaveLength(1);
    });

    it('filters by tag', () => {
      expect(filterTasks(tasks, { tag: 'backend' })).toHaveLength(1);
    });

    it('filters archived', () => {
      expect(filterTasks(tasks, { archived: true })).toHaveLength(1);
      expect(filterTasks(tasks, { archived: false })).toHaveLength(2);
    });
  });

  describe('sortTasks', () => {
    const tasks = [
      makeTask({ id: 3, priority: 'p0' }),
      makeTask({ id: 1, priority: 'p2' }),
      makeTask({ id: 2, priority: 'p1' }),
    ];

    it('sorts by id asc', () => {
      const result = sortTasks(tasks, 'id', 'asc');
      expect(result.map(t => t.id)).toEqual([1, 2, 3]);
    });

    it('sorts by id desc', () => {
      const result = sortTasks(tasks, 'id', 'desc');
      expect(result.map(t => t.id)).toEqual([3, 2, 1]);
    });

    it('sorts by priority', () => {
      const result = sortTasks(tasks, 'priority', 'asc');
      expect(result.map(t => t.priority)).toEqual(['p0', 'p1', 'p2']);
    });
  });

  describe('groupByStatus', () => {
    const tasks = [
      makeTask({ id: 1, status: 'todo' }),
      makeTask({ id: 2, status: 'todo' }),
      makeTask({ id: 3, status: 'done' }),
    ];

    it('groups tasks by status', () => {
      const groups = groupByStatus(tasks, DEFAULT_STATUSES);
      expect(groups.get('todo')?.length).toBe(2);
      expect(groups.get('done')?.length).toBe(1);
      expect(groups.get('in_progress')?.length).toBe(0);
    });
  });
});
