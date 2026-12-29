<script>
  import { withQuery } from '../lib/router.svelte.js';
  import Explorer from '../parts/Explorer.svelte';
  import PlaceList from '../parts/PlaceList.svelte';
  import Missing from './Missing.svelte';

  let { catalogue, args } = $props();
  const continent = $derived(catalogue.tree.find((c) => c.slug === args[0]));
  const single = $derived(continent?.areas.length === 1 && !continent.areas[0].slug ? continent.areas[0] : undefined);
  const area = $derived(args[1] ? continent?.areas.find((a) => a.slug === args[1]) : single);
  const path = $derived(args.filter(Boolean).join('::'));
  const everything = $derived(catalogue.regions.filter((r) => r.continent === path || r.continent.startsWith(`${path}::`)).length);
  const name = $derived(args[1] ? area?.name : continent?.name);
  const tiers = $derived(area ? [{ level: 0, places: area.countries, map: `${path}:0`, label: `${area.countries.length} countries and territories` }] : []);
</script>

<svelte:head><title>{name ?? 'No such page'} | World in Flashcards</title></svelte:head>

{#if !name}
  <Missing />
{:else}
  {#if args[1]}<p><a href="/in/{continent.slug}">{continent.name}</a></p>{/if}
  <h1>{name}</h1>
  <p class="all"><a href={withQuery('/', { in: path })}>Search and filter all {everything.toLocaleString('en')} places in {name}</a></p>
  {#if area}
    <Explorer {catalogue} {tiers} {name} />
  {:else}
    {#each continent.areas as a (a.slug)}
      <section>
        <h2><a href="/in/{continent.slug}/{a.slug}">{a.name}</a></h2>
        <PlaceList places={a.countries} />
      </section>
    {/each}
  {/if}
{/if}

<style>
  .all { margin-top: 0.75rem; }
  section { margin-top: 2rem; }
  h2 { margin-bottom: 0.5rem; }
</style>
