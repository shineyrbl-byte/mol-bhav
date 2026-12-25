// Tiny local server: static files from public/, functions from api/.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
import { Readable } from 'node:stream';

const root = new URL('..', import.meta.url).pathname;
try { process.loadEnvFile(join(root, '.env')); } catch { /* checked below */ }
if (!process.env.SARVAM_API_KEY) { console.error('Put SARVAM_API_KEY in .env first.'); process.exit(1); }
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg' };
const PORT = process.env.PORT || 4173;

createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://localhost:${PORT}`);
    const fn = url.pathname.match(/^\/api\/([a-z]+)$/)?.[1];
    if (fn && existsSync(join(root, 'api', fn + '.js'))) {
      const handler = (await import(join(root, 'api', fn + '.js')))[req.method];
      if (!handler) return res.writeHead(405).end();
      const body = req.method === 'POST' ? Readable.toWeb(req) : undefined;
      const out = await handler(new Request(url, { method: req.method, headers: req.headers, body, duplex: 'half' }));
      res.writeHead(out.status, Object.fromEntries(out.headers));
      return out.body ? Readable.fromWeb(out.body).on('error', () => res.destroy()).pipe(res) : res.end();
    }
    const path = normalize(decodeURIComponent(url.pathname)).replace(/\/$/, '/index.html');
    const data = await readFile(join(root, 'public', path));
    res.writeHead(200, { 'Content-Type': TYPES[extname(path)] ?? 'application/octet-stream', 'Cache-Control': 'no-store' }).end(data);
  } catch (e) {
    if (e.code !== 'ENOENT') console.error(e);
    if (!res.headersSent) res.writeHead(e.code === 'ENOENT' ? 404 : 500);
    res.end();
  }
}).listen(PORT, '127.0.0.1', () => console.log(`Mol-Bhav is open at http://localhost:${PORT}`));
