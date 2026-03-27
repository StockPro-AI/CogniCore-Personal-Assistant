import net from 'node:net';
import { pathToFileURL } from 'node:url';

// CogniCore default port - deliberately uncommon to avoid conflicts
const COGNICORE_DEFAULT_PORT = 58137;

export async function findFreePort(startPort = COGNICORE_DEFAULT_PORT, maxPort = 65535) {
  for (let port = startPort; port <= maxPort; port++) {
    const isFree = await new Promise((resolve) => {
      const server = net.createServer();

      server.unref();
      server.on('error', () => resolve(false));
      server.listen({ host: '127.0.0.1', port }, () => {
        server.close(() => resolve(true));
      });
    });

    if (isFree) {
      return port;
    }
  }

  throw new Error(`No free port found between ${startPort} and ${maxPort}.`);
}

const isCliEntryPoint = Boolean(process.argv[1]) && import.meta.url === pathToFileURL(process.argv[1]).href;

if (isCliEntryPoint) {
  const requestedPort = Number.parseInt(process.argv[2] ?? String(COGNICORE_DEFAULT_PORT), 10);
  const startPort = Number.isNaN(requestedPort) ? COGNICORE_DEFAULT_PORT : requestedPort;

  findFreePort(startPort)
    .then((port) => {
      process.stdout.write(`${port}\n`);
    })
    .catch((error) => {
      console.error(error instanceof Error ? error.message : String(error));
      process.exit(1);
    });
}
