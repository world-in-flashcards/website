<script>
  import { LEVELS } from '../lib/catalogue.js';
  import { maps } from '../lib/release.js';
  import { regionLink } from '../lib/router.svelte.js';
  import Linked from './Linked.svelte';
  import LiveMap from './LiveMap.svelte';
  import PlaceList from './PlaceList.svelte';

  /**
   * Places on a map with their list beside it. `tiers` are the levels to choose between, each
   * `{ level, label, places, map }`, `map` naming an entry of the release's maps; a tier with `within` is drawn close.
   */
  let { catalogue, tiers, name } = $props();
  let picked = $state(0);
  let table = $state(false);
  let sheet = $state(0);
  let lit = $state('');
  const tier = $derived(tiers[Math.min(picked, tiers.length - 1)]);
  $effect(() => {
    tiers;
    picked = 0;
    lit = '';
  });
  $effect(() => {
    tier;
    sheet = 0;
  });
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
        <label class={{ on: picked === i }}><input class="hidden" type="radio" name="tier" value={i} bind:group={picked} />{t.label}</label>
      {/each}
    </fieldset>
  {:else}
    <h2>{tier.label}</h2>
  {/if}
  <fieldset>
    <legend class="hidden">Show as</legend>
    <label class={{ on: !table }}><input class="hidden" type="radio" name="view" value={false} bind:group={table} />List</label>
    <label class={{ on: table }}><input class="hidden" type="radio" name="view" value={true} bind:group={table} />Table</label>
  </fieldset>
</div>

{#await maps() then all}
  {const map = $derived(all[tier.map])}
  <div class={["explorer", { table }]}>
    {#if map}
      <div class="map">
        {#key map.files[sheet] + (tier.within ?? '')}
          <LiveMap {catalogue} path={map.files[sheet] ?? map.files[0]} reach={map.reach?.[sheet]} bind:lit only={tier.within ? tier.places.map((p) => p.code) : null} label="Map of {name}; the list has the same places as links" />
        {/key}
        {#if map.files.length > 1}
          <div class="sheets">
            {#each map.files as _, i (i)}<button type="button" aria-pressed={sheet === i} onclick={() => (sheet = i)}>Map {i + 1}</button>{/each}
          </div>
        {/if}
        <details class="small soft">
          <summary>Map data{#if map.sources.some((s) => JSON.stringify(s).includes('OpenStreetMap'))}<span>: contains data from <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> (ODbL)</span>{/if}</summary>
          <ul>{#each map.sources as s, i (i)}<li><Linked tokens={s} /></li>{/each}</ul>
        </details>
      </div>
    {/if}
    <div class="places">
      {#each groups as g (g.parent?.code ?? '')}
        {#if g.parent}<h3><a href={regionLink(g.parent.code)}>{g.parent.name}</a> <span class="soft">{g.places.length}</span></h3>{/if}
        <PlaceList places={g.places} {table} bind:lit />
      {/each}
    </div>
  </div>
{:catch error}
  <p>The map did not load ({error.message}).</p>
  <PlaceList places={tier.places} {table} bind:lit />
{/await}

<style>
  .bar { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: end; gap: 0.75rem 1.5rem; margin: 1.25rem 0 1rem; }
  fieldset { border: 0; padding: 0; margin: 0; display: flex; flex-wrap: wrap; }
  label { padding: 0.35rem 0.85rem; border: 1px solid #8c8c8c; cursor: pointer; font-size: 0.9375rem; }
  label + label { border-left: 0; }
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
  summary { cursor: pointer; padding: 0.35rem 0; }
  @media (max-width: 1100px) {
    .explorer { grid-template-columns: minmax(0, 1fr); }
    .map { grid-column: 1; position: static; margin: 0 0 1rem; --map-height: 75vh; }
    .places { grid-row: 2; }
  }
  @media (max-width: 860px) {
    label { padding: 0.55rem 0.9rem; }
  }
</style>
