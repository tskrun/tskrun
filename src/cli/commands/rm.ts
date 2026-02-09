import { Command } from 'commander';
import { loadProject } from '../../core/project.js';
import { deleteTask } from '../../core/task.js';
import { createStorage } from '../../storage/index.js';
import { detectFormat, output } from '../formatters/index.js';
import { parseTaskId } from '../../utils/validate.js';

export function registerRm(program: Command): void {
  program
    .command('rm')
    .argument('<id>', 'Task ID to remove')
    .description('Remove a task permanently')
    .action(async (idStr: string) => {
      const format = detectFormat(program.opts());
      const { root, config } = loadProject();
      const storage = createStorage(config.storage, root);
      const id = parseTaskId(idStr);

      const task = await deleteTask(storage, id);
      console.log(output(format, {
        type: 'message',
        message: `Removed ${config.prefix}-${task.id}: ${task.title}`,
      }));
    });
}
