import { Command } from 'commander';
import { loadProject } from '../../core/project.js';
import { createStorage } from '../../storage/index.js';
import { detectFormat, output } from '../formatters/index.js';

export function registerLog(program: Command): void {
  program
    .command('log')
    .description('Show activity log across all tasks')
    .option('-n, --limit <count>', 'Number of entries to show', '20')
    .action(async (opts) => {
      const format = detectFormat(program.opts());
      const { root, config } = loadProject();
      const storage = createStorage(config.storage, root);
      const tasks = await storage.load();
      const limit = parseInt(opts.limit, 10) || 20;

      console.log(output(format, {
        type: 'activity',
        tasks,
        prefix: config.prefix,
        limit,
      }));
    });
}
