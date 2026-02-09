import { ProjectConfig } from '../types/config.js';

export function nextId(config: ProjectConfig): number {
  return config.counter + 1;
}

export function formatId(id: number, prefix: string): string {
  return `${prefix}-${id}`;
}

export function parseIdString(idStr: string): number {
  const cleaned = idStr.replace(/^[a-zA-Z]+-/, '');
  return parseInt(cleaned, 10);
}
