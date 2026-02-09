import { Command } from 'commander';
import { loadProject } from '../../core/project.js';
import { moveTask, batchMove } from '../../core/task.js';
import { createStorage } from '../../storage/index.js';
import { detectFormat, output } from '../formatters/index.js';
import { parseTaskId } from '../../utils/validate.js';

export function registerMove(program: Command): void {
  program
    .command('move')
    .argument('<args...>', 'Task ID(s) and target status (last arg is status)')
    .description('Move task(s) to a new status')
    .option('--by <name>', 'Author name')
    .action(async (args: string[], opts) => {
      const format = detectFormat(program.opts());
      const { root, config } = loadProject();
      const storage = createStorage(config.storage, root);

      if (args.length < 2) {
        console.error('Usage: tsk move <id...> <status>');
        process.exit(1);
      }

      const newStatus = args[args.length - 1];
      const idStrs = args.slice(0, -1);
      const ids = idStrs.map(parseTaskId);

      if (ids.length === 1) {
        const task = await moveTask(storage, ids[0], newStatus, config, opts.by);
        console.log(output(format, {
          type: 'task',
          task,
          prefix: config.prefix,
          message: `Moved ${config.prefix}-${task.id} → ${newStatus}`,
        }));
      } else {
        const tasks = await batchMove(storage, ids, newStatus, config, opts.by);
        console.log(output(format, {
          type: 'tasks',
          tasks,
          prefix: config.prefix,
          message: `Moved ${tasks.length} tasks → ${newStatus}`,
        }));
      }
    });
}
