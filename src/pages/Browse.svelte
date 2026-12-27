<script>
  import { FIELDS, LEVELS, search, select } from '../lib/catalogue.js';
  import { currencyLink, go, route, withQuery } from '../lib/router.svelte.js';
  import PlaceList from '../parts/PlaceList.svelte';

  let { catalogue } = $props();
  const query = $derived(route.query);
  const table = $derived(query.view === 'table');
  const places = $derived(select(catalogue, query));
  const currencies = $derived(query.q && !FIELDS.some((f) => f !== 'q' && query[f]) ? search(catalogue.currencies, query.q) : []);
  const filtered = $derived(FIELDS.some((f) => query[f]));
  const countries = $derived(catalogue.regions.filter((r) => r.level === 0));
  const set = (field) => (event) => go(withQuery('/', { ...query, [field]: event.currentTarget.value }), { replace: true });
  const PICTURES = [['flag', 'With a flag'], ['emblem', 'With an emblem'], ['no-flag', 'Without a flag']];
</script>

<svelte:head><title>World in Flashcards</title></svelte:head>

<h1>World in Flashcards</h1>
<p class="lead">The maps, flags, emblems, names and capitals behind the Anki decks, with the reason and the source for each value.</p>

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
    {#each PICTURES as [value, text] (value)}<option {value}>{text}</option>{/each}
  </select></label>
  <label>Show as<select value={query.view ?? ''} onchange={set('view')}>
    <option value="">List</option><option value="table">Table</option>
  </select></label>
</form>

{#if currencies.length}
  <h2>{currencies.length} {currencies.length === 1 ? 'currency' : 'currencies'}</h2>
  <ul>{#each currencies.slice(0, 12) as c (c.key)}<li><a href={currencyLink(c)}>{c.name}</a> <span class="soft">{c.code}</span></li>{/each}</ul>
{/if}
<h2 aria-live="polite">
  {places.length.toLocaleString('en')} {places.length === 1 ? 'place' : 'places'}
  {#if filtered}<a class="clear" href={withQuery('/', { view: query.view })}>Clear search and filters</a>{/if}
</h2>
{#if places.length}
  <PlaceList {places} {table} where />
{:else if !currencies.length}
  <p>Nothing matches. Try the English or the native name, the capital or an ISO code, or clear the filters.</p>
{/if}

<style>
  .lead { max-width: 42rem; margin: 0.75rem 0 1.5rem; }
  form { display: flex; flex-wrap: wrap; gap: 0.75rem 1rem; padding-bottom: 0.5rem; }
  label { display: grid; font-size: 0.8125rem; color: var(--soft); }
  select { font-size: 0.9375rem; color: var(--ink); background: var(--field); border: 1px solid #8c8c8c; border-radius: 2px; padding: 0.45rem 0.4rem; max-width: 10.75rem; }
  h2 { margin: 1.5rem 0 0.6rem; font-variant-numeric: tabular-nums; }
  .clear { font-size: 0.9375rem; margin-left: 0.8rem; letter-spacing: 0; }
  ul { display: flex; flex-wrap: wrap; gap: 0.3rem 1.5rem; }
  @media (max-width: 860px) {
    form { display: grid; grid-template-columns: 1fr 1fr; }
    select { max-width: none; width: 100%; padding-block: 0.6rem; }
  }
</style>
