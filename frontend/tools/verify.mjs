// Runs every required check. Checks that do not depend on each other run at the same time.
import { spawn } from 'node:child_process';

const stages = [
  ['format:check', 'lint:rules', 'lint:styles', 'lint:types', 'test', 'build'],
  ['check', 'e2e'],
];

const run = (script) =>
  new Promise((done) => {
    const started = Date.now();
    const child = spawn('npm', ['run', '--silent', script], {
      shell: process.platform === 'win32',
    });
    let output = '';
    child.stdout.on('data', (text) => (output += text));
    child.stderr.on('data', (text) => (output += text));
    child.once('close', (code) => {
      const seconds = ((Date.now() - started) / 1000).toFixed(1);
      console.log(`${code === 0 ? 'passed' : 'FAILED'}  ${script} (${seconds} s)`);
      if (code !== 0) console.log(output);
      else if (['test', 'check', 'e2e'].includes(script))
        console.log(output.trimEnd().split('\n').slice(-12).join('\n'));
      done(code === 0);
    });
  });

for (const stage of stages) {
  const passed = await Promise.all(stage.map(run));
  if (passed.includes(false)) process.exit(1);
}
