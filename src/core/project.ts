import * as fs from 'fs';
import * as path from 'path';
import { ProjectConfig } from '../types/config.js';
import { ProjectNotFoundError, TskError } from '../types/errors.js';
import { readConfig, writeConfig, getDefaults } from './config.js';

const TSK_DIR = '.tsk';
const TASKS_DIR = 'tasks';

export function findProjectRoot(from?: string): string {
  let dir = from || process.cwd();
  while (true) {
    if (fs.existsSync(path.join(dir, TSK_DIR))) {
      return dir;
    }
    const parent = path.dirname(dir);
    if (parent === dir) {
      throw new ProjectNotFoundError();
    }
    dir = parent;
  }
}

export interface InitOptions {
  defaults?: boolean;
  prefix?: string;
  storage?: 'multi-file' | 'single-file';
}

export function initProject(dir: string, opts: InitOptions = {}): ProjectConfig {
  const tskDir = path.join(dir, TSK_DIR);
  if (fs.existsSync(tskDir)) {
    throw new TskError('Project already initialized (.tsk/ exists)');
  }

  const config = getDefaults();
  if (opts.prefix) config.prefix = opts.prefix;
  if (opts.storage) config.storage = opts.storage;

  // Create directories
  fs.mkdirSync(tskDir, { recursive: true });

  if (config.storage === 'multi-file') {
    fs.mkdirSync(path.join(tskDir, TASKS_DIR), { recursive: true });
  }

  writeConfig(dir, config);

  // Create .gitignore for .tsk if desired
  const gitignorePath = path.join(tskDir, '.gitignore');
  fs.writeFileSync(gitignorePath, '# tsk internals that should not be committed\n');

  return config;
}

export function loadProject(from?: string): { root: string; config: ProjectConfig } {
  const root = findProjectRoot(from);
  const config = readConfig(root);
  return { root, config };
}

export function tasksDir(root: string): string {
  return path.join(root, TSK_DIR, TASKS_DIR);
}

export function tskDir(root: string): string {
  return path.join(root, TSK_DIR);
}
