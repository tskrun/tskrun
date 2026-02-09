import { Task, TaskCreateInput, TaskUpdateInput, Priority } from '../types/task.js';
import { ProjectConfig } from '../types/config.js';
import { TaskNotFoundError } from '../types/errors.js';
import { TaskStorage } from '../storage/index.js';
import { incrementCounter, writeConfig } from './config.js';
import { addActivity } from './activity.js';
import { now } from '../utils/date.js';
import { validatePriority, validateStatus, validateTitle } from '../utils/validate.js';

export function createTask(
  input: TaskCreateInput,
  config: ProjectConfig,
  root: string,
): Task {
  const id = incrementCounter(root);
  const timestamp = now();
  const by = input.by || process.env.USER || 'unknown';
  const title = validateTitle(input.title);
  const priority = input.priority ? validatePriority(input.priority) : 'p2' as Priority;
  const status = input.status
    ? validateStatus(input.status, config.statuses)
    : config.default_status;

  const task: Task = {
    id,
    title,
    status,
    priority,
    tags: input.tags || [],
    created: timestamp,
    updated: timestamp,
    by,
    activity: [],
  };

  if (input.parent !== undefined) {
    task.parent = input.parent;
  }

  addActivity(task, 'created', by);

  return task;
}

export async function getTask(storage: TaskStorage, id: number): Promise<Task> {
  const task = await storage.loadOne(id);
  if (!task) {
    throw new TaskNotFoundError(id);
  }
  return task;
}

export async function updateTask(
  storage: TaskStorage,
  id: number,
  updates: TaskUpdateInput,
  config: ProjectConfig,
): Promise<Task> {
  const task = await getTask(storage, id);
  const by = updates.by || process.env.USER || 'unknown';
  const changes: string[] = [];

  if (updates.title !== undefined) {
    const title = validateTitle(updates.title);
    changes.push(`title: "${task.title}" → "${title}"`);
    task.title = title;
  }

  if (updates.priority !== undefined) {
    const priority = validatePriority(updates.priority);
    changes.push(`priority: ${task.priority} → ${priority}`);
    task.priority = priority;
  }

  if (updates.status !== undefined) {
    const status = validateStatus(updates.status, config.statuses);
    changes.push(`status: ${task.status} → ${status}`);
    task.status = status;
  }

  if (updates.tags !== undefined) {
    changes.push(`tags: [${task.tags.join(',')}] → [${updates.tags.join(',')}]`);
    task.tags = updates.tags;
  }

  if (updates.parent !== undefined) {
    changes.push(`parent: ${task.parent ?? 'none'} → ${updates.parent}`);
    task.parent = updates.parent;
  }

  if (changes.length > 0) {
    addActivity(task, 'updated', by, changes.join('; '));
    await storage.saveOne(task);
  }

  return task;
}

export async function moveTask(
  storage: TaskStorage,
  id: number,
  newStatus: string,
  config: ProjectConfig,
  by?: string,
): Promise<Task> {
  const status = validateStatus(newStatus, config.statuses);
  const task = await getTask(storage, id);
  const actor = by || process.env.USER || 'unknown';
  const oldStatus = task.status;
  task.status = status;
  addActivity(task, 'moved', actor, `${oldStatus} → ${status}`);
  await storage.saveOne(task);
  return task;
}

export async function batchMove(
  storage: TaskStorage,
  ids: number[],
  newStatus: string,
  config: ProjectConfig,
  by?: string,
): Promise<Task[]> {
  const results: Task[] = [];
  for (const id of ids) {
    results.push(await moveTask(storage, id, newStatus, config, by));
  }
  return results;
}

export async function deleteTask(storage: TaskStorage, id: number): Promise<Task> {
  const task = await getTask(storage, id);
  await storage.deleteOne(id);
  return task;
}
