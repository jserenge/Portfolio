
import {createServer} from 'node:http';
import {createReadStream} from 'node:fs';
import {stat} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root = fileURLToPath(new URL('./dist/', import.meta.url));
const base = process.env.PORTFOLIO_BASE ?? '/Portfolio/';
const port = Number(process.env.PORTFOLIO_PORT ?? 4173);
const mime = {'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8',
  '.woff2':'font/woff2','.txt':'text/plain; charset=utf-8','.xml':'application/xml','.svg':'image/svg+xml',
  '.jpg':'image/jpeg','.png':'image/png','.webp':'image/webp','.pdf':'application/pdf'};

async function send(response, filename, status, head) {
  const type = mime[path.extname(filename)] ?? 'application/octet-stream';
  response.writeHead(status, {'Content-Type':type, 'Cache-Control':'no-store', 'X-Content-Type-Options':'nosniff'});
  if (head) return response.end();
  const stream = createReadStream(filename);
  stream.on('error', () => response.destroy());
  stream.pipe(response);
}

createServer(async (request, response) => {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, {Allow:'GET, HEAD'}).end();
    return;
  }
  try {
    const url = new URL(request.url, 'http://127.0.0.1');
    if (url.pathname === '/' && base !== '/') {
      response.writeHead(302, {Location:base}).end();
      return;
    }
    if (!url.pathname.startsWith(base)) throw new Error('Outside the portfolio path');
    const relative = decodeURIComponent(url.pathname.slice(base.length));
    const filename = path.resolve(root, relative);
    const within = path.relative(root, filename);
    if (within === '..' || within.startsWith('..' + path.sep) || path.isAbsolute(within)) throw new Error('Outside preview');
    const info = await stat(filename);
    if (info.isDirectory() && !url.pathname.endsWith('/')) {
      response.writeHead(301, {Location:url.pathname + '/' + url.search}).end();
      return;
    }
    const document = info.isDirectory() ? path.join(filename, 'index.html') : filename;
    if (!(info.isDirectory() ? await stat(document) : info).isFile()) throw new Error('File not found');
    await send(response, document, 200, request.method === 'HEAD');
  } catch {
    await send(response, path.join(root, '404.html'), 404, request.method === 'HEAD');
  }
}).listen(port, '127.0.0.1', () => console.log('Local preview http://127.0.0.1:' + port + base));
