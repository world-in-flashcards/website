<script>
  import { thumb } from '../lib/release.js';
  import { regionLink } from '../lib/router.svelte.js';
  import { languageTag } from '../lib/script.js';

  /** Places as a compact list or a table. `lit` is the code pointed at, shared with a map beside it. */
  let { places, table = false, lit = $bindable(''), where = false } = $props();

  const STEP = 120;
  let room = $state(STEP);
  const shown = $derived(places.slice(0, room));
  $effect(() => {
    places;
    room = STEP;
  });
  // A list where nothing has a flag keeps no room for one.
  const flagless = $derived(!places.some((p) => p.flags));
  function more(node) {
    const watch = new IntersectionObserver(([entry]) => entry.isIntersecting && (room += STEP), { rootMargin: '900px' });
    watch.observe(node);
    return () => watch.disconnect();
  }
  const point = (code) => ({ onpointerenter: () => (lit = code), onpointerleave: () => (lit = '') });
</script>

{#snippet flag(p)}
  <span class="flag">{#if p.flags}<img src={thumb(p.key)} alt="" loading="lazy" />{/if}</span>
{/snippet}

{#if table}
  <div class="scroll">
    <table>
      <thead><tr><th><span class="hidden">Flag</span></th><th>Name</th><th>Native name</th><th>Capital</th><th>Native name of capital</th><th>Type</th>{#if where}<th>Country</th>{/if}</tr></thead>
      <tbody>
        {#each shown as p (p.key)}
          <tr class={{ lit: lit === p.code }} {...point(p.code)}>
            <td>{@render flag(p)}</td>
            <td><a href={regionLink(p.code)}>{p.name}</a></td>
            <td lang={languageTag(p.country)}><bdi>{p.native}</bdi></td>
            <td>{p.capital}</td>
            <td lang={languageTag(p.country)}><bdi>{p.capitalNative}</bdi></td>
            <td>{p.category}</td>
            {#if where}<td>{p.level ? p.countryName : ''}</td>{/if}
          </tr>
        {/each}
      </tbody>
    </table>
  </div>
{:else}
  <ul class={{ flagless }}>
    {#each shown as p (p.key)}
      <li class={{ lit: lit === p.code }} {...point(p.code)}>
        <a href={regionLink(p.code)}>
          {#if !flagless}{@render flag(p)}{/if}
          <span class="text">
            <b>{p.name}</b>
            <span class="under"><bdi lang={languageTag(p.country)}>{p.native}</bdi>{#if where && p.level}<span class="where">{p.countryName}</span>{/if}</span>
          </span>
        </a>
      </li>
    {/each}
  </ul>
{/if}
{#if room < places.length}<div {@attach more} class="small soft">Loading more…</div>{/if}

<style>
  ul { display: grid; grid-template-columns: repeat(auto-fill, minmax(12rem, 1fr)); gap: 0 0.75rem; font-size: 0.875rem; line-height: 1.3; }
  li a { display: grid; grid-template-columns: 2.25rem minmax(0, 1fr); gap: 0.6rem; align-items: center; padding: 0.3rem 0.35rem; color: inherit; text-decoration: none; min-height: 2.75rem; }
  .flagless li a { grid-template-columns: minmax(0, 1fr); }
  .flag { display: grid; place-items: center; width: 2.25rem; height: 1.6rem; }
  .flag img { max-width: 100%; max-height: 100%; }
  b { font-weight: 600; display: block; overflow-wrap: anywhere; }
  .under { color: var(--soft); display: flex; flex-wrap: wrap; column-gap: 0.6rem; overflow-wrap: anywhere; }
  .where { font-style: italic; }
  li.lit, li a:focus-visible { background: var(--here); color: var(--on-here); }
  li.lit .under { color: inherit; }
  .scroll { overflow-x: auto; }
  table { border-collapse: collapse; width: 100%; font-size: 0.875rem; line-height: 1.35; }
  th { text-align: left; font-weight: 600; color: var(--soft); border-bottom: 2px solid var(--ink); }
  th, td { padding: 0.35rem 0.9rem 0.35rem 0; vertical-align: middle; }
  td { border-bottom: 1px solid var(--line); min-width: 6rem; }
  td:first-child, th:first-child { min-width: 2.25rem; padding-left: 0.2rem; }
  td a { color: inherit; font-weight: 600; }
  tr.lit td { background: var(--land); }
</style>
