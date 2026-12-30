// Puts the app online.
//
//     npm run deploy             builds the app and puts it on the test site
//     npm run deploy -- --live   builds it and sends it to the live site, if the test site shows that very build
//     --built                    sends what is in dist/, and builds nothing
//
// It uses whatever AWS sign-in is active: `aws sso login` on one's own computer (AWS_PROFILE names the profile), the
// repository's role in GitHub Actions. Nothing is deleted: a page open in someone's browser may still ask for an older file.
import { execFileSync, execSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { extname, join, relative, sep } from 'node:path';
import { differing } from './same.mjs';

const BUCKET = 's3://world-in-flashcards';
const SITES = { test: 'https://test.worldinflashcards.com', live: 'https://worldinflashcards.com' };
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.png': 'image/png',
};
const FOREVER = 'public, max-age=31536000, immutable';
const site = process.argv.includes('--live') ? 'live' : 'test';
const dry = process.argv.includes('--dry-run');

function aws(...args) {
  if (dry) return console.log('aws', ...args.map((a) => (/\s/.test(a) ? `"${a}"` : a)));
  return execFileSync('aws', args, { stdio: ['ignore', 'pipe', 'inherit'], maxBuffer: 1 << 26 });
}

/** The page is put last, so that it never names a file that is not there yet. */
function put(files) {
  for (const file of [...files.filter((f) => f !== 'index.html'), 'index.html']) {
    const page = file === 'index.html';
    aws('s3', 'cp', `dist/${file}`, `${BUCKET}/site/${site}/${file}`, '--storage-class', 'INTELLIGENT_TIERING', '--only-show-errors',
      '--cache-control', page ? 'no-cache' : FOREVER, '--content-type', type(file));
  }
}

function type(file) {
  const known = TYPES[extname(file)];
  if (!known) throw new Error(`${file}: no content type is known for it (scripts/deploy.mjs, TYPES)`);
  return known;
}

if (!process.argv.includes('--built')) execSync('npm run build', { stdio: 'inherit' });
const files = readdirSync('dist', { recursive: true, withFileTypes: true }).filter((f) => f.isFile())
  .map((f) => relative('dist', join(f.parentPath, f.name)).split(sep).join('/'));
const page = readFileSync('dist/index.html', 'utf8');
if (site === 'live') {
  // Only what was looked at on the test site goes live: each file there must be this build's, byte for byte.
  const other = differing(files, (file) => readFileSync(`dist/${file}`), (file) => aws('s3', 'cp', `${BUCKET}/site/test/${file}`, '-'));
  if (!dry && other.length) throw new Error(`the test site does not show this build, so nothing was sent: ${other.join(', ')}`);
}
put(files);
if (dry) process.exit();

/** Asks the site itself: the page is the one just sent, its script answers, and the data opens. */
async function check(path, good) {
  const answer = await fetch(SITES[site] + path, { cache: 'no-store' });
  const text = await answer.text();
  if (!answer.ok || !good(text)) throw new Error(`${SITES[site]}${path} is not as sent (it answered ${answer.status})`);
  return text;
}
await new Promise((done) => setTimeout(done, 3000)); // CloudFront may answer from its copy for a second
await check('/', (text) => text === page);
await check(page.match(/src="([^"]+\.js)"/)[1], (text) => text.length > 0);
const { release } = JSON.parse(await check('/data/current.json', (text) => text.includes('release')));
await check(`/data/releases/${release}/index.json`, (text) => JSON.parse(text).regions.length > 0);
console.log(`${SITES[site]} shows this build, with the data of ${release}`);
