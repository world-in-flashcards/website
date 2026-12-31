/** Reads a published release: `current.json` names it, and everything under it never changes. */
const DATA = import.meta.env.VITE_DATA ?? '/data';
const kept = new Map();
let base;

async function load(url, as = 'json') {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url} answered ${response.status}`);
  return response[as]();
}

/** Loads a file once; one that failed is asked for again the next time. */
function once(url, as) {
  if (!kept.has(url)) {
    const loading = load(url, as);
    loading.catch(() => kept.delete(url));
    kept.set(url, loading);
  }
  return kept.get(url);
}

export async function open() {
  const { release } = await load(`${DATA}/current.json`);
  base = `${DATA}/releases/${release}`;
  return { ...(await once(`${base}/index.json`)), release };
}

export const entity = (key) => once(`${base}/entities/${key}.json`);
export const maps = () => once(`${base}/maps.json`);
/** Every site the pages link to: `[site, pages that use it, pages that only cite it]`. */
export const sources = () => once(`${base}/sources.json`);
/** The address of a file stored under its hash (`media/<sha256>.<ext>`). */
export const file = (path) => `${DATA}/${path}`;
/** The text of a drawing, for a map whose regions the page itself points at. */
export const drawing = (path) => once(file(path), 'text');
export const thumb = (key) => `${base}/thumbs/${key}.webp`;
/** Recordings to credit, each once: one file can say two values, a region's name and its capital's. */
export const distinct = (recordings) => [...new Map(recordings.map((r) => [`${r.file} ${r.spelling}`, r])).values()];
