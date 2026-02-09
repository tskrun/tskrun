import { Task } from '../../types/task.js';

export function formatQuietTask(task: Task): string {
  return String(task.id);
}

export function formatQuietTasks(tasks: Task[]): string {
  return tasks.map(t => String(t.id)).join('\n');
}

export function formatQuietMessage(msg: string): string {
  return '';
}
