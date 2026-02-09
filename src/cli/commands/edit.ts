import { Command } from 'commander';
import { loadProject } from '../../core/project.js';
import { updateTask } from '../../core/task.js';
import { createStorage } from '../../storage/index.js';
import { detectFormat, output } from '../formatters/index.js';
import { parseTaskId, parseTags } from '../../utils/validate.js';
import { Priority } from '../../types/task.js';

export function registerEdit(program: Command): void {
  program
    .command('edit')
    .argument('<id>', 'Task ID')
    .description('Edit task fields')
    .option('--title <title>', 'New title')
    .option('-p, --priority <priority>', 'New priority')
    .option('-t, --tag <tags>', 'Set tags (comma-separated)')
    .option('-s, --status <status>', 'New status')
    .option('--parent <id>', 'New parent task ID')
    .option('--by <name>', 'Author name')
    .action(async (idStr: string, opts) => {
      const format = detectFormat(program.opts());
      const { root, config } = loadProject();
      const storage = createStorage(config.storage, root);
      const id = parseTaskId(idStr);

      const task = await updateTask(storage, id, {
        title: opts.title,
        priority: opts.priority as Priority | undefined,
        tags: opts.tag ? parseTags(opts.tag) : undefined,
        status: opts.status,
        parent: opts.parent ? parseInt(opts.parent, 10) : undefined,
        by: opts.by,
      }, config);

      console.log(output(format, {
        type: 'task',
        task,
        prefix: config.prefix,
        message: `Updated ${config.prefix}-${task.id}`,
      }));
    });
}
