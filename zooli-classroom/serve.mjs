/* A tiny local server with nothing to install:  node serve.mjs [port]  */
import http from 'node:http';
import { createReadStream, statSync } from 'node:fs';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = fileURLToPath(new URL('.', import.meta.url)), PORT = +process.argv[2] || 8095;
const TYPE = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2' };
http.createServer((q, r) => {
  try {
    let p = normalize(join(ROOT, decodeURIComponent(new URL(q.url, 'http://x').pathname)));
    if (p !== ROOT && !p.startsWith(ROOT.endsWith(sep) ? ROOT : ROOT + sep)) throw 0;
    if (statSync(p).isDirectory()) p = join(p, 'index.html');
    const n = statSync(p).size;
    r.writeHead(200, { 'content-type': TYPE[extname(p)] || 'application/octet-stream', 'content-length': n, 'cache-control': 'no-cache' }); createReadStream(p).pipe(r);
  } catch { r.writeHead(404).end('Not found'); }
}).listen(PORT, '127.0.0.1', () => console.log(`Zooli Classroom: http://localhost:${PORT}`));
