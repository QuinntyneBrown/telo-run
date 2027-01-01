// Serves the world's own pages without the rest of the app: node projects/world/page/serve.mjs [port]
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { build } from 'esbuild';

const here = import.meta.dirname;
const port = Number(process.argv[2] ?? process.env.PORT ?? 4300);
const kinds = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.glb': 'model/gltf-binary',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
};
const roots = { assets: join(here, '../assets'), sky: process.env.WORLD_SKIES ?? '' };

async function script(name) {
  const made = await build({
    entryPoints: [join(here, `${name}.ts`)],
    bundle: true,
    format: 'esm',
    target: 'es2022',
    write: false,
    sourcemap: 'inline',
    external: ['node:*'],
    tsconfigRaw: '{}',
  });
  return made.outputFiles[0].contents;
}

createServer(async (request, response) => {
  const path = normalize(decodeURIComponent(new URL(request.url ?? '/', 'http://local').pathname));
  try {
    const [, first, ...rest] = path.split('/');
    let body;
    if (roots[first]) body = await readFile(join(roots[first], rest.join('/')));
    else if (path.endsWith('.js')) body = await script(path.slice(1, -3));
    else body = await readFile(join(here, path === '/' ? 'index.html' : path));
    response.writeHead(200, {
      'Content-Type':
        kinds[extname(path)] ?? (path === '/' ? 'text/html' : 'application/octet-stream'),
      'Cache-Control': 'no-store',
    });
    response.end(body);
  } catch (error) {
    response.writeHead(404, { 'Content-Type': 'text/plain' });
    response.end(error instanceof Error ? error.message : 'Not found');
  }
}).listen(port, '127.0.0.1', () => console.log(`World: http://127.0.0.1:${port}`));
