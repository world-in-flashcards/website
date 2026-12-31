<script>
  import { flushSync } from 'svelte';
  import { thumb } from '../lib/release.js';
  import { linkTo, remember } from '../lib/router.svelte.js';
  import NativeName from './NativeName.svelte';

  /** Places as a compact list or a table, or waters as a list. `lit` is the code pointed at, shared with a map beside it. */
  let { places, table = false, lit = $bindable(''), where = false } = $props();

  const STEP = 120;
  // As many rows as the page showed when it was left, or Back could not scroll down to where it was.
  let room = $derived((places, Math.max(STEP, history.state?.rows ?? 0)));
  const shown = $derived(places.slice(0, room));
  // A list where nothing has a flag or an emblem keeps no room for one.
  const bare = $derived(!places.some((p) => p.thumb));
  function more(node) {
    const watch = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      room += STEP;
      remember({ rows: Math.max(room, history.state?.rows ?? 0) });
      // Asked again, for in a wide window the new rows may leave the end as near as it was.
      watch.unobserve(node);
      watch.observe(node);
    }, { rootMargin: '900px' });
    watch.observe(node);
    return () => watch.disconnect();
  }
  // Paper cannot be scrolled: all the rows, unless they would fill a book.
  const print = () => places.length <= 1000 && flushSync(() => (room = places.length));
  const point = (code) => ({ onpointerenter: () => (lit = code), onpointerleave: () => (lit = '') });
</script>

<svelte:window onbeforeprint={print} />

{#snippet picture(p)}
  <span class={['picture', p.thumb]}>{#if p.thumb}<img src={thumb(p.key)} alt="" loading="lazy" />{/if}</span>
{/snippet}

{#if table}
  <div class="scroll">
    <table>
      <thead><tr><th><span class="hidden">Flag or emblem</span></th><th>Name</th><th>Native name</th><th>Capital</th><th>Native name of capital</th><th>Type</th>{#if where}<th>Country</th>{/if}</tr></thead>
      <tbody>
        {#each shown as p (p.key)}
          <tr class={{ lit: lit === p.code }} {...point(p.code)}>
            <td>{@render picture(p)}</td>
            <td><a href={linkTo(p)}>{p.name}</a></td>
            <td>{#if p.native}<NativeName name={p.native} lang={p.nativeLang} />{/if}</td>
            <td>{p.capital}</td>
            <td>{#if p.capitalNative}<NativeName name={p.capitalNative} lang={p.capitalLang} />{/if}</td>
            <td>{p.category}</td>
            {#if where}<td>{p.where}</td>{/if}
          </tr>
        {/each}
      </tbody>
    </table>
  </div>
{:else}
  <ul class={{ bare }}>
    {#each shown as p (p.key)}
      <li class={{ lit: lit === p.code }} {...point(p.code)}>
        <a href={linkTo(p)}>
          {#if !bare}{@render picture(p)}{/if}
          <span class="text">
            <b>{p.name}</b>
            <span class="under">{#if p.native}<NativeName name={p.native} lang={p.nativeLang} />{/if}{#if where && p.where}<span class="where">{p.where}</span>{/if}</span>
          </span>
        </a>
      </li>
    {/each}
  </ul>
{/if}
{#if room < places.length}<div {@attach more} class="small soft">Loading more…</div>{/if}

<style>
  ul { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(12rem, 100%), 1fr)); gap: 0 0.75rem; font-size: 0.875rem; line-height: 1.3; }
  li a { display: grid; grid-template-columns: 2.25rem minmax(0, 1fr); gap: 0.6rem; align-items: center; padding: 0.3rem 0.35rem; color: inherit; text-decoration: none; min-height: 2.75rem; }
  .bare li a { grid-template-columns: minmax(0, 1fr); }
  .picture { display: grid; grid-template: 100% / 100%; place-items: center; width: 2.25rem; height: 1.6rem; }
  .picture.emblem { height: 2.25rem; }
  .picture img { max-width: 100%; max-height: 100%; }
  /* Most emblems are see-through: a black one would vanish on the dark page, a red one on the row pointed at. */
  .emblem img { background: var(--plate); padding: 1px; }
  b { font-weight: 600; display: block; overflow-wrap: anywhere; }
  .under { color: var(--soft); display: flex; flex-wrap: wrap; column-gap: 0.6rem; overflow-wrap: anywhere; }
  /* A name that begins from the right still stands under the English one. */
  .under :global(bdi) { text-align: left; }
  .where { font-style: italic; }
  li.lit, li a:focus-visible { background: var(--here); color: var(--on-here); }
  li.lit .under, li a:focus-visible .under { color: inherit; }
  .scroll { overflow-x: auto; }
  table { border-collapse: collapse; width: 100%; font-size: 0.875rem; line-height: 1.35; }
  th { text-align: left; font-weight: 600; color: var(--soft); border-bottom: 2px solid var(--ink); }
  th, td { padding: 0.35rem 0.9rem 0.35rem 0; vertical-align: middle; }
  td { border-bottom: 1px solid var(--line); min-width: 6rem; }
  td:first-child, th:first-child { min-width: 2.25rem; padding-left: 0.2rem; }
  td a { color: inherit; font-weight: 600; }
  tr.lit td { background: var(--land); }
  @media print {
    td:nth-child(n) { min-width: 0; }
  }
</style>
