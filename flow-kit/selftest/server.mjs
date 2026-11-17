// A static file server for the self-test, rooted at the design-baseline folder so the fixture loads the real
// web/tokens.css and web/components.css. Standard library only.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { join, normalize, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = normalize(join(dirname(fileURLToPath(import.meta.url)), '..', '..'));
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.woff2': 'font/woff2', '.svg': 'image/svg+xml' };

export async function serve({ delay = Number(process.env.FLOWKIT_DELAY_MS || 0) } = {}) {
  // `delay` (or FLOWKIT_DELAY_MS) slows every page response, to show the checks hold on a slow server.
  const server = createServer(async (req, res) => {
    if (delay && req.url.includes('.html')) await new Promise((r) => setTimeout(r, delay));
    const path = normalize(join(ROOT, decodeURIComponent(new URL(req.url, 'http://x').pathname)));
    if (!path.startsWith(ROOT)) { res.writeHead(403).end(); return; }
    try {
      const body = await readFile(path);
      res.writeHead(200, { 'content-type': TYPES[extname(path)] || 'application/octet-stream' }).end(body);
    } catch {
      res.writeHead(404).end();
    }
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const { port } = server.address();
  return { base: `http://127.0.0.1:${port}/flow-kit/selftest/fixture/`, close: () => new Promise((r) => server.close(r)) };
}
