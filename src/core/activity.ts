import { ActivityEntry, Task } from '../types/task.js';
import { now } from '../utils/date.js';

export function addActivity(task: Task, action: string, by: string, detail?: string): void {
  const entry: ActivityEntry = {
    timestamp: now(),
    action,
    by,
    ...(detail ? { detail } : {}),
  };
  task.activity.push(entry);
  task.updated = entry.timestamp;
}

export function createActivity(action: string, by: string, detail?: string): ActivityEntry {
  return {
    timestamp: now(),
    action,
    by,
    ...(detail ? { detail } : {}),
  };
}
