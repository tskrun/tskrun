import { Command } from 'commander';
import chalk from 'chalk';
import { TskError } from '../types/errors.js';
import { registerInit } from './commands/init.js';
import { registerAdd } from './commands/add.js';
import { registerView } from './commands/view.js';
import { registerList } from './commands/list.js';
import { registerMove } from './commands/move.js';
import { registerEdit } from './commands/edit.js';
import { registerNote } from './commands/note.js';
import { registerLog } from './commands/log.js';
import { registerArchive } from './commands/archive.js';
import { registerRm } from './commands/rm.js';
import { registerSummary } from './commands/summary.js';
import { registerWeb } from './commands/web.js';

const program = new Command();

program
  .name('tsk')
  .version('1.0.0')
  .description('Lightweight, file-based project tracker')
  .option('--json', 'Output as JSON')
  .option('--yaml', 'Output as YAML')
  .option('--quiet', 'Minimal output (IDs only)');

// Register all commands
registerInit(program);
registerAdd(program);
registerView(program);
registerList(program);
registerMove(program);
registerEdit(program);
registerNote(program);
registerLog(program);
registerArchive(program);
registerRm(program);
registerSummary(program);
registerWeb(program);

// Global error handler
program.exitOverride();

async function main() {
  try {
    await program.parseAsync(process.argv);
  } catch (err: unknown) {
    if (err instanceof TskError) {
      if (process.stdout.isTTY) {
        console.error(chalk.red(`Error: ${err.message}`));
      } else {
        console.error(JSON.stringify({ error: err.message }));
      }
      process.exit(err.exitCode);
    }

    // Commander errors (--help, --version, unknown command)
    if (err && typeof err === 'object' && 'exitCode' in err) {
      const cmdErr = err as { exitCode: number; code?: string };
      if (cmdErr.code === 'commander.helpDisplayed' || cmdErr.code === 'commander.version') {
        process.exit(0);
      }
      process.exit(cmdErr.exitCode);
    }

    // Unexpected errors
    console.error(chalk.red('Unexpected error:'), err);
    process.exit(1);
  }
}

main();
