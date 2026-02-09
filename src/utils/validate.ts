import { InvalidFieldError } from '../types/errors.js';
import { Priority } from '../types/task.js';
import { StatusDef } from '../types/config.js';

const VALID_PRIORITIES: Priority[] = ['p0', 'p1', 'p2', 'p3'];

export function validatePriority(value: string): Priority {
  if (!VALID_PRIORITIES.includes(value as Priority)) {
    throw new InvalidFieldError('priority', value, VALID_PRIORITIES);
  }
  return value as Priority;
}

export function validateStatus(value: string, statuses: StatusDef[]): string {
  const names = statuses.map(s => s.name);
  if (!names.includes(value)) {
    throw new InvalidFieldError('status', value, names);
  }
  return value;
}

export function validateTitle(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) {
    throw new InvalidFieldError('title', value);
  }
  return trimmed;
}

export function parseTaskId(value: string): number {
  // Accept "1", "TSK-1", "tsk-1", etc.
  const cleaned = value.replace(/^[a-zA-Z]+-/, '');
  const num = parseInt(cleaned, 10);
  if (isNaN(num) || num <= 0) {
    throw new InvalidFieldError('task ID', value);
  }
  return num;
}

export function parseTags(value: string): string[] {
  return value.split(',').map(t => t.trim()).filter(Boolean);
}
