import * as fs from 'fs';
import * as path from 'path';
import { Task } from '../types/task.js';
import { TaskStorage } from './index.js';
import { toYaml, fromYaml, cleanForYaml } from './yaml-utils.js';

export class SingleFileStorage implements TaskStorage {
  private filePath: string;

  constructor(root: string) {
    this.filePath = path.join(root, '.tsk', 'tasks.yml');
  }

  async load(): Promise<Task[]> {
    if (!fs.existsSync(this.filePath)) return [];
    const text = fs.readFileSync(this.filePath, 'utf8');
    const data = fromYaml<{ tasks: Task[] }>(text);
    return (data?.tasks || []).sort((a, b) => a.id - b.id);
  }

  async save(tasks: Task[]): Promise<void> {
    const dir = path.dirname(this.filePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    const cleaned = tasks.map(t => cleanForYaml(t as unknown as Record<string, unknown>));
    const tmp = this.filePath + '.tmp';
    fs.writeFileSync(tmp, toYaml({ tasks: cleaned }), 'utf8');
    fs.renameSync(tmp, this.filePath);
  }

  async loadOne(id: number): Promise<Task | undefined> {
    const tasks = await this.load();
    return tasks.find(t => t.id === id);
  }

  async saveOne(task: Task): Promise<void> {
    const tasks = await this.load();
    const idx = tasks.findIndex(t => t.id === task.id);
    if (idx >= 0) {
      tasks[idx] = task;
    } else {
      tasks.push(task);
    }
    await this.save(tasks);
  }

  async deleteOne(id: number): Promise<void> {
    const tasks = await this.load();
    const filtered = tasks.filter(t => t.id !== id);
    await this.save(filtered);
  }
}
