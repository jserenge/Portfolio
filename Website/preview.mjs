
import {createServer} from 'node:http';
import {createReadStream} from 'node:fs';
import {stat} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root = fileURLToPath(new URL('./dist/', import.meta.url));
const base = process.env.PORTFOLIO_BASE ?? '/Portfolio/';
const reviewRoot = process.env.PORTFOLIO_REVIEW_DIRECTORY ? path.resolve(process.env.PORTFOLIO_REVIEW_DIRECTORY) : null;
const port = Number(process.env.PORTFOLIO_PORT ?? 4173);
const mime = {'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8',
  '.woff2':'font/woff2','.txt':'text/plain; charset=utf-8','.xml':'application/xml','.svg':'image/svg+xml',
  '.jpg':'image/jpeg','.png':'image/png','.webp':'image/webp','.gif':'image/gif','.pdf':'application/pdf','.json':'application/json; charset=utf-8','.md':'text/plain; charset=utf-8','.csv':'text/csv; charset=utf-8','.mp4':'video/mp4'};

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
    if (reviewRoot && url.pathname === '/review') { response.writeHead(302,{Location:'/review/'}).end();return; }
    const reviewing = reviewRoot && url.pathname.startsWith('/review/');
    if (!reviewing && !url.pathname.startsWith(base)) throw new Error('Outside the portfolio path');
    const selectedRoot = reviewing ? reviewRoot : root;
    const relative = decodeURIComponent(url.pathname.slice(reviewing ? '/review/'.length : base.length));
    const filename = path.resolve(selectedRoot, reviewing && !relative ? 'review.html' : relative);
    const within = path.relative(selectedRoot, filename);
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
