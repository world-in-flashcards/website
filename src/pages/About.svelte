<script>
  import Linked from '../parts/Linked.svelte';

  let { catalogue } = $props();
  const link = (text, url) => [text, url];
  const SOURCES = [
    [link('OpenStreetMap', 'https://www.openstreetmap.org/copyright'), ', through the Overture Maps Foundation: borders, lakes, coasts and some capital points. © OpenStreetMap contributors, ODbL 1.0.'],
    [link('GADM 4.1', 'https://gadm.org/'), ': borders.'],
    [link('Natural Earth', 'https://www.naturalearthdata.com/'), ': borders, coasts and lakes. Public domain.'],
    ['World Bank Official Boundaries: border lines. CC BY 4.0.'],
    ['OCHA Common Operational Datasets (COD-AB): borders. CC BY-IGO.'],
    [link('geoBoundaries', 'https://www.geoboundaries.org/'), ': borders, each country under the licence its page names.'],
    [link('Flanders Marine Institute, Maritime Boundaries v12', 'https://doi.org/10.14284/632'), ': sea zones. CC BY 4.0.'],
    [link('GeoNames', 'https://www.geonames.org/'), ': most capital points. CC BY 4.0.'],
    [link('Wikipedia', 'https://www.wikipedia.org/'), ' and ', link('Wiktionary', 'https://www.wiktionary.org/'), ': names, capitals, pronunciations and quotations. CC BY-SA 4.0.'],
    [link('Wikimedia Commons', 'https://commons.wikimedia.org/'), ': most flags, emblems and recordings, each under its own licence.'],
  ];
</script>

<svelte:head><title>Credits and licences | World in Flashcards</title></svelte:head>

<h1>Credits and licences</h1>
<div>
  <p>Every picture and recording is credited on the page that shows it, with its author, its licence and what we changed. Every map names the data it was drawn from.</p>
  <h2>What you may do with it</h2>
  <p>The tables behind this site are in the <a href="https://github.com/world-in-flashcards/data">data repository</a>: the database under the Open Database License 1.0, its contents under CC BY-SA 4.0. Pictures, recordings and maps keep their own terms, and some of them are for non-commercial use only.</p>
  <h2>Where it comes from</h2>
  <ul>{#each SOURCES as s, i (i)}<li><Linked tokens={s} /></li>{/each}</ul>
  <h2>Flags Of The World</h2>
  <p>{catalogue.terms.fotw.replace('in this deck', 'on this site').replace("each note's source field names the image and its author", 'the page that shows one names the image and its author')}</p>
  <p class="small soft">Data version {catalogue.release.slice(0, 12)}</p>
</div>

<style>
  div { max-width: 44rem; }
  p { margin-top: 0.8rem; overflow-wrap: anywhere; }
  h2 { margin-top: 2rem; }
  li { margin: 0.4rem 0; }
</style>
