import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { once } from 'node:events';
import { fileURLToPath } from 'node:url';
import { createAppServer } from './app-server.js';

/* /robots.txt has to be a robots.txt.
 *
 * serveStatic falls back to index.html for anything it cannot find, which is
 * right for a client-routed page and wrong for this: the site answered 200
 * text/html to every crawler that asked, so ackmud.com and aha.ackmud.com read
 * as having no robots.txt at all. The file now ships in public/, which is
 * checked before the SPA fallback — this pins that it stays that way, and that
 * the fallback itself still works for real routes.
 */
const repoRoot = path.resolve(fileURLToPath(new URL('..', import.meta.url)));

async function startServer() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'ack-web-robots-'));
  const staticDir = path.join(root, 'dist');
  fs.mkdirSync(staticDir);
  fs.writeFileSync(path.join(staticDir, 'index.html'), '<!doctype html><html><body>spa</body></html>');

  /* The real public/ directory, so this checks the file that actually ships. */
  const server = createAppServer({
    staticDir,
    publicDir: path.join(repoRoot, 'public'),
    helpDir: root,
    shelpDir: root,
    loreDir: root,
    fetchFn: () => {
      throw new Error('no upstream call expected');
    },
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  return { server, baseUrl: `http://127.0.0.1:${server.address().port}` };
}

test('robots.txt is served as a robots.txt, not the app shell', async (context) => {
  const { server, baseUrl } = await startServer();
  context.after(() => server.close());

  const res = await fetch(`${baseUrl}/robots.txt`);
  assert.equal(res.status, 200);
  assert.match(res.headers.get('content-type') ?? '', /^text\/plain/);

  const body = await res.text();
  assert.doesNotMatch(body, /<!doctype html>/i, 'served the SPA shell instead of the file');
  assert.match(body, /^User-agent: \*$/m);
  assert.match(body, /^Allow: \/$/m);
  assert.match(body, /^Disallow: \/api\/$/m);
});

test('a client-routed path still falls back to the app shell', async (context) => {
  const { server, baseUrl } = await startServer();
  context.after(() => server.close());

  /* The fallback is load-bearing for every page the router owns; fixing
   * robots.txt must not have turned real routes into 404s. */
  const res = await fetch(`${baseUrl}/reference/help`);
  assert.equal(res.status, 200);
  assert.match(res.headers.get('content-type') ?? '', /text\/html/);
  assert.match(await res.text(), /spa/);
});
