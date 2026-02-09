import * as fs from 'fs';
import * as path from 'path';
import { ProjectConfig, DEFAULT_CONFIG } from '../types/config.js';
import { ConfigError } from '../types/errors.js';
import { toYaml, fromYaml } from '../storage/yaml-utils.js';

const CONFIG_FILE = 'config.yml';

export function configPath(root: string): string {
  return path.join(root, '.tsk', CONFIG_FILE);
}

export function readConfig(root: string): ProjectConfig {
  const p = configPath(root);
  if (!fs.existsSync(p)) {
    throw new ConfigError(`Config file not found: ${p}`);
  }
  const text = fs.readFileSync(p, 'utf8');
  const parsed = fromYaml<Partial<ProjectConfig>>(text);
  return { ...DEFAULT_CONFIG, ...parsed };
}

export function writeConfig(root: string, config: ProjectConfig): void {
  const p = configPath(root);
  const dir = path.dirname(p);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  // Atomic write: write to temp then rename
  const tmp = p + '.tmp';
  fs.writeFileSync(tmp, toYaml(config), 'utf8');
  fs.renameSync(tmp, p);
}

export function incrementCounter(root: string): number {
  const config = readConfig(root);
  config.counter += 1;
  writeConfig(root, config);
  return config.counter;
}

export function getDefaults(): ProjectConfig {
  return { ...DEFAULT_CONFIG };
}
