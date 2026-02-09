import { Command } from 'commander';
import * as http from 'node:http';
import * as path from 'node:path';
import { exec } from 'node:child_process';
import { loadProject } from '../../core/project.js';
import { createStorage } from '../../storage/index.js';
import { filterTasks } from '../../core/task-query.js';
import { dashboardHtml } from '../../web/dashboard.js';

export function registerWeb(program: Command): void {
  program
    .command('web')
    .description('Launch web dashboard')
    .option('--port <number>', 'Port number', '3456')
    .action(async (opts) => {
      const port = parseInt(opts.port, 10);
      const { root, config } = loadProject();
      const storage = createStorage(config.storage, root);
      const html = dashboardHtml();

      const server = http.createServer(async (req, res) => {
        const url = new URL(req.url || '/', `http://localhost:${port}`);

        if (url.pathname === '/api/data') {
          try {
            let tasks = await storage.load();
            tasks = filterTasks(tasks, { archived: false });
            res.writeHead(200, {
              'Content-Type': 'application/json',
              'Cache-Control': 'no-store',
            });
            const projectName = path.basename(root);
            res.end(JSON.stringify({ config, tasks, projectName }));
          } catch (err) {
            res.writeHead(500, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: 'Failed to load tasks' }));
          }
          return;
        }

        // Serve dashboard HTML for everything else
        res.writeHead(200, {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'no-store',
        });
        res.end(html);
      });

      server.on('error', (err: NodeJS.ErrnoException) => {
        if (err.code === 'EADDRINUSE') {
          console.error(`Port ${port} is already in use. Try: tsk web --port ${port + 1}`);
          process.exit(1);
        }
        throw err;
      });

      server.listen(port, () => {
        const url = `http://localhost:${port}`;
        console.log(`Dashboard running at ${url}`);
        console.log('Press Ctrl+C to stop\n');
        openBrowser(url);
      });
    });
}

function openBrowser(url: string): void {
  const cmd =
    process.platform === 'darwin' ? 'open' :
    process.platform === 'win32' ? 'start' :
    'xdg-open';
  exec(`${cmd} ${url}`, () => {});
}
