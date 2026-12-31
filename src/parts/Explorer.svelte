<script>
  import { LEVELS } from '../lib/catalogue.js';
  import { entity, maps } from '../lib/release.js';
  import { go, regionLink, route, withQuery } from '../lib/router.svelte.js';
  import CardMap from './CardMap.svelte';
  import Linked from './Linked.svelte';
  import LiveMap from './LiveMap.svelte';
  import PlaceList from './PlaceList.svelte';

  /**
   * Places on a map with their list beside it. `tiers` are the levels to choose between, each
   * `{ level, label, places, map }`, `map` naming an entry of the release's maps; a tier with `within` is drawn close.
   * The choices made are in the address (`?level=&view=&map=`), the first level, the list and the first map unsaid.
   */
  let { catalogue, tiers, name } = $props();
  const tag = (t) => LEVELS[t.level].tag;
  const picked = $derived(Math.max(0, tiers.findIndex((t) => tag(t) === route.query.level)));
  const tier = $derived(tiers[picked]);
  const table = $derived(route.query.view === 'table');
  const sheet = $derived(Math.max(0, Math.trunc(route.query.map) - 1 || 0));
  let lit = $derived((tier, sheet, ''));
  const choose = (choice) => go(withQuery(location.pathname, { ...route.query, ...choice }), { replace: true });
  // Asked for again with every choice, so that a failed answer does not last.
  const loading = $derived((tier, maps()));
  // Second-level units are listed under the first-level one they lie in.
  const groups = $derived.by(() => {
    if (tier.level !== 2 || tier.within) return [{ places: tier.places }];
    const parents = new Map();
    for (const p of tier.places) parents.set(p.parent, [...(parents.get(p.parent) ?? []), p]);
    return [...parents].map(([code, places]) => ({ parent: catalogue.region(code), places })).sort((a, b) => a.parent.name.localeCompare(b.parent.name, 'en'));
  });
</script>

<div class="bar">
  {#if tiers.length > 1}
    <fieldset>
      <legend class="hidden">Level</legend>
      {#each tiers as t, i (t.level)}
        <label class={{ on: picked === i }}><input class="hidden" type="radio" name="tier" checked={picked === i} onchange={() => choose({ level: i ? tag(t) : '', map: '' })} />{t.label}</label>
      {/each}
    </fieldset>
  {:else}
    <h2>{tier.label}</h2>
  {/if}
  <fieldset>
    <legend class="hidden">Show as</legend>
    <label class={{ on: !table }}><input class="hidden" type="radio" name="view" checked={!table} onchange={() => choose({ view: '' })} />List</label>
    <label class={{ on: table }}><input class="hidden" type="radio" name="view" checked={table} onchange={() => choose({ view: 'table' })} />Table</label>
  </fieldset>
</div>

<div class={["explorer", { table }]}>
  <div class="map">
    {#await loading}
      <p>Loading the map…</p>
    {:then all}
      {const map = $derived(all[tier.map])}
      {const off = $derived(tier.places.filter((p) => map?.missing.includes(p.code)))}
      {#if map}
        {#key map.files[sheet] + (tier.within ?? '')}
          <LiveMap {catalogue} path={map.files[sheet] ?? map.files[0]} reach={map.reach?.[sheet]} bind:lit only={tier.within ? tier.places.map((p) => p.code) : null} label="Map of {name}; the list has the same places as links" />
        {/key}
        {#if map.files.length > 1}
          <div class="sheets">
            {#each map.files as _, i (i)}<button type="button" aria-pressed={sheet === i} onclick={() => choose({ map: i ? String(i + 1) : '' })}>Map {i + 1}</button>{/each}
          </div>
        {/if}
        {#if off.length}<p class="small">Not on {map.files.length > 1 ? 'these maps' : 'this map'}: {#each off as p, i (p.code)}{i ? ', ' : ''}<a href={regionLink(p.code)}>{p.name}</a>{/each}.</p>{/if}
        <div class="data small soft">
          <details>
            <summary>Map data</summary>
            <ul>{#each map.sources as s, i (i)}<li><Linked tokens={s} /></li>{/each}</ul>
          </details>
          {#if map.sources.some((s) => JSON.stringify(s).includes('OpenStreetMap'))}<span>Contains data from <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> (ODbL)</span>{/if}
        </div>
      {:else if tier.places.length === 1}
        <!-- The deck asks for no place on a map of one, so the place's own card shows where it is. -->
        {#await entity(tier.places[0].key)}
          <p>Loading the map…</p>
        {:then one}
          {#if one.map}<CardMap map={one.map} name={tier.places[0].name} />{/if}
        {:catch error}
          <p>The map did not load ({error.message}). Reload the page to try again.</p>
        {/await}
      {/if}
    {:catch error}
      <p>The map did not load ({error.message}). Reload the page to try again.</p>
    {/await}
  </div>
  <div class="places">
    {#each groups as g (g.parent?.code ?? '')}
      {#if g.parent}<h3><a href={regionLink(g.parent.code)}>{g.parent.name}</a> <span class="soft">{g.places.length}</span></h3>{/if}
      <PlaceList places={g.places} {table} bind:lit />
    {/each}
  </div>
</div>

<style>
  .bar { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: end; gap: 0.75rem 1.5rem; margin: 1.25rem 0 1rem; }
  fieldset { border: 0; padding: 0 0 0 1px; margin: 0; display: flex; flex-wrap: wrap; }
  label { padding: 0.35rem 0.85rem; border: 1px solid #8c8c8c; cursor: pointer; font-size: 0.9375rem; }
  label { margin-left: -1px; }
  label.on { background: var(--ink); color: var(--page); border-color: var(--ink); }
  label:has(:focus-visible) { outline: 3px solid var(--link); outline-offset: 2px; }
  .explorer { display: grid; grid-template-columns: minmax(15rem, 26rem) minmax(0, 1fr); gap: 0 1.5rem; align-items: start; }
  .map { grid-column: 2; grid-row: 1; position: sticky; top: 0; margin-right: -2rem; }
  .places { grid-column: 1; grid-row: 1; }
  .explorer.table { grid-template-columns: minmax(0, 1fr); }
  .table .map { grid-column: 1; position: static; margin: 0; --map-height: 60vh; }
  .table .places { grid-row: 2; margin-top: 1.5rem; }
  h3 { padding: 0.9rem 0.35rem 0.2rem; }
  h3:first-child { padding-top: 0; }
  h3 a { color: inherit; }
  h3 span { font-weight: 400; }
  .sheets button { background: none; border: 1px solid #8c8c8c; padding: 0.25rem 0.7rem; cursor: pointer; }
  .sheets button[aria-pressed='true'] { background: var(--ink); color: var(--page); }
  @media (forced-colors: active) { label.on, .sheets button[aria-pressed='true'] { forced-color-adjust: none; } }
  .data { display: flex; flex-wrap: wrap; align-items: baseline; gap: 0 1rem; }
  details[open] { flex-basis: 100%; }
  summary { cursor: pointer; padding: 0.35rem 0; }
  @media (max-width: 68.75em) {
    .explorer { grid-template-columns: minmax(0, 1fr); }
    .map { grid-column: 1; position: static; margin: 0 0 1rem; --map-height: 75vh; }
    .places { grid-row: 2; }
  }
  @media (max-width: 53.75em) {
    label { padding: 0.55rem 0.9rem; }
  }
  /* On paper the choices made are said, the others are not offered. */
  @media print {
    label:not(.on), .sheets { display: none; }
    label.on { padding: 0; border: 0; background: none; color: inherit; font-weight: 650; }
  }
</style>
