import { Command } from 'commander';
import { loadProject } from '../../core/project.js';
import { getTask } from '../../core/task.js';
import { createStorage } from '../../storage/index.js';
import { detectFormat, output } from '../formatters/index.js';
import { parseTaskId } from '../../utils/validate.js';

export function registerView(program: Command): void {
  program
    .command('view')
    .argument('<id>', 'Task ID (e.g., 1 or TSK-1)')
    .description('View task details')
    .action(async (idStr: string) => {
      const format = detectFormat(program.opts());
      const { root, config } = loadProject();
      const storage = createStorage(config.storage, root);
      const id = parseTaskId(idStr);
      const task = await getTask(storage, id);

      console.log(output(format, { type: 'task', task, prefix: config.prefix }));
    });
}
