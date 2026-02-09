import * as fs from 'fs';
import * as path from 'path';
import { Task } from '../types/task.js';
import { TaskStorage } from './index.js';
import { toYaml, fromYaml, cleanForYaml } from './yaml-utils.js';

export class MultiFileStorage implements TaskStorage {
  private dir: string;

  constructor(root: string) {
    this.dir = path.join(root, '.tsk', 'tasks');
  }

  private taskPath(id: number): string {
    return path.join(this.dir, `${id}.yml`);
  }

  async load(): Promise<Task[]> {
    if (!fs.existsSync(this.dir)) return [];
    const files = fs.readdirSync(this.dir).filter(f => f.endsWith('.yml'));
    const tasks: Task[] = [];
    for (const file of files) {
      const text = fs.readFileSync(path.join(this.dir, file), 'utf8');
      const task = fromYaml<Task>(text);
      if (task && task.id) {
        tasks.push(task);
      }
    }
    return tasks.sort((a, b) => a.id - b.id);
  }

  async save(tasks: Task[]): Promise<void> {
    if (!fs.existsSync(this.dir)) {
      fs.mkdirSync(this.dir, { recursive: true });
    }
    for (const task of tasks) {
      await this.saveOne(task);
    }
  }

  async loadOne(id: number): Promise<Task | undefined> {
    const p = this.taskPath(id);
    if (!fs.existsSync(p)) return undefined;
    const text = fs.readFileSync(p, 'utf8');
    return fromYaml<Task>(text);
  }

  async saveOne(task: Task): Promise<void> {
    if (!fs.existsSync(this.dir)) {
      fs.mkdirSync(this.dir, { recursive: true });
    }
    const p = this.taskPath(task.id);
    const tmp = p + '.tmp';
    fs.writeFileSync(tmp, toYaml(cleanForYaml(task as unknown as Record<string, unknown>)), 'utf8');
    fs.renameSync(tmp, p);
  }

  async deleteOne(id: number): Promise<void> {
    const p = this.taskPath(id);
    if (fs.existsSync(p)) {
      fs.unlinkSync(p);
    }
  }
}
