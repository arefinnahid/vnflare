/* Real local Pages runtime smoke test; never requests publisher sites. */
import { spawn } from 'node:child_process';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

const cwd = fileURLToPath(new URL('../', import.meta.url));
const child = spawn('npx', ['--yes', 'wrangler@4', 'pages', 'dev', 'public', '--port', '18880', '--ip', '127.0.0.1'],
  { cwd, detached: process.platform !== 'win32', env: { ...process.env, WRANGLER_SEND_METRICS: 'false' }, stdio: ['ignore', 'pipe', 'pipe'] });
let output = '';
child.stdout.on('data', value => { output += value; });
child.stderr.on('data', value => { output += value; });
try {
  let ready = false;
  for (let i = 0; i < 120; i++) {
    try {
      const response = await fetch('http://127.0.0.1:18880/api/vixen/health');
      if (response.ok && (await response.json()).status === 'ok') { ready = true; break; }
    } catch {}
    if (child.exitCode != null) throw new Error(output);
    await new Promise(resolve => setTimeout(resolve, 250));
  }
  assert.ok(ready, `Pages runtime did not start:\n${output}`);
  const checks = [
    ['/api/vixen/health', 200],
    ['/api/previews/resolve?channel=notreal&video_ids=1', 400],
    ['/api/vixen/scene', 400],
    ['/api/vixen?channel=notreal', 400],
    ['/api/vixen/videos?channel=notreal', 400],
    ['/api/vixen/scenes?channel=notreal', 400],
    ['/vn-preview-client.js', 200]
  ];
  for (const [route, status] of checks) {
    const response = await fetch(`http://127.0.0.1:18880${route}`);
    assert.equal(response.status, status, route);
    console.log(`PASS ${route}: HTTP ${status}`);
  }
  const post = await fetch('http://127.0.0.1:18880/api/previews/resolve', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ channel: 'milfy', video_ids: [] })
  });
  assert.equal(post.status, 400); assert.equal((await post.json()).code, 'invalid_ids');
  console.log('PASS POST resolver routes to a real function, with JSON validation');
  const options = await fetch('http://127.0.0.1:18880/api/previews/resolve', { method: 'OPTIONS' });
  assert.equal(options.status, 204); console.log('PASS OPTIONS: HTTP 204');
} finally {
  if (process.platform === 'win32') child.kill();
  else { try { process.kill(-child.pid, 'SIGTERM'); } catch {} }
}
