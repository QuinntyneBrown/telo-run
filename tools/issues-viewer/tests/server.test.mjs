import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { once } from 'node:events';
import { mkdir, mkdtemp, rm, symlink, writeFile } from 'node:fs/promises';
import http from 'node:http';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { after, before, describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { paceNotes, sampleIssues } from './support/sample-issues.mjs';

const SERVER = fileURLToPath(new URL('../server.mjs', import.meta.url));

/** GET without the path clean-up that fetch does, so traversal reaches the server. */
async function get(port, target, method = 'GET') {
  const req = http.request({ host: '127.0.0.1', port, path: target, method }).end();
  const [res] = await once(req, 'response');
  let body = '';
  for await (const chunk of res) body += chunk;
  return { status: res.statusCode, body, json: () => JSON.parse(body) };
}

describe('API over a temporary folder', () => {
  let root;
  let server;
  let port;

  before(async () => {
    root = await mkdtemp(path.join(tmpdir(), 'telo-run-issues-'));
    await writeFile(path.join(root, 'secret.md'), 'secret');
    const { createServer } = await import(pathToFileURL(SERVER).href);
    server = createServer(root);
    server.listen(0, '127.0.0.1');
    await once(server, 'listening');
    port = server.address().port;
  });

  after(async () => {
    server?.close();
    await rm(root, { recursive: true, force: true });
  });

  test('AC2 returns no issues while the folder does not exist', async () => {
    const res = await get(port, '/api/issues');
    assert.equal(res.status, 200);
    assert.deepEqual(res.json().issues, []);
  });

  test('AC4-AC6 returns the details the page needs, without the template', async () => {
    await mkdir(path.join(root, 'docs/issues'), { recursive: true });
    await mkdir(path.join(root, 'docs/specs'));
    await writeFile(path.join(root, 'docs/issues/TEMPLATE.md'), '# NNN — Title\n');
    await writeFile(path.join(root, paceNotes.path), paceNotes.content);
    for (const { filename, content } of sampleIssues) {
      await writeFile(path.join(root, 'docs/issues', filename), content);
    }
    const body = (await get(port, '/api/issues')).json();
    assert.equal(body.issuesDir, 'docs/issues');
    assert.deepEqual(body.issues, sampleIssues);
    assert.deepEqual((await get(port, `/api/doc?path=${paceNotes.path}`)).json(), paceNotes);
  });

  test('AC8 refuses writes and files outside docs/', async () => {
    await symlink(path.join(root, 'secret.md'), path.join(root, 'docs/link.md'));
    for (const target of [
      '/api/doc?path=../../secret.md',
      '/api/doc?path=docs/../secret.md',
      `/api/doc?path=${encodeURIComponent(path.join(root, 'secret.md'))}`,
      '/api/doc?path=docs/link.md',
      '/api/doc?path=docs/missing.md',
      '/../secret.md',
      '/secret.md',
    ]) {
      const res = await get(port, target);
      assert.ok(res.status === 400 || res.status === 404, `${target} gave ${res.status}`);
      assert.ok(!res.body.includes('secret'), target);
    }
    assert.equal((await get(port, '/api/issues', 'POST')).status, 405);
  });
});

test('AC1 starts from this checkout and stops on Ctrl+C with a tab open', { timeout: 10_000 }, async (t) => {
  const child = spawn(process.execPath, [SERVER], { env: { ...process.env, PORT: '0' }, stdio: ['ignore', 'pipe', 'inherit'] });
  t.after(() => child.kill('SIGKILL'));
  const [line] = await Promise.race([
    once(child.stdout.setEncoding('utf8'), 'data'),
    once(child, 'exit').then(() => assert.fail('the server did not start')),
  ]);
  const port = Number(/http:\/\/127\.0\.0\.1:(\d+)\//.exec(line)[1]);

  assert.match((await get(port, '/')).body, /<title>Telo Run Issues<\/title>/);
  const { issues } = (await get(port, '/api/issues')).json();
  assert.ok(issues.some((x) => x.filename === 'README.md'));

  // An open tab keeps this stream alive.
  const stream = http.get({ host: '127.0.0.1', port, path: '/api/events' });
  stream.on('error', () => {});
  const [events] = await once(stream, 'response');
  events.on('error', () => {});
  await once(events, 'data');

  child.kill('SIGINT');
  const [code] = await once(child, 'exit');
  assert.equal(code, 0);
});
