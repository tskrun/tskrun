import { Task } from '../../types/task.js';
import { StatusDef } from '../../types/config.js';
import { formatJson } from './json.js';
import { formatYaml } from './yaml.js';
import { formatQuietTask, formatQuietTasks } from './quiet.js';
import {
  formatPrettyTaskLine,
  formatPrettyTaskDetail,
  formatPrettyGrouped,
  formatPrettySummary,
  formatPrettyActivity,
} from './pretty.js';

export type OutputFormat = 'pretty' | 'json' | 'yaml' | 'quiet';

export function detectFormat(opts: { json?: boolean; yaml?: boolean; quiet?: boolean; format?: string }): OutputFormat {
  if (opts.json || opts.format === 'json') return 'json';
  if (opts.yaml || opts.format === 'yaml') return 'yaml';
  if (opts.quiet || opts.format === 'quiet') return 'quiet';
  // Auto-detect: pretty for TTY, json for pipes
  if (process.stdout.isTTY) return 'pretty';
  return 'json';
}

export function output(format: OutputFormat, data: {
  type: 'task' | 'tasks' | 'grouped' | 'summary' | 'activity' | 'message';
  task?: Task;
  tasks?: Task[];
  grouped?: Map<string, Task[]>;
  statuses?: StatusDef[];
  prefix?: string;
  message?: string;
  total?: number;
  limit?: number;
}): string {
  const prefix = data.prefix || 'TSK';

  switch (format) {
    case 'json':
      if (data.type === 'task') return formatJson(data.task);
      if (data.type === 'tasks') return formatJson(data.tasks);
      if (data.type === 'grouped') return formatJson(Object.fromEntries(data.grouped!));
      if (data.type === 'summary') {
        const summary: Record<string, number> = {};
        for (const [k, v] of data.grouped!) summary[k] = v.length;
        return formatJson({ total: data.total, statuses: summary });
      }
      if (data.type === 'activity') {
        const entries = (data.tasks || []).flatMap(t =>
          t.activity.map(a => ({ taskId: t.id, ...a }))
        );
        entries.sort((a, b) => b.timestamp.localeCompare(a.timestamp));
        return formatJson(entries.slice(0, data.limit || 20));
      }
      if (data.type === 'message') return formatJson({ message: data.message });
      return '';

    case 'yaml':
      if (data.type === 'task') return formatYaml(data.task);
      if (data.type === 'tasks') return formatYaml(data.tasks);
      if (data.type === 'grouped') return formatYaml(Object.fromEntries(data.grouped!));
      if (data.type === 'summary') {
        const summary: Record<string, number> = {};
        for (const [k, v] of data.grouped!) summary[k] = v.length;
        return formatYaml({ total: data.total, statuses: summary });
      }
      if (data.type === 'message') return formatYaml({ message: data.message });
      return '';

    case 'quiet':
      if (data.type === 'task' && data.task) return formatQuietTask(data.task);
      if (data.type === 'tasks' && data.tasks) return formatQuietTasks(data.tasks);
      return '';

    case 'pretty':
    default:
      if (data.type === 'task' && data.task) return formatPrettyTaskDetail(data.task, prefix);
      if (data.type === 'tasks' && data.tasks) {
        return data.tasks.map(t => formatPrettyTaskLine(t, prefix)).join('\n');
      }
      if (data.type === 'grouped' && data.grouped) {
        return formatPrettyGrouped(data.grouped, data.statuses || [], prefix);
      }
      if (data.type === 'summary' && data.grouped) {
        return formatPrettySummary(data.grouped, data.statuses || [], data.total || 0);
      }
      if (data.type === 'activity' && data.tasks) {
        return formatPrettyActivity(data.tasks, prefix, data.limit || 20);
      }
      if (data.type === 'message') return data.message || '';
      return '';
  }
}
