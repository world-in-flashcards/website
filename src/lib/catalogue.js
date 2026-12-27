/** The search index as objects, and the one query that search, filters and (later) an export share. */
export const LEVELS = [
  { id: 0, tag: 'country', one: 'Country or territory', many: 'Countries and territories' },
  { id: 1, tag: 'first', one: 'First-level subdivision', many: 'First-level subdivisions' },
  { id: 2, tag: 'second', one: 'Second-level subdivision', many: 'Second-level subdivisions' },
  { id: 3, tag: 'other', one: 'Other area', many: 'Other areas' },
];

const LETTERS = { ß: 'ss', æ: 'ae', œ: 'oe', ø: 'o', đ: 'd', ð: 'd', ł: 'l', ı: 'i', þ: 'th', ħ: 'h', ŧ: 't', ŋ: 'n', ə: 'e' };

/** Lower case, accents and apostrophes off, so `sao tome` finds São Tomé. Scripts without case pass through. */
export function fold(text) {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f'’‘ʻʼ`]/g, '')
    .normalize('NFC')
    .replace(/[ßæœøđðłıþħŧŋə]/g, (c) => LETTERS[c])
    .replace(/[\s–—-]+/g, ' ')
    .trim();
}

const byName = new Intl.Collator('en').compare;

export function build(index) {
  const columns = index.regionColumns;
  const regions = index.regions.map((row) => Object.fromEntries(columns.map((c, i) => [c, row[i]])));
  const byCode = new Map(regions.map((r) => [r.code, r]));
  const byFormer = new Map(regions.flatMap((r) => r.formerCodes.map((c) => [c, r])));
  for (const r of regions) {
    r.type = 'region';
    const country = byCode.get(r.country);
    r.countryName = country.name.replace(/ \((country|region)\)$/, '');
    r.names = [r.name, ...r.native.split(' / ')].map(fold);
    r.others = [r.capital, r.capitalNative, r.code, ...r.formerCodes, r.level ? r.countryName : ''].map(fold).filter(Boolean);
  }
  regions.sort((a, b) => a.level - b.level || byName(a.name, b.name));

  const currencies = index.currencies.map((row) => {
    const c = Object.fromEntries(index.currencyColumns.map((name, i) => [name, row[i]]));
    return { ...c, type: 'currency', names: [c.name, c.native, c.code].map(fold), others: c.subunits.map(fold) };
  });
  currencies.sort((a, b) => byName(a.name, b.name));

  // Continent -> M49 region -> countries and territories, for the side menu.
  const tree = new Map();
  for (const r of regions) {
    if (r.level !== 0 || !r.continent) continue;
    const [continent, area = ''] = r.continent.split('::');
    if (!tree.has(continent)) tree.set(continent, new Map());
    const areas = tree.get(continent);
    if (!areas.has(area)) areas.set(area, []);
    areas.get(area).push(r);
  }
  const label = (slug) => index.labels[slug] ?? slug;
  const sorted = (map) => [...map].sort(([a], [b]) => byName(label(a), label(b)));
  return {
    regions, currencies, label, terms: index.terms, release: index.release,
    region: (code) => byCode.get(code),
    renamed: (code) => byFormer.get(code),
    currency: (id) => currencies.find((c) => c.code === id || c.key === id),
    tree: sorted(tree).map(([slug, areas]) => ({
      slug, name: label(slug), areas: sorted(areas).map(([area, countries]) => ({ slug: area, name: label(area), countries })),
    })),
    categories: [...new Set(regions.map((r) => r.category))].sort(byName),
    subdivisions: (code, level) => regions.filter((r) => r.country === code && r.level === level),
    children: (code) => regions.filter((r) => r.parent === code),
  };
}

/** How well a place answers a search, 0 for not at all: whole name, start of a name, of a word, then anywhere. */
function score(item, needle) {
  let best = 0;
  for (const name of item.names) {
    if (name === needle) return 100;
    if (name.startsWith(needle)) best = Math.max(best, 80);
    else if (name.includes(` ${needle}`)) best = Math.max(best, 60);
    else if (name.includes(needle)) best = Math.max(best, 40);
  }
  for (const other of item.others) {
    if (other === needle) best = Math.max(best, 70);
    else if (other.startsWith(needle)) best = Math.max(best, 30);
  }
  return best;
}

export function search(items, text) {
  const needle = fold(text);
  if (!needle) return items;
  const words = needle.split(' ');
  const hits = [];
  for (const item of items) {
    let points = score(item, needle);
    // Several words may name a place and its country or capital: "la rioja spain".
    if (!points && words.length > 1 && words.every((w) => score(item, w))) points = 20;
    if (points) hits.push([points - (item.level ?? 0), item]);
  }
  return hits.sort((a, b) => b[0] - a[0]).map(([, item]) => item);
}

/** A selection of places. Its fields are the address's own (`?q=&level=&in=&country=&type=&pictures=&feature=`). */
export const FIELDS = ['q', 'level', 'in', 'country', 'type', 'pictures', 'feature'];

export function select(catalogue, query) {
  const level = LEVELS.find((l) => l.tag === query.level)?.id;
  const tests = [];
  if (level !== undefined) tests.push((r) => r.level === level);
  if (query.in) tests.push((r) => r.continent === query.in || r.continent.startsWith(`${query.in}::`));
  if (query.country) tests.push((r) => r.country === query.country);
  if (query.type) tests.push((r) => r.category === query.type);
  if (query.feature) tests.push((r) => r.features.includes(query.feature));
  if (query.pictures === 'flag') tests.push((r) => r.flags > 0);
  if (query.pictures === 'emblem') tests.push((r) => r.emblems > 0);
  if (query.pictures === 'no-flag') tests.push((r) => !r.flags);
  const places = tests.length ? catalogue.regions.filter((r) => tests.every((t) => t(r))) : catalogue.regions;
  return search(places, query.q ?? '');
}
