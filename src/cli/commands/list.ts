import { Command } from 'commander';
import { loadProject } from '../../core/project.js';
import { filterTasks, sortTasks, groupByStatus } from '../../core/task-query.js';
import { createStorage } from '../../storage/index.js';
import { detectFormat, output } from '../formatters/index.js';
import { Priority } from '../../types/task.js';
import type { SortField } from '../../core/task-query.js';

export function registerList(program: Command): void {
  program
    .command('list')
    .alias('ls')
    .description('List tasks')
    .option('-s, --status <status>', 'Filter by status')
    .option('-p, --priority <priority>', 'Filter by priority')
    .option('-t, --tag <tag>', 'Filter by tag')
    .option('--parent <id>', 'Filter by parent task ID')
    .option('--archived', 'Show archived tasks')
    .option('--sort <field>', 'Sort by: id, priority, status, created, updated', 'id')
    .option('--desc', 'Sort descending')
    .option('--group', 'Group by status (default for pretty)')
    .action(async (opts) => {
      const format = detectFormat(program.opts());
      const { root, config } = loadProject();
      const storage = createStorage(config.storage, root);

      let tasks = await storage.load();

      tasks = filterTasks(tasks, {
        status: opts.status,
        priority: opts.priority as Priority | undefined,
        tag: opts.tag,
        parent: opts.parent ? parseInt(opts.parent, 10) : undefined,
        archived: opts.archived ? true : false,
      });

      tasks = sortTasks(tasks, opts.sort as SortField, opts.desc ? 'desc' : 'asc');

      // Group by status for pretty output, flat list for others
      if (format === 'pretty' || opts.group) {
        const grouped = groupByStatus(tasks, config.statuses);
        console.log(output(format, {
          type: 'grouped',
          grouped,
          statuses: config.statuses,
          prefix: config.prefix,
        }));
      } else {
        console.log(output(format, { type: 'tasks', tasks, prefix: config.prefix }));
      }
    });
}
