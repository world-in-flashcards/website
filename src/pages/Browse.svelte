<script>
  import { FEATURES, FIELDS, LEVELS, PICTURES, best, fold, select, selectOthers } from '../lib/catalogue.js';
  import { go, linkTo, route, withQuery } from '../lib/router.svelte.js';
  import PlaceList from '../parts/PlaceList.svelte';

  let { catalogue } = $props();
  const query = $derived(route.query);
  const table = $derived(query.view === 'table');
  const places = $derived(select(catalogue, query));
  // The kind that holds the best answer stands open and first; another is folded, so it does not push the places down.
  const answer = $derived(best(catalogue, query)?.type);
  const others = $derived([
    { one: 'water', many: 'waters', found: selectOthers(catalogue.waters, query) },
    { one: 'currency', many: 'currencies', found: selectOthers(catalogue.currencies, query) },
  ].filter((o) => o.found.length).sort((a, b) => (b.one === answer) - (a.one === answer)));
  const FEW = 12;
  let few = $derived((query.q, FEW));
  const filtered = $derived(FIELDS.some((f) => (f === 'q' ? fold(query.q ?? '') : query[f])));
  const countries = $derived(catalogue.regions.filter((r) => r.level === 0));
  const set = (field) => (event) => go(withQuery('/', { ...query, [field]: event.currentTarget.value }), { replace: true });
</script>

<svelte:head><title>World in Flashcards</title></svelte:head>

<h1>World in Flashcards</h1>
<p class="lead">The maps, flags, emblems, names, capitals, currencies and waters behind the Anki decks, with the reason and the source for each value.</p>
<p class="lead">The purpose of this site is to let you pick any places in the world and get them as your own Anki deck. Until that is built, there are <a href="/download">a few ready-made decks to download</a>.</p>

<form onsubmit={(e) => e.preventDefault()}>
  <label>Level<select value={query.level ?? ''} onchange={set('level')}>
    <option value="">All levels</option>
    {#each LEVELS as l (l.tag)}<option value={l.tag}>{l.many}</option>{/each}
  </select></label>
  <label>Part of the world<select value={query.in ?? ''} onchange={set('in')}>
    <option value="">Everywhere</option>
    {#each catalogue.tree as c (c.slug)}
      <option value={c.slug}>{c.name}</option>
      {#each c.areas.filter((a) => a.slug) as a (a.slug)}<option value="{c.slug}::{a.slug}">&nbsp;&nbsp;&nbsp;{a.name}</option>{/each}
    {/each}
  </select></label>
  <label>Country<select value={query.country ?? ''} onchange={set('country')}>
    <option value="">All countries</option>
    {#each countries as c (c.code)}<option value={c.code}>{c.countryName}</option>{/each}
  </select></label>
  <label>Type<select value={query.type ?? ''} onchange={set('type')}>
    <option value="">All types</option>
    {#each catalogue.categories as t (t)}<option>{t}</option>{/each}
  </select></label>
  <label>Pictures<select value={query.pictures ?? ''} onchange={set('pictures')}>
    <option value="">With or without</option>
    {#each PICTURES as p (p.tag)}<option value={p.tag}>{p.label}</option>{/each}
  </select></label>
  <label>Show as<select value={query.view ?? ''} onchange={set('view')}>
    <option value="">List</option><option value="table">Table</option>
  </select></label>
</form>

{#each others as { one, many, found } (one)}
  <details open={one === answer || !places.length}>
  <summary><h2>{found.length} {found.length === 1 ? one : many}</h2></summary>
  <ul>{#each found.slice(0, few) as o (o.key)}<li><a href={linkTo(o)}>{o.name}</a> <span class="soft">{o.where ?? o.code}</span></li>{/each}{#if found.length > few}<li><button type="button" onclick={() => (few = Infinity)}>and {found.length - few} more</button></li>{/if}</ul>
  </details>
{/each}
<h2 aria-live="polite">
  {places.length.toLocaleString('en')} {places.length === 1 ? 'place' : 'places'}{#if query.feature}: {FEATURES[query.feature] ?? query.feature}{/if}
  {#if filtered}<a class="clear" href={withQuery('/', { view: query.view })}>Clear search and filters</a>{/if}
</h2>
{#if places.length}
  <PlaceList {places} {table} where />
{:else if !others.length}
  <p>Nothing matches. Try the English or the native name, the capital or an ISO code, or clear the filters.</p>
{/if}

<style>
  .lead { max-width: 42rem; margin: 0.75rem 0 0; }
  form { margin-top: 1.5rem; display: flex; flex-wrap: wrap; gap: 0.75rem 1rem; padding-bottom: 0.5rem; }
  label { display: grid; font-size: 0.8125rem; color: var(--soft); }
  select { font-size: 0.9375rem; color: var(--ink); background: var(--field); border: 1px solid #8c8c8c; border-radius: 2px; padding: 0.45rem 0.4rem; max-width: 10.75rem; }
  h2 { margin: 1.5rem 0 0.6rem; font-variant-numeric: tabular-nums; }
  summary { cursor: pointer; margin-top: 0.8rem; }
  summary h2 { display: inline-block; margin: 0; }
  details ul { margin-top: 0.6rem; }
  .clear { font-size: 0.9375rem; margin-left: 0.8rem; letter-spacing: 0; }
  button { padding: 0; border: 0; background: none; color: var(--link); text-decoration: underline; cursor: pointer; }
  ul { display: flex; flex-wrap: wrap; gap: 0.3rem 1.5rem; }
  @media (max-width: 53.75em) {
    form { display: grid; grid-template-columns: 1fr 1fr; }
    select { max-width: none; width: 100%; padding-block: 0.6rem; }
  }
</style>
