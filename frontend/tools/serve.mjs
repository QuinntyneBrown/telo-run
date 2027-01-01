// Serves a built app as a static host does: routes answer index.html, a missing file 404, hashed files live a year.
import { createReadStream, readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize, resolve, sep } from 'node:path';

const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.json': 'application/json',
  '.webmanifest': 'application/manifest+json',
  '.woff2': 'font/woff2',
  '.wasm': 'application/wasm',
  '.glb': 'model/gltf-binary',
  '.ktx2': 'image/ktx2',
};

const isFile = (path) => statSync(path, { throwIfNoEntry: false })?.isFile() ?? false;

/** Answers a request as a static host does. The local HTTPS install uses it too. */
export function staticHandler(folder) {
  const root = resolve(folder);
  // The one source of the security headers, published beside the app (L2-089).
  const list = join(root, 'headers.json');
  const headers = isFile(list) ? JSON.parse(readFileSync(list, 'utf8')) : {};
  return (request, response) => {
    let path;
    try {
      path = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    } catch {
      response.writeHead(400).end();
      return;
    }
    let file = normalize(join(root, path));
    if (extname(path) === '') file = join(root, 'index.html');
    if (!file.startsWith(root + sep) || !isFile(file)) {
      response.writeHead(404, { 'Content-Type': 'text/plain' }).end('Not found');
      return;
    }
    const hashed = /-[A-Z0-9]{8}\.\w+$/.test(file);
    response.writeHead(200, {
      ...headers,
      'Content-Type': types[extname(file)] ?? 'application/octet-stream',
      'Cache-Control': hashed ? 'public, max-age=31536000, immutable' : 'no-cache',
    });
    createReadStream(file).pipe(response);
  };
}

export function serveStatic(folder, port) {
  const server = createServer(staticHandler(folder));
  return new Promise((done, failed) => {
    server.once('error', failed);
    server.listen(port, '127.0.0.1', () =>
      done({
        url: `http://127.0.0.1:${server.address().port}`,
        close: () => new Promise((closed) => server.close(closed)),
      }),
    );
  });
}

if (import.meta.filename === process.argv[1]) {
  const [folder, port] = process.argv.slice(2);
  const { url } = await serveStatic(folder, Number(port));
  console.log(`Serving ${folder} at ${url}`);
}
