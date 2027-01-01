<script>
  import { go, route, withQuery } from '../lib/router.svelte.js';
  import PlaceList from '../parts/PlaceList.svelte';
  import Missing from './Missing.svelte';

  let { catalogue } = $props();
  const GROUPS = [['ocean', 'Oceans'], ['sea', 'Seas'], ['gulf', 'Gulfs'], ['bay', 'Bays'], ['strait', 'Straits'], ['lake', 'Lakes'], ['reservoir', 'Reservoirs']];
  const query = $derived(route.query);
  const waters = $derived([...catalogue.waters].sort((a, b) => a.name.localeCompare(b.name, 'en')));
  const oceans = $derived(waters.filter((w) => w.group === 'ocean'));
  const countries = $derived(catalogue.regions.filter((r) => r.level === 0 && waters.some((w) => w.countries.includes(r.code))));
  const found = $derived(waters.filter((w) =>
    (!query.type || w.group === query.type) &&
    (!query.ocean || w.key === query.ocean || w.partOf.includes(query.ocean)) &&
    (!query.country || w.countries.includes(query.country))));
  const set = (field) => (event) => go(withQuery('/waters', { ...query, [field]: event.currentTarget.value }), { replace: true });
</script>

<svelte:head><title>{waters.length ? 'Waters' : 'No such page'} | World in Flashcards</title></svelte:head>

{#if !waters.length}
  <Missing />
{:else}
  <h1>Waters</h1>
  <p class="lead">Oceans, seas, gulfs, bays, straits, lakes and reservoirs, and the places on their shores. The lakes and reservoirs are those of at least 1,000 km², and well-known smaller ones.</p>

  <form onsubmit={(e) => e.preventDefault()}>
    <label>Type<select value={query.type ?? ''} onchange={set('type')}>
      <option value="">All types</option>
      {#each GROUPS as [group, many] (group)}<option value={group}>{many}</option>{/each}
    </select></label>
    <label>Ocean<select value={query.ocean ?? ''} onchange={set('ocean')}>
      <option value="">Everywhere</option>
      {#each oceans as o (o.key)}<option value={o.key}>{o.name}</option>{/each}
    </select></label>
    <label>Country<select value={query.country ?? ''} onchange={set('country')}>
      <option value="">All countries</option>
      {#each countries as c (c.code)}<option value={c.code}>{c.countryName}</option>{/each}
    </select></label>
  </form>
  <p aria-live="polite">
    {found.length} {found.length === 1 ? 'water' : 'waters'}
    {#if query.type || query.ocean || query.country}<a class="clear" href="/waters">Clear filters</a>{/if}
  </p>

  {#if !found.length}
    <p>No water fits all of these. An ocean holds seas, gulfs, bays and straits here, but no lakes or reservoirs.</p>
  {/if}
  {#each GROUPS as [group, many] (group)}
    {@const list = found.filter((w) => w.group === group)}
    {#if list.length}
      <h2>{many} <span class="soft">{list.length}</span></h2>
      <PlaceList places={list} where />
    {/if}
  {/each}
{/if}

<style>
  .lead { max-width: 42rem; margin-top: 0.75rem; }
  form { margin: 1.5rem 0 1rem; display: flex; flex-wrap: wrap; gap: 0.75rem 1rem; }
  label { display: grid; font-size: 0.8125rem; color: var(--soft); }
  select { font-size: 0.9375rem; color: var(--ink); background: var(--field); border: 1px solid #8c8c8c; border-radius: 2px; padding: 0.45rem 0.4rem; max-width: 12rem; }
  .clear { margin-left: 0.8rem; }
  h2 { margin: 1.75rem 0 0.5rem; }
  @media (max-width: 53.75em) {
    form { display: grid; grid-template-columns: 1fr 1fr; }
    select { max-width: none; width: 100%; padding-block: 0.6rem; }
  }
</style>
