<script>
  import { tick } from 'svelte';
  import { search } from '../lib/catalogue.js';
  import { currencyLink, go, regionLink, route, withQuery } from '../lib/router.svelte.js';

  let { catalogue, parts } = $props();
  let shown = $state(false);
  let menu;

  const total = $derived(catalogue.regions.length + catalogue.currencies.length);
  const place = $derived(parts[0] === 'region' ? catalogue.region(parts[1]) : undefined);
  const country = $derived(place && catalogue.region(place.country));
  const [continent, area] = $derived(
    parts[0] === 'in' ? [parts[1], parts[2] ?? ''] : (country?.continent.split('::') ?? []));
  // The way down from the country to the place shown, so a second-level unit keeps its parent in sight.
  const below = $derived(place && place !== country ? [catalogue.region(place.parent), place].filter(Boolean) : []);

  function typed(event) {
    const q = event.currentTarget.value;
    const query = route.path === '/' ? { ...route.query, q } : { q };
    go(withQuery('/', query), { replace: route.path === '/' });
  }
  function entered(event) {
    event.preventDefault();
    const q = route.query.q;
    if (!q) return;
    const [first] = search([...catalogue.regions, ...catalogue.currencies], q);
    if (first) go(first.type === 'currency' ? currencyLink(first) : regionLink(first.code));
    shown = false;
  }
  $effect(() => {
    route.path;
    shown = false;
    // The page shown is kept in sight in a menu longer than the window.
    tick().then(() => {
      const at = menu?.querySelector('[aria-current]')?.getBoundingClientRect();
      if (at && (at.top < 0 || at.bottom > menu.clientHeight)) menu.scrollTop += at.top - menu.clientHeight / 2;
    });
  });
</script>

{#snippet countries(list)}
  <ul>
    {#each list as c (c.code)}
      <li>
        <a href={regionLink(c.code)} class={{ on: place === c }} aria-current={place === c ? 'page' : undefined}>{c.countryName}</a>
        {#if country === c && below.length}
          <ul>
            {#each below as step, i (step.code)}
              <li class="step" style:padding-left="{i * 0.8}rem">
                <a href={regionLink(step.code)} class={{ on: step === place }} aria-current={step === place ? 'page' : undefined}>{step.name}</a>
              </li>
            {/each}
          </ul>
        {/if}
      </li>
    {/each}
  </ul>
{/snippet}

<header bind:this={menu}>
  <div class="top">
    <a class="home" href="/">World in Flashcards</a>
    <button type="button" aria-expanded={shown} onclick={() => (shown = !shown)}>Menu</button>
  </div>
  <form role="search" onsubmit={entered}>
    <input type="search" aria-label="Search places and currencies" autocomplete="off" spellcheck="false"
      placeholder="Search {total.toLocaleString('en')} entries" value={route.path === '/' ? (route.query.q ?? '') : ''} oninput={typed} />
  </form>
  <nav class={{ shown }} aria-label="Browse">
    <h3><a href="/">Countries and regions</a></h3>
    <ul>
      {#each catalogue.tree as c (c.slug)}
        <li>
          <a href="/in/{c.slug}" class={{ on: parts[0] === 'in' && continent === c.slug && !area }}>{c.name}</a>
          {#if continent === c.slug}
            {#if c.areas.length === 1 && !c.areas[0].slug}
              {@render countries(c.areas[0].countries)}
            {:else}
              <ul>
                {#each c.areas as a (a.slug)}
                  <li>
                    <a href="/in/{c.slug}/{a.slug}" class={{ on: parts[0] === 'in' && area === a.slug }}>{a.name}</a>
                    {#if area === a.slug}{@render countries(a.countries)}{/if}
                  </li>
                {/each}
              </ul>
            {/if}
          {/if}
        </li>
      {/each}
    </ul>
    <h3><a href="/currencies" class={{ on: parts[0] === 'currencies' }}>Currencies</a></h3>
    <h3><a href="/about" class={{ on: parts[0] === 'about' }}>Credits and licences</a></h3>
  </nav>
</header>

<style>
  header { background: var(--land); padding: 1.25rem; font-size: 0.9375rem; position: sticky; top: 0; height: 100vh; overflow-y: auto; }
  .home { display: block; font-weight: 650; font-size: 1.0625rem; margin-bottom: 0.9rem; }
  a { color: inherit; text-decoration: none; }
  a:hover { text-decoration: underline; }
  input { width: 100%; padding: 0.55rem 0.7rem; border: 1px solid #8c8c8c; border-radius: 2px; background: var(--field); }
  button { display: none; }
  h3 { margin: 1.1rem 0 0.35rem; }
  li > a, h3 > a { display: block; padding: 0.1rem 0.4rem; margin-left: -0.4rem; }
  li ul { padding-left: 0.85rem; }
  .on { background: var(--here); color: var(--on-here); font-weight: 650; }
  @media (max-width: 860px) {
    header { position: static; height: auto; padding: 0.75rem 1rem; }
    .top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.6rem; }
    .home { margin: 0; }
    button { display: block; border: 1px solid currentColor; background: none; border-radius: 2px; padding: 0.35rem 0.9rem; }
    input { font-size: 1rem; }
    nav { display: none; }
    nav.shown { display: block; }
    li > a, h3 > a { padding-block: 0.4rem; }
  }
</style>
