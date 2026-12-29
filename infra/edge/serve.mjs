// Serves the built app and a local release the way CloudFront does: through the same two functions, from the same keys.
//
//     npm run build && node infra/edge/serve.mjs [port]      then http://127.0.0.1:<port>/
import { createReadStream, readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, resolve } from 'node:path';
import { createGzip } from 'node:zlib';
import { fileURLToPath } from 'node:url';

const RELEASE = resolve(process.env.WIF_RELEASE ?? 'local-release');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.mp3': 'audio/mpeg',
  '.woff2': 'font/woff2' };

function edge(name, values) {
  let code = readFileSync(fileURLToPath(new URL(`${name}.js`, import.meta.url)), 'utf8');
  for (const [word, value] of Object.entries(values)) code = code.replaceAll(word, value);
  return new Function(`${code}; return handler;`)();
}
const before = edge('request', { POINTER: 'current-test.json' });
const after = edge('response', { TEST_SITE: 'true' });

/** The file behind a key of the bucket, for the part of the site it was asked from. */
export function fileOf(asked, uri) {
  if (uri === '/current-test.json') return resolve(RELEASE, 'current.json');
  return asked.startsWith('/data/') ? resolve(RELEASE, uri.slice(1)) : resolve('dist', uri.slice(1));
}

export function answer(url, host) {
  const request = { uri: url.split('?')[0], headers: { host: { value: host } } };
  const asked = request.uri;
  const result = before({ request });
  let status = result.statusCode, file, size;
  if (!status) {
    try {
      file = fileOf(asked, result.uri);
      ({ size } = statSync(file));
      status = 200;
    } catch {
      [status, file] = [403, undefined]; // what S3 answers for a file that is not there
    }
  }
  const { headers } = after({ response: { statusCode: status, headers: { ...(result.statusCode ? result.headers : {}) } } });
  if (file) headers['content-type'] = { value: TYPES[extname(file)] };
  return { status, headers, file, size };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const port = Number(process.argv[2] ?? 47341);
  createServer((req, res) => {
    const { status, headers, file, size } = answer(req.url, req.headers.host);
    res.statusCode = status;
    for (const [name, { value }] of Object.entries(headers)) if (name !== 'strict-transport-security') res.setHeader(name, value);
    if (!file) return res.end();
    if (/json|svg|text/.test(headers['content-type'].value)) {
      res.setHeader('content-encoding', 'gzip');
      return createReadStream(file).pipe(createGzip()).pipe(res);
    }
    res.setHeader('content-length', size);
    createReadStream(file).pipe(res);
  }).listen(port, '127.0.0.1', () => console.log(`http://127.0.0.1:${port}/`));
}
