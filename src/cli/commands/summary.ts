import { Command } from 'commander';
import { loadProject } from '../../core/project.js';
import { groupByStatus, filterTasks } from '../../core/task-query.js';
import { createStorage } from '../../storage/index.js';
import { detectFormat, output } from '../formatters/index.js';

export function registerSummary(program: Command): void {
  program
    .command('summary')
    .description('Show project summary with stats')
    .action(async () => {
      const format = detectFormat(program.opts());
      const { root, config } = loadProject();
      const storage = createStorage(config.storage, root);
      const allTasks = await storage.load();
      const tasks = filterTasks(allTasks, { archived: false });
      const grouped = groupByStatus(tasks, config.statuses);

      console.log(output(format, {
        type: 'summary',
        grouped,
        statuses: config.statuses,
        prefix: config.prefix,
        total: tasks.length,
      }));
    });
}
