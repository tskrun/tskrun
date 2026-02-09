import { Priority } from '../types/task.js';

const STATUS_EMOJI: Record<string, string> = {
  todo: '📋',
  in_progress: '🔧',
  review: '👀',
  done: '✅',
  archived: '📦',
};

const PRIORITY_EMOJI: Record<string, string> = {
  p0: '🔴',
  p1: '🟠',
  p2: '🟡',
  p3: '🟢',
};

export function statusEmoji(status: string): string {
  return STATUS_EMOJI[status] || '📌';
}

export function priorityEmoji(priority: Priority): string {
  return PRIORITY_EMOJI[priority] || '';
}
