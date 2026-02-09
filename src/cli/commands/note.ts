import { Command } from 'commander';
import { loadProject } from '../../core/project.js';
import { getTask } from '../../core/task.js';
import { addActivity } from '../../core/activity.js';
import { createStorage } from '../../storage/index.js';
import { detectFormat, output } from '../formatters/index.js';
import { parseTaskId } from '../../utils/validate.js';

export function registerNote(program: Command): void {
  program
    .command('note')
    .argument('<id>', 'Task ID')
    .argument('<message>', 'Note message')
    .description('Add a note to a task')
    .option('--by <name>', 'Author name')
    .action(async (idStr: string, message: string, opts) => {
      const format = detectFormat(program.opts());
      const { root, config } = loadProject();
      const storage = createStorage(config.storage, root);
      const id = parseTaskId(idStr);
      const by = opts.by || process.env.USER || 'unknown';

      const task = await getTask(storage, id);
      addActivity(task, 'note', by, message);
      await storage.saveOne(task);

      console.log(output(format, {
        type: 'task',
        task,
        prefix: config.prefix,
        message: `Note added to ${config.prefix}-${task.id}`,
      }));
    });
}
