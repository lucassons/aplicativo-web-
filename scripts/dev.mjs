// Sobe backend (tsx watch) e frontend (Vite) juntos em desenvolvimento.
import { spawn } from 'node:child_process';

const isWin = process.platform === 'win32';
const procs = [
  spawn(isWin ? 'npm.cmd' : 'npm', ['run', 'dev:server'], { stdio: 'inherit', shell: isWin }),
  spawn(isWin ? 'npm.cmd' : 'npm', ['run', 'dev:client'], { stdio: 'inherit', shell: isWin }),
];

const stop = () => {
  for (const p of procs) p.kill('SIGTERM');
  process.exit(0);
};
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
for (const p of procs) p.on('exit', (code) => code && code !== 0 && stop());
