/** Reads a published release: `current.json` names it, and everything under it never changes. */
const DATA = import.meta.env.VITE_DATA ?? '/data';
const kept = new Map();
let base;

async function json(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url} answered ${response.status}`);
  return response.json();
}

function once(name) {
  if (!kept.has(name)) {
    const loading = json(`${base}/${name}`);
    loading.catch(() => kept.delete(name));
    kept.set(name, loading);
  }
  return kept.get(name);
}

export async function open() {
  const { release } = await json(`${DATA}/current.json`);
  base = `${DATA}/releases/${release}`;
  return once('index.json');
}

export const entity = (key) => once(`entities/${key}.json`);
export const maps = () => once('maps.json');
/** The address of a file stored under its hash (`media/<sha256>.<ext>`). */
export const file = (path) => `${DATA}/${path}`;
export const thumb = (key) => `${base}/thumbs/${key}.webp`;
/** Recordings to credit, each once: one file can say two values, a region's name and its capital's. */
export const distinct = (recordings) => [...new Map(recordings.map((r) => [`${r.file} ${r.spelling}`, r])).values()];
