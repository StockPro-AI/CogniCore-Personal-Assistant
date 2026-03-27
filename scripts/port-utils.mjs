import net from 'node:net';
import { pathToFileURL } from 'node:url';

export async function findFreePort(startPort = 3000, maxPort = 65535) {
  for (let port = startPort; port <= maxPort; port += 1) {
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
  const requestedPort = Number.parseInt(process.argv[2] ?? '3000', 10);
  const startPort = Number.isNaN(requestedPort) ? 3000 : requestedPort;

  findFreePort(startPort)
    .then((port) => {
      process.stdout.write(`${port}\n`);
    })
    .catch((error) => {
      console.error(error instanceof Error ? error.message : String(error));
      process.exit(1);
    });
}
