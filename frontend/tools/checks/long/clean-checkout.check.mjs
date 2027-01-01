// Acceptance Test
// Traces to: L2-108
// Description: a clean checkout starts with the documented commands. It downloads packages, so npm test leaves it out.
import assert from 'node:assert/strict';
import { execFileSync, spawn, spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import { chromium } from '@playwright/test';
import { examples, repository } from '../paths.mjs';

let copy;
let app;
const npm = (args, options = {}) =>
  spawnSync('npm', args, { cwd: app, encoding: 'utf8', timeout: 50_000, ...options });

before(() => {
  copy = mkdtempSync(join(tmpdir(), 'telo-run-checkout-'));
  app = join(copy, 'frontend');
  // The tracked files as they are staged. Nothing that is ignored or forgotten comes along.
  execFileSync('git', ['checkout-index', '--all', `--prefix=${copy}/`], { cwd: repository });
});
after(() => rmSync(copy, { recursive: true, force: true }));

/** Starts the app and waits for the address, or for the process to stop. */
async function start(args, look) {
  const child = spawn('npm', ['start', '--', ...args], { cwd: app, detached: true });
  let output = '';
  const ended = new Promise((done) => child.once('close', done));
  const seen = new Promise((done) => {
    for (const stream of [child.stdout, child.stderr])
      stream.on('data', (text) => {
        output += text;
        if (look.test(output)) done();
      });
  });
  const limit = setTimeout(() => process.kill(-child.pid, 'SIGKILL'), 30_000);
  await Promise.race([seen, ended]);
  clearTimeout(limit);
  return {
    output: () => output,
    stop: async () => {
      if (child.exitCode === null) process.kill(-child.pid, 'SIGTERM');
      await ended;
    },
  };
}

async function opensHome(address) {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.goto(address);
    await page.getByRole('heading', { level: 1, name: '5 km race' }).waitFor();
  } finally {
    await browser.close();
  }
}

async function portInUse(port) {
  const server = createServer((socket) => socket.end('still here'));
  await new Promise((done, failed) => {
    server.once('error', failed);
    server.listen(port, 'localhost', done);
  });
  return server;
}

test('a wrong Node.js version is named', () => {
  cpSync(join(examples, 'old-node.cjs'), join(copy, 'old-node.cjs'));
  const result = npm(['ci'], {
    env: { ...process.env, NODE_OPTIONS: `--require "${join(copy, 'old-node.cjs')}"` },
  });
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /EBADENGINE/);
  assert.match(result.stderr, /24\.15\.0/);
  assert.match(result.stderr, /20\.0\.0/);
  assert.ok(!readdirSync(app).includes('node_modules'));
});

test('a clean checkout starts', async () => {
  const installed = npm(['ci']);
  assert.equal(installed.status, 0, installed.stderr);
  const started = await start(['--port', '4273'], /localhost:4273/);
  try {
    await opensHome('http://localhost:4273');
  } finally {
    await started.stop();
  }
});

test('a port in use is named, and another works', async () => {
  const other = await portInUse(4274);
  try {
    const refused = await start(['--port', '4274'], /4274 is already in use/i);
    assert.match(refused.output(), /4274 is already in use/i);
    await refused.stop();
  } finally {
    other.close();
  }
  const started = await start(['--port', '4275'], /localhost:4275/);
  await started.stop();
  assert.match(started.output(), /localhost:4275/);
});
