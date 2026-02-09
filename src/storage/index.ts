import { Task } from '../types/task.js';

export interface TaskStorage {
  load(): Promise<Task[]>;
  save(tasks: Task[]): Promise<void>;
  loadOne(id: number): Promise<Task | undefined>;
  saveOne(task: Task): Promise<void>;
  deleteOne(id: number): Promise<void>;
}

export { MultiFileStorage } from './multi-file.js';
export { SingleFileStorage } from './single-file.js';

export function createStorage(type: 'multi-file' | 'single-file', root: string): TaskStorage {
  if (type === 'single-file') {
    const { SingleFileStorage } = require('./single-file.js');
    return new SingleFileStorage(root);
  }
  const { MultiFileStorage } = require('./multi-file.js');
  return new MultiFileStorage(root);
}
