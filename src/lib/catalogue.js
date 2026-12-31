/** The search index as objects, and the one query that search, filters and (later) an export share. */
export const LEVELS = [
  { id: 0, tag: 'country', one: 'Country or territory', many: 'Countries and territories' },
  { id: 1, tag: 'first', one: 'First-level subdivision', many: 'First-level subdivisions' },
  { id: 2, tag: 'second', one: 'Second-level subdivision', many: 'Second-level subdivisions' },
  { id: 3, tag: 'other', one: 'Other area', many: 'Other areas' },
];

/** What a place's `features` say, as its own page words them. */
export const FEATURES = {
  landlocked: 'Landlocked', 'doubly-landlocked': 'Doubly landlocked', enclave: 'Enclave',
  'claimed-by-another-state': 'Claimed by another state', 'limited-recognition': 'Limited recognition',
  'split-capital': 'More than one capital', 'un-non-self-governing': 'On the UN list of non-self-governing territories',
  'unrecognised-claim': 'Unrecognised claim', 'sovereign-base-area': 'Sovereign base area', 'easter-egg': 'Not a real place',
};

const LETTERS = { ß: 'ss', æ: 'ae', œ: 'oe', ø: 'o', đ: 'd', ð: 'd', ł: 'l', ı: 'i', þ: 'th', ħ: 'h', ŧ: 't', ŋ: 'n', ə: 'e' };

/**
 * Lower case, with accents, vowel marks, apostrophes and full stops off and other punctuation as spaces, so `sao tome`
 * finds São Tomé and `washington dc` Washington, D.C. A stop before a figure stays, for `ESP.7_1` and `ESP.71_1` differ,
 * and so does a slash within a word, as in the sign `S/`. `St` before a name is Saint.
 */
export function fold(text) {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f\u064b-\u065f\u200b-\u200f'’‘ʻʼ`]|\.(?!\d)/g, '')
    .normalize('NFC')
    .replace(/[ßæœøđðłıþħŧŋə]/g, (c) => LETTERS[c])
    .replace(/ \/ |[\s–—,،()-]+/g, ' ')
    .trim()
    .replace(/(^| )st (?=\S)/g, '$1saint ');
}

const parts = (text) => text.split(' / ');

const byName = new Intl.Collator('en').compare;

export function build(index) {
  const columns = index.regionColumns;
  const regions = index.regions.map((row) => Object.fromEntries(columns.map((c, i) => [c, row[i]])));
  const byCode = new Map(regions.map((r) => [r.code, r]));
  for (const r of regions) {
    r.type = 'region';
    // What its thumbnail shows, as the release makes them: the first flag, else the first emblem.
    r.thumb = r.flags ? 'flag' : r.emblems ? 'emblem' : '';
    const country = byCode.get(r.country);
    r.countryName = country.name.replace(/ \((country|region)\)$/, '');
    r.where = r.level ? r.countryName : '';
    searchable(r, {
      names: [r.name, ...parts(r.native)],
      codes: [r.code, ...(r.iso ?? [])],
      others: [...parts(r.capital), ...parts(r.capitalNative), r.code, ...r.formerCodes, r.level ? r.countryName : ''],
    });
  }
  regions.sort((a, b) => a.level - b.level || byName(a.name, b.name));

  const currencies = index.currencies.map((row) => {
    const c = Object.fromEntries(index.currencyColumns.map((name, i) => [name, row[i]]));
    return searchable({ ...c, type: 'currency' }, { names: [c.name, ...parts(c.native), c.code], codes: c.signs ?? [], others: c.subunits });
  });
  currencies.sort((a, b) => byName(a.name, b.name));

  // A release may hold no waters. They stay in its order: the oceans, the other seas, the lakes, each the largest first.
  const waters = (index.waters ?? []).map((row) => {
    const w = Object.fromEntries(index.waterColumns.map((name, i) => [name, row[i]]));
    const places = w.countries.map((code) => byCode.get(code).countryName);
    const more = places.length - 3;
    Object.assign(w, { type: 'water', code: w.key, where: places.slice(0, 3).join(', ') + (more > 0 ? ` and ${more} more` : '') });
    return searchable(w, { names: [w.name, ...parts(w.native)], codes: [w.code], others: [] }, [w.category, w.group, ...places]);
  });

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
    regions, currencies, waters, label, terms: index.terms, release: index.release,
    region: (code) => byCode.get(code) ?? byCode.get(code?.toUpperCase()),
    /** The places that had this code before, several where a place was divided. */
    renamed: (code) => regions.filter((r) => r.formerCodes.includes(code)),
    currency: (id) => id && currencies.find((c) => c.code === id.toUpperCase() || c.key === id.toUpperCase()),
    water: (key) => waters.find((w) => w.key === key?.toUpperCase()),
    tree: sorted(tree).map(([slug, areas]) => ({
      slug, name: label(slug), areas: sorted(areas).map(([area, countries]) => ({ slug: area, name: label(area), countries })),
    })),
    categories: [...new Set(regions.map((r) => r.category))].sort(byName),
    subdivisions: (code, level) => regions.filter((r) => r.country === code && r.level === level),
    children: (code) => regions.filter((r) => r.parent === code),
  };
}

/** Gives an item the texts a search reads, folded. `codes` answer only when typed whole, `also` only beside a name. */
function searchable(item, texts, also = []) {
  for (const [kind, list] of Object.entries(texts)) item[kind] = list.map(fold).filter(Boolean);
  item.words = ` ${[...item.names, ...item.others, ...also.map(fold)].join(' ')}`;
  return item;
}

/** How well a place answers a search, 0 for not at all: whole name, whole code, start of a name, of a word, then anywhere. */
function score(item, needle) {
  // A country's two letters before a name spelt like them: `NO` is Norway, not Haiti's Nò.
  let best = item.codes.includes(needle) ? (item.level === 0 && needle.length === 2 ? 100 : 90) : 0;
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
  return fold(text) ? ranked(items, text).map(([, item]) => item) : items;
}

/** Every item that answers, with its points, the best first. */
function ranked(items, text) {
  const needle = fold(text);
  const words = needle.split(' ');
  const hits = [];
  for (const item of items) {
    let points = score(item, needle);
    // Several words may name a place and its country or capital: "la rioja spain". After those come the places where
    // some of the words stand further into a text: "otago new zealand".
    if (!points && words.length > 1) {
      if (words.every((w) => score(item, w))) points = 20;
      else if (words.every((w) => item.words.includes(` ${w}`) || score(item, w))) points = 10;
      // Between places of one level, the one whose name the search begins with.
      if (points && item.names.some((name) => needle.startsWith(name))) points += 0.5;
    }
    if (points) hits.push([points - (item.level ?? 0), item]);
  }
  return hits.sort((a, b) => b[0] - a[0]);
}

/** A selection of places. Its fields are the address's own (`?q=&level=&in=&country=&type=&pictures=&feature=`). */
export const FIELDS = ['q', 'level', 'in', 'country', 'type', 'pictures', 'feature'];

export const PICTURES = [
  { tag: 'flag', label: 'With a flag', test: (r) => r.flags > 0 },
  { tag: 'emblem', label: 'With an emblem', test: (r) => r.emblems > 0 },
  { tag: 'no-flag', label: 'Without a flag', test: (r) => !r.flags },
];

export function select(catalogue, query) {
  const level = LEVELS.find((l) => l.tag === query.level)?.id;
  const tests = [];
  if (query.level) tests.push((r) => r.level === level);
  if (query.in) tests.push((r) => r.continent === query.in || r.continent.startsWith(`${query.in}::`));
  if (query.country) tests.push((r) => r.country === query.country);
  if (query.type) tests.push((r) => r.category === query.type);
  if (query.feature) tests.push((r) => r.features.includes(query.feature));
  if (query.pictures) tests.push(PICTURES.find((p) => p.tag === query.pictures)?.test ?? (() => false));
  const places = tests.length ? catalogue.regions.filter((r) => tests.every((t) => t(r))) : catalogue.regions;
  return search(places, query.q ?? '');
}

/** The currencies or waters listed with those places: what the search finds, unless a filter asks for places alone. */
export function selectOthers(items, query) {
  if (!fold(query.q ?? '') || FIELDS.some((f) => f !== 'q' && query[f])) return [];
  return search(items, query.q);
}

/**
 * The best answer among them all, or nothing where nothing is searched for. A country that has the word in its name comes
 * before a water or a currency that only begins with it: `Congo` is a country before it is a franc.
 */
export function best(catalogue, query) {
  if (!fold(query.q ?? '')) return undefined;
  const hits = ranked([...select(catalogue, query), ...selectOthers([...catalogue.currencies, ...catalogue.waters], query)], query.q);
  const [points, first] = hits[0] ?? [];
  if (!first || first.type === 'region' || points >= 90) return first;
  return hits.find(([p, item]) => item.level === 0 && p >= 60)?.[1] ?? first;
}
