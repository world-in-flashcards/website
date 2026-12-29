<script>
  import { entity } from '../lib/release.js';
  import { go, regionLink, withQuery } from '../lib/router.svelte.js';
  import { thumb } from '../lib/release.js';
  import Explorer from '../parts/Explorer.svelte';
  import NativeName from '../parts/NativeName.svelte';
  import RegionEntry from '../parts/RegionEntry.svelte';
  import Missing from './Missing.svelte';

  let { catalogue, args } = $props();
  const place = $derived(catalogue.region(args[0]));
  const renamed = $derived(place ? [] : catalogue.renamed(args[0]));
  // A code that changed still opens its page, or the search for it where it covered several places of today.
  $effect(() => {
    if (renamed.length) go(renamed.length > 1 ? withQuery('/', { q: args[0] }) : regionLink(renamed[0].code) + location.hash, { replace: true });
  });
  const country = $derived(place && catalogue.region(place.country));
  const parent = $derived(place && catalogue.region(place.parent));
  const [continent, area] = $derived(country?.continent.split('::') ?? []);

  const tiers = $derived.by(() => {
    if (!place) return [];
    if (place.level === 0) {
      const count = (level, one, many) => {
        const places = catalogue.subdivisions(place.code, level);
        return { level, places, map: `${place.code}:${level}`, label: `${places.length} ${places.length === 1 ? one : many}` };
      };
      return [
        count(1, 'subdivision', 'subdivisions'),
        count(2, 'second-level subdivision', 'second-level subdivisions'),
        count(3, 'other area', 'other areas'),
      ].filter((t) => t.places.length);
    }
    const places = catalogue.children(place.code);
    return places.length ? [{ level: 2, places, map: `${place.country}:2`, within: place.code, label: `${places.length} subdivisions of ${place.name}` }] : [];
  });
</script>

<svelte:head><title>{place?.name ?? 'No such page'} | World in Flashcards</title></svelte:head>

{#if place}
  <header>
    <div>
      <p class="path">
        {#if continent}<a href="/in/{continent}">{catalogue.label(continent)}</a>{/if}
        {#if area}<span>/</span><a href="/in/{continent}/{area}">{catalogue.label(area)}</a>{/if}
        {#if place !== country}<span>/</span><a href={regionLink(country.code)}>{country.countryName}</a>{/if}
        {#if parent}<span>/</span><a href={regionLink(parent.code)}>{parent.name}</a>{/if}
      </p>
      <h1>{place.name}</h1>
      {#if place.native && place.native !== place.name}<p class="native"><NativeName name={place.native} lang={place.nativeLang} /></p>{/if}
    </div>
    {#if place.level === 0 && tiers.length}
      <a class="about" href="#entry">
        {#if place.thumb}<img class={place.thumb} src={thumb(place.key)} alt="" />{/if}
        <span>{#if place.capital}Capital: {place.capital}<br />{/if}{{ flag: 'Flag, facts', emblem: 'Emblem, facts' }[place.thumb] ?? 'Facts'} and sources</span>
      </a>
    {/if}
  </header>

  {#if place.level === 0 && tiers.length}<Explorer {catalogue} {tiers} name={place.name} />{/if}
  <div id="entry">
    {#if place.level === 0 && tiers.length}<h2>About {place.countryName}</h2>{/if}
    {#await entity(place.key)}
      <p>Loading…</p>
    {:then loaded}
      {#key loaded.key}<RegionEntry entity={loaded} {catalogue} />{/key}
    {:catch error}
      <p>This page did not load: {error.message}. Reload to try again.</p>
    {/await}
  </div>
  {#if place.level !== 0 && tiers.length}<Explorer {catalogue} {tiers} name={place.name} />{/if}
{:else if !renamed.length}
  <Missing />
{/if}

<style>
  header { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: end; gap: 1rem 2rem; }
  .path { display: flex; flex-wrap: wrap; gap: 0 0.4rem; font-size: 0.9375rem; margin-bottom: 0.4rem; }
  .native { font-size: 1.75rem; line-height: 1.3; font-weight: 350; margin-top: 0.2rem; overflow-wrap: anywhere; }
  .about { display: flex; gap: 0.8rem; align-items: center; font-size: 0.9375rem; line-height: 1.35; }
  .about img { height: 2.6rem; width: auto; }
  .about .emblem { background: var(--plate); padding: 2px; }
  #entry { margin-top: 1.5rem; }
  #entry > h2 { margin: 3rem 0 1rem; }
</style>
