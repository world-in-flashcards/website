import { createReadStream, statSync } from 'node:fs';
import { extname, resolve, sep } from 'node:path';
import { createGzip } from 'node:zlib';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { defineConfig } from 'vite';

const RELEASE = resolve(process.env.WIF_RELEASE ?? 'local-release');
const TYPES = {
  '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png',
  '.webp': 'image/webp', '.mp3': 'audio/mpeg',
};

/** Serves a local release under /data/, compressed. Only media is cached: a local release is rewritten under its name. */
function localRelease() {
  const serve = (req, res, next) => {
    if (!req.url?.startsWith('/data/')) {
      try {
        decodeURI(req.url ?? '');
      } catch {
        req.url = '/'; // Vite refuses a malformed address; the app itself says that it names no page.
      }
      return next();
    }
    const path = req.url.split('?')[0];
    const file = resolve(RELEASE, path.slice('/data/'.length));
    const type = TYPES[extname(file)];
    let size;
    try {
      if (!file.startsWith(RELEASE + sep) || !type) throw new Error('not served');
      size = statSync(file).size;
    } catch {
      res.statusCode = 404;
      return res.end('Not found');
    }
    res.setHeader('Content-Type', type);
    res.setHeader('Cache-Control', path.startsWith('/data/media/') ? 'max-age=3600' : 'no-cache');
    const text = type.includes('json') || type.includes('svg');
    if (text && /\bgzip\b/.test(req.headers['accept-encoding'] ?? '')) {
      res.setHeader('Content-Encoding', 'gzip');
      return createReadStream(file).pipe(createGzip()).pipe(res);
    }
    res.setHeader('Content-Length', size);
    createReadStream(file).pipe(res);
  };
  return {
    name: 'local-release',
    configureServer: (server) => void server.middlewares.use(serve),
    configurePreviewServer: (server) => void server.middlewares.use(serve),
  };
}

const address = { host: '127.0.0.1', port: 47321, strictPort: true };

export default defineConfig({
  plugins: [svelte(), localRelease()],
  server: { ...address, watch: { ignored: ['**/local-release/**'] } },
  preview: address,
});
