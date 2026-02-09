import { Task, Priority } from '../types/task.js';
import { StatusDef } from '../types/config.js';

export interface TaskFilter {
  status?: string;
  priority?: Priority;
  tag?: string;
  parent?: number;
  archived?: boolean;
}

export type SortField = 'id' | 'priority' | 'status' | 'created' | 'updated';
export type SortOrder = 'asc' | 'desc';

const PRIORITY_ORDER: Record<string, number> = { p0: 0, p1: 1, p2: 2, p3: 3 };

export function filterTasks(tasks: Task[], filter: TaskFilter): Task[] {
  return tasks.filter(t => {
    if (filter.status !== undefined && t.status !== filter.status) return false;
    if (filter.priority !== undefined && t.priority !== filter.priority) return false;
    if (filter.tag !== undefined && !t.tags.includes(filter.tag)) return false;
    if (filter.parent !== undefined && t.parent !== filter.parent) return false;
    if (filter.archived !== undefined) {
      if (filter.archived && !t.archived) return false;
      if (!filter.archived && t.archived) return false;
    }
    return true;
  });
}

export function sortTasks(tasks: Task[], field: SortField = 'id', order: SortOrder = 'asc'): Task[] {
  const sorted = [...tasks].sort((a, b) => {
    let cmp = 0;
    switch (field) {
      case 'id':
        cmp = a.id - b.id;
        break;
      case 'priority':
        cmp = (PRIORITY_ORDER[a.priority] ?? 99) - (PRIORITY_ORDER[b.priority] ?? 99);
        break;
      case 'status':
        cmp = a.status.localeCompare(b.status);
        break;
      case 'created':
        cmp = a.created.localeCompare(b.created);
        break;
      case 'updated':
        cmp = a.updated.localeCompare(b.updated);
        break;
    }
    return order === 'desc' ? -cmp : cmp;
  });
  return sorted;
}

export function groupByStatus(tasks: Task[], statuses: StatusDef[]): Map<string, Task[]> {
  const groups = new Map<string, Task[]>();
  // Initialize all statuses (preserving order)
  for (const s of statuses) {
    groups.set(s.name, []);
  }
  for (const task of tasks) {
    const list = groups.get(task.status);
    if (list) {
      list.push(task);
    } else {
      groups.set(task.status, [task]);
    }
  }
  return groups;
}
