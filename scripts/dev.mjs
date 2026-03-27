import { spawn } from 'node:child_process';
import { findFreePort } from './port-utils.mjs';

const COGNICORE_DEFAULT_PORT = 58137;

const startPort = Number.parseInt(process.env.PORT ?? String(COGNICORE_DEFAULT_PORT), 10);
const port = await findFreePort(Number.isNaN(startPort) ? COGNICORE_DEFAULT_PORT : startPort);

const child = spawn(
  process.platform === 'win32' ? 'vite.cmd' : 'vite',
  ['--host', '0.0.0.0', '--port', String(port)],
  {
    stdio: 'inherit',
    shell: process.platform === 'win32',
    env: {
      ...process.env,
      PORT: String(port),
    },
  },
);

child.on('exit', (code, signal) => {
  process.exit(signal ? 130 : code ?? 0);
});

child.on('error', (error) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
});
