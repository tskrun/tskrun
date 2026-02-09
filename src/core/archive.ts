import { Task } from '../types/task.js';
import { TaskStorage } from '../storage/index.js';
import { TaskNotFoundError } from '../types/errors.js';
import { addActivity } from './activity.js';

export async function archiveTask(
  storage: TaskStorage,
  id: number,
  by: string,
): Promise<Task> {
  const task = await storage.loadOne(id);
  if (!task) throw new TaskNotFoundError(id);
  task.archived = true;
  addActivity(task, 'archived', by);
  await storage.saveOne(task);
  return task;
}

export async function unarchiveTask(
  storage: TaskStorage,
  id: number,
  by: string,
): Promise<Task> {
  const task = await storage.loadOne(id);
  if (!task) throw new TaskNotFoundError(id);
  task.archived = false;
  addActivity(task, 'unarchived', by);
  await storage.saveOne(task);
  return task;
}

export async function archiveDone(
  storage: TaskStorage,
  doneStatuses: string[],
  by: string,
): Promise<Task[]> {
  const all = await storage.load();
  const toArchive = all.filter(
    t => doneStatuses.includes(t.status) && !t.archived
  );
  const results: Task[] = [];
  for (const task of toArchive) {
    task.archived = true;
    addActivity(task, 'archived', by);
    await storage.saveOne(task);
    results.push(task);
  }
  return results;
}
