import { Command } from 'commander';
import chalk from 'chalk';
import { initProject } from '../../core/project.js';
import { detectFormat, output } from '../formatters/index.js';

export function registerInit(program: Command): void {
  program
    .command('init')
    .description('Initialize a new tsk project in the current directory')
    .option('--defaults', 'Use default configuration without prompting')
    .option('--prefix <prefix>', 'Task ID prefix (default: TSK)')
    .option('--storage <type>', 'Storage mode: multi-file or single-file', 'multi-file')
    .action((opts) => {
      const format = detectFormat(program.opts());
      const config = initProject(process.cwd(), {
        defaults: opts.defaults,
        prefix: opts.prefix,
        storage: opts.storage,
      });
      const msg = `Initialized tsk project (prefix: ${config.prefix}, storage: ${config.storage})`;
      console.log(output(format, { type: 'message', message: msg }));
    });
}
