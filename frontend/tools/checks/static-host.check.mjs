// Acceptance Test
// Traces to: L2-108
// Description: any static host will do. Every route opens directly, and a missing file answers 404.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import { serveStatic } from '../serve.mjs';
import { dist, repository } from './paths.mjs';

let server;
before(async () => (server = await serveStatic(dist, 0)));
after(() => server.close());

test('any static host will do', async () => {
  for (const route of ['/', '/run', '/no/such/page']) {
    const answer = await fetch(server.url + route);
    assert.equal(answer.status, 200, route);
    assert.match(await answer.text(), /<tr-root>/, route);
    assert.equal(answer.headers.get('cache-control'), 'no-cache', route);
  }
  assert.equal((await fetch(`${server.url}/missing.js`)).status, 404);
  assert.equal((await fetch(`${server.url}/%2e%2e/%2e%2e/package.json`)).status, 404);
  const script = /src="(main-[^"]+\.js)"/.exec(readFileSync(join(dist, 'index.html'), 'utf8'))[1];
  const hashed = await fetch(`${server.url}/${script}`);
  assert.match(hashed.headers.get('cache-control'), /max-age=31536000, immutable/);
});

test('the deployment guide lists the same headers and rules', () => {
  const guide = readFileSync(join(repository, 'docs/deployment.md'), 'utf8');
  for (const said of ['index.html', '404', 'no-cache', 'max-age=31536000, immutable', 'HTTPS'])
    assert.ok(guide.includes(said), `docs/deployment.md: ${said} is missing`);
});
