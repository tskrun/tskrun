import chalk from 'chalk';
import { Task, Priority } from '../../types/task.js';
import { StatusDef } from '../../types/config.js';
import { statusEmoji, priorityEmoji } from '../../utils/emoji.js';
import { relativeTime } from '../../utils/date.js';

const PRIORITY_COLORS: Record<string, (s: string) => string> = {
  p0: chalk.bgRed.white.bold,
  p1: chalk.red,
  p2: chalk.yellow,
  p3: chalk.green,
};

function priorityBadge(p: Priority): string {
  const colorFn = PRIORITY_COLORS[p] || chalk.white;
  return colorFn(` ${p.toUpperCase()} `);
}

function tagBadge(tag: string): string {
  return chalk.cyan(`#${tag}`);
}

export function formatPrettyTaskLine(task: Task, prefix: string): string {
  const id = chalk.dim(`${prefix}-${task.id}`);
  const title = task.archived ? chalk.strikethrough(task.title) : task.title;
  const pri = priorityBadge(task.priority);
  const tags = task.tags.map(tagBadge).join(' ');
  const age = chalk.dim(relativeTime(task.updated));
  const parts = [id, pri, title];
  if (tags) parts.push(tags);
  parts.push(age);
  return parts.join(' ');
}

export function formatPrettyTaskDetail(task: Task, prefix: string): string {
  const lines: string[] = [];
  const header = chalk.bold(`${prefix}-${task.id}: ${task.title}`);
  lines.push(header);
  lines.push('');
  lines.push(`  Status:   ${statusEmoji(task.status)} ${task.status}`);
  lines.push(`  Priority: ${priorityEmoji(task.priority)} ${task.priority.toUpperCase()}`);
  if (task.tags.length) {
    lines.push(`  Tags:     ${task.tags.map(tagBadge).join(', ')}`);
  }
  if (task.parent !== undefined) {
    lines.push(`  Parent:   ${prefix}-${task.parent}`);
  }
  lines.push(`  Created:  ${task.created} (${relativeTime(task.created)})`);
  lines.push(`  Updated:  ${task.updated} (${relativeTime(task.updated)})`);
  lines.push(`  By:       ${task.by}`);

  if (task.activity.length > 0) {
    lines.push('');
    lines.push(chalk.bold('  Activity:'));
    for (const entry of task.activity) {
      const time = chalk.dim(relativeTime(entry.timestamp));
      const action = chalk.cyan(entry.action);
      const detail = entry.detail ? chalk.dim(` — ${entry.detail}`) : '';
      lines.push(`    ${time} ${action} by ${entry.by}${detail}`);
    }
  }

  return lines.join('\n');
}

export function formatPrettyGrouped(
  grouped: Map<string, Task[]>,
  statuses: StatusDef[],
  prefix: string,
): string {
  const lines: string[] = [];
  for (const [statusName, tasks] of grouped) {
    if (tasks.length === 0) continue;
    const statusDef = statuses.find(s => s.name === statusName);
    const label = statusDef?.label || statusName;
    const emoji = statusEmoji(statusName);
    lines.push('');
    lines.push(chalk.bold(`${emoji} ${label} (${tasks.length})`));
    lines.push(chalk.dim('─'.repeat(40)));
    for (const task of tasks) {
      lines.push(`  ${formatPrettyTaskLine(task, prefix)}`);
    }
  }
  if (lines.length === 0) {
    return chalk.dim('No tasks found.');
  }
  return lines.join('\n');
}

export function formatPrettySummary(
  grouped: Map<string, Task[]>,
  statuses: StatusDef[],
  total: number,
): string {
  const lines: string[] = [];
  lines.push(chalk.bold('\n📊 Project Summary\n'));

  const maxLabelLen = Math.max(
    ...statuses.map(s => (s.label || s.name).length),
    10,
  );
  const maxCount = Math.max(...[...grouped.values()].map(t => t.length), 1);

  for (const status of statuses) {
    const tasks = grouped.get(status.name) || [];
    const count = tasks.length;
    const label = (status.label || status.name).padEnd(maxLabelLen);
    const emoji = statusEmoji(status.name);
    const barLen = total > 0 ? Math.round((count / total) * 30) : 0;
    const bar = chalk.green('█'.repeat(barLen)) + chalk.dim('░'.repeat(30 - barLen));
    const pct = total > 0 ? Math.round((count / total) * 100) : 0;
    lines.push(`  ${emoji} ${label} ${bar} ${count} (${pct}%)`);
  }

  lines.push('');
  lines.push(chalk.dim(`  Total: ${total} tasks`));
  return lines.join('\n');
}

export function formatPrettyActivity(tasks: Task[], prefix: string, limit: number): string {
  // Collect all activity entries with task context
  const entries: { task: Task; entry: Task['activity'][0] }[] = [];
  for (const task of tasks) {
    for (const entry of task.activity) {
      entries.push({ task, entry });
    }
  }
  entries.sort((a, b) => b.entry.timestamp.localeCompare(a.entry.timestamp));
  const limited = entries.slice(0, limit);

  if (limited.length === 0) {
    return chalk.dim('No activity found.');
  }

  const lines: string[] = [];
  lines.push(chalk.bold('\n📝 Activity Log\n'));
  for (const { task, entry } of limited) {
    const time = chalk.dim(relativeTime(entry.timestamp));
    const id = chalk.dim(`${prefix}-${task.id}`);
    const action = chalk.cyan(entry.action);
    const detail = entry.detail ? chalk.dim(` — ${entry.detail}`) : '';
    lines.push(`  ${time} ${id} ${action} by ${entry.by}${detail}`);
  }
  return lines.join('\n');
}
