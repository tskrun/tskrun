import { Command } from 'commander';
import { loadProject } from '../../core/project.js';
import { createTask } from '../../core/task.js';
import { resolveTemplate, applyTemplate } from '../../core/template.js';
import { createStorage } from '../../storage/index.js';
import { TaskCreateInput, Priority } from '../../types/task.js';
import { detectFormat, output } from '../formatters/index.js';
import { parseTags } from '../../utils/validate.js';

export function registerAdd(program: Command): void {
  program
    .command('add')
    .argument('<title>', 'Task title')
    .description('Create a new task')
    .option('-p, --priority <priority>', 'Priority: p0, p1, p2, p3')
    .option('-t, --tag <tags>', 'Comma-separated tags')
    .option('-s, --status <status>', 'Initial status')
    .option('--parent <id>', 'Parent task ID')
    .option('--template <name>', 'Apply a template')
    .option('--by <name>', 'Author name')
    .action(async (title: string, opts) => {
      const format = detectFormat(program.opts());
      const { root, config } = loadProject();
      const storage = createStorage(config.storage, root);

      let input: TaskCreateInput = {
        title,
        priority: opts.priority as Priority | undefined,
        tags: opts.tag ? parseTags(opts.tag) : undefined,
        status: opts.status,
        parent: opts.parent ? parseInt(opts.parent, 10) : undefined,
        by: opts.by,
      };

      if (opts.template) {
        const tpl = resolveTemplate(opts.template, config);
        input = applyTemplate(input, tpl);
      }

      const task = createTask(input, config, root);
      await storage.saveOne(task);

      console.log(output(format, {
        type: 'task',
        task,
        prefix: config.prefix,
        message: `Created ${config.prefix}-${task.id}: ${task.title}`,
      }));
    });
}
