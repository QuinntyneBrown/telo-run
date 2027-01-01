// Serves the repository's docs/ folder on this computer only, for the mocks' tests and comparison.
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = fileURLToPath(new URL('../../', import.meta.url));
const types = {
  '.css': 'text/css',
  '.html': 'text/html; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
};

export async function serveMocks(port = 0) {
  const server = createServer(async (request, response) => {
    try {
      const path = fileURLToPath(
        new URL(
          `.${new URL(request.url, 'http://localhost').pathname}`,
          pathToFileURL(root),
        ),
      );
      if (!path.startsWith(`${root}docs${sep}`)) throw new Error('Outside docs/');
      const body = await readFile(path);
      response
        .writeHead(200, {
          'content-type': types[extname(path)] ?? 'application/octet-stream',
          'cache-control': 'max-age=60',
        })
        .end(body);
    } catch {
      response.writeHead(404).end('Not found');
    }
  });
  await new Promise((ready) => server.listen(port, '127.0.0.1', ready));
  return {
    address: `http://127.0.0.1:${server.address().port}`,
    close: () => new Promise((done) => server.close(done).closeAllConnections()),
  };
}
