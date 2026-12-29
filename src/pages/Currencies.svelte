<script>
  import { currencyLink, regionLink } from '../lib/router.svelte.js';
  import NativeName from '../parts/NativeName.svelte';

  let { catalogue } = $props();
  const FEW = 4;
</script>

<svelte:head><title>Currencies | World in Flashcards</title></svelte:head>

<h1>Currencies</h1>
<p class="lead">{catalogue.currencies.length} currencies in use today, and the places that use them.</p>
<div class="scroll">
  <table>
    <thead><tr><th>Sign</th><th>Name</th><th>Code</th><th>Native name</th><th>Subunits</th><th>Used in</th></tr></thead>
    <tbody>
      {#each catalogue.currencies as c (c.key)}
        <tr>
          <!-- The sign is the deck's own markup: text, or a drawing for the four signs fonts lack. -->
          <td class="sign">{@html c.symbol}</td>
          <td><a href={currencyLink(c)}>{c.name}</a></td>
          <td>{c.code}</td>
          <td>{#if c.native}<NativeName name={c.native} lang={c.nativeLang} />{/if}</td>
          <td>{c.subunits.join(', ')}</td>
          <td>
            {#each c.places.slice(0, FEW) as code, i (code)}{i ? ', ' : ''}<a class="plain" href={regionLink(code)}>{catalogue.region(code).name}</a>{/each}
            {#if c.places.length > FEW}<a href={currencyLink(c)}>and {c.places.length - FEW} more</a>{/if}
          </td>
        </tr>
      {/each}
    </tbody>
  </table>
</div>

<style>
  .lead { margin: 0.75rem 0 1.5rem; }
  .scroll { overflow-x: auto; }
  table { border-collapse: collapse; width: 100%; font-size: 0.9375rem; line-height: 1.35; }
  th { text-align: left; font-weight: 600; color: var(--soft); border-bottom: 2px solid var(--ink); }
  th, td { padding: 0.45rem 1.1rem 0.45rem 0; vertical-align: baseline; }
  td { border-bottom: 1px solid var(--line); min-width: 4rem; }
  td:nth-child(2), td:nth-child(4), td:nth-child(6) { min-width: 10rem; }
  .sign { font-size: 1.25rem; }
  .plain { color: inherit; }
  @media print {
    td:nth-child(n) { min-width: 0; }
  }
</style>
