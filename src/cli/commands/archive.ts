import { Command } from 'commander';
import { loadProject } from '../../core/project.js';
import { archiveTask, unarchiveTask, archiveDone } from '../../core/archive.js';
import { createStorage } from '../../storage/index.js';
import { detectFormat, output } from '../formatters/index.js';
import { parseTaskId } from '../../utils/validate.js';

export function registerArchive(program: Command): void {
  program
    .command('archive')
    .argument('[id]', 'Task ID to archive')
    .description('Archive a task or all done tasks')
    .option('--done', 'Archive all tasks with done status')
    .option('--undo', 'Unarchive a task')
    .option('--by <name>', 'Author name')
    .action(async (idStr: string | undefined, opts) => {
      const format = detectFormat(program.opts());
      const { root, config } = loadProject();
      const storage = createStorage(config.storage, root);
      const by = opts.by || process.env.USER || 'unknown';

      if (opts.done) {
        const doneStatuses = config.statuses
          .filter(s => s.done)
          .map(s => s.name);
        const archived = await archiveDone(storage, doneStatuses, by);
        console.log(output(format, {
          type: 'tasks',
          tasks: archived,
          prefix: config.prefix,
          message: `Archived ${archived.length} tasks`,
        }));
        return;
      }

      if (!idStr) {
        console.error('Usage: tsk archive <id> or tsk archive --done');
        process.exit(1);
      }

      const id = parseTaskId(idStr);

      if (opts.undo) {
        const task = await unarchiveTask(storage, id, by);
        console.log(output(format, {
          type: 'task',
          task,
          prefix: config.prefix,
          message: `Unarchived ${config.prefix}-${task.id}`,
        }));
      } else {
        const task = await archiveTask(storage, id, by);
        console.log(output(format, {
          type: 'task',
          task,
          prefix: config.prefix,
          message: `Archived ${config.prefix}-${task.id}`,
        }));
      }
    });
}
