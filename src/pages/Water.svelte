<script>
  import { entity } from '../lib/release.js';
  import { waterLink } from '../lib/router.svelte.js';
  import CardMap from '../parts/CardMap.svelte';
  import Fact from '../parts/Fact.svelte';
  import Linked from '../parts/Linked.svelte';
  import NativeName from '../parts/NativeName.svelte';
  import PlaceList from '../parts/PlaceList.svelte';
  import Missing from './Missing.svelte';

  let { catalogue, args } = $props();
  const water = $derived(catalogue.water(args[0]));
  // The waters it lies in, the ocean first; and those that lie in it.
  const around = $derived(water ? water.partOf.map(catalogue.water).reverse() : []);
  const within = $derived(water ? catalogue.waters.filter((w) => w.partOf.includes(water.key)).sort((a, b) => a.name.localeCompare(b.name, 'en')) : []);
  // The card groups the thousands with a thin space, this site with a comma.
  const commas = (text) => text.replaceAll('\u202f', ',');
  const capital = (text) => text[0].toUpperCase() + text.slice(1);
</script>

<svelte:head><title>{water?.name ?? 'No such page'} | World in Flashcards</title></svelte:head>

{#if !water}
  <Missing />
{:else}
  <p class="path"><a href="/waters">Waters</a>{#each around as w (w.key)}<span>/</span><a href={waterLink(w.key)}>{w.name}</a>{/each}</p>
  <h1>{water.name}</h1>
  {#if water.native && water.native !== water.name}<p class="native"><NativeName name={water.native} lang={water.nativeLang} /></p>{/if}
  {#await entity(water.key)}
    <p>Loading…</p>
  {:then e}
    {const f = $derived(e.note.fields)}
    {const why = $derived(e.why)}
    <div class="entry">
      <div class="media"><CardMap map={e.map} name={water.name} /></div>
      <dl>
        <Fact label="English name" fields={['placeEng']} {why}>{water.name}</Fact>
        <Fact label="Native name" fields={['placeOri', 'placeIPA']} names={{ placeIPA: 'Pronunciation' }} {why}>
          {#if water.native}<NativeName name={water.native} lang={water.nativeLang} />{:else}{why.placeOri?.length ? 'None' : 'None in the deck'}{/if}
          {#if f.placeIPA}<div class="ipa soft">{f.placeIPA}</div>{/if}
        </Fact>
        {#if f.language}<Fact label="Language of the native name" fields={['language']} {why}>{f.language}</Fact>{/if}
        <Fact label="Type" fields={['category']} {why}>{capital(f.category)}</Fact>
        {#if around.length}
          <Fact label="Part of" fields={['partOf', 'ocean']} names={{ ocean: 'Ocean' }} {why}>
            {#each around.toReversed() as w, i (w.key)}{i ? ', ' : ''}<a href={waterLink(w.key)}>{w.name}</a>{/each}
          </Fact>
        {/if}
        {#if f.flowsInto}<Fact label="Flows into" fields={['flowsInto']} {why}>{#if e.flowsInto}<a href={waterLink(e.flowsInto)}>{f.flowsInto}</a>{:else}{f.flowsInto}{/if}</Fact>{/if}
        <!-- A lake's area is cited, a sea's measured on the outline drawn. -->
        <Fact label={f.area && !why.area ? 'Area as the map draws it' : 'Area'} fields={['area', 'geomSource']} names={{ geomSource: 'Outline on the map' }} {why}>{f.area ? `${commas(f.area)} km²` : 'Not given'}</Fact>
        {#if f.length}<Fact label="Length" fields={['length']} {why}>{commas(f.length)} km</Fact>{/if}
        {#if f.depth}<Fact label="Greatest depth" fields={['depth']} {why}>{commas(f.depth)} m</Fact>{/if}
        {#if f.elevation}<Fact label="Surface" fields={['elevation']} {why}>{commas(capital(f.elevation.replace('Surface ', '')))}</Fact>{/if}
        {#if f.note}<Fact label="Note" fields={['note']} {why}>{f.note}</Fact>{/if}
        <Fact label="Codes">
          {#if e.code !== e.key}Wikidata: <a href="https://www.wikidata.org/wiki/{e.code}" target="_blank" rel="noreferrer">{e.code}</a><br />{/if}
          <span class="small soft">In this project: {e.key}</span>
        </Fact>
      </dl>
    </div>
    {#if e.countries.length}
      <section>
        <h2>{e.countries.length} {e.countries.length === 1 ? 'place' : 'places'} on its shore</h2>
        {#if e.countries.length > 1}<p class="small soft">The largest share of the shore first.</p>{/if}
        <PlaceList places={e.countries.map(catalogue.region)} />
      </section>
    {/if}
    {#if within.length}
      <section>
        <h2>{within.length} {within.length === 1 ? 'water' : 'waters'} in it</h2>
        <PlaceList places={within} where />
      </section>
    {/if}
    <section class="small sources">
      <h2>Sources</h2>
      <h3>Map</h3>
      <ul>{#each e.map.sources as s, i (i)}<li><Linked tokens={s} /></li>{/each}</ul>
      <h3>Values</h3>
      <ul>{#each e.sources as s, i (i)}<li><Linked tokens={s} /></li>{/each}</ul>
      <p class="soft">Quotations from Wikipedia are by its contributors, under <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">CC BY-SA 4.0</a>. <a href="/about">All credits and licences</a></p>
    </section>
  {:catch error}
    <p>This page did not load: {error.message}. Reload to try again.</p>
  {/await}
{/if}

<style>
  .path { display: flex; flex-wrap: wrap; gap: 0 0.4rem; font-size: 0.9375rem; margin-bottom: 0.4rem; }
  .native { font-size: 1.75rem; line-height: 1.3; font-weight: 350; margin-top: 0.2rem; overflow-wrap: anywhere; }
  .entry { display: grid; grid-template-columns: minmax(15rem, 24rem) minmax(0, 1fr); gap: 1.5rem 2rem; align-items: start; margin-top: 1.5rem; }
  dl { grid-column: 1; grid-row: 1; border-bottom: 1px solid var(--line); }
  .media { grid-column: 2; min-width: 0; }
  section { margin-top: 2.5rem; }
  h2 { margin-bottom: 0.6rem; }
  section p { margin-bottom: 0.4rem; }
  .sources h2 { font-size: 1.25rem; }
  h3 { margin-top: 0.8rem; }
  li { margin: 0.25rem 0; overflow-wrap: anywhere; }
  .sources p { margin-top: 1rem; }
  @media (max-width: 68.75em) {
    .entry { grid-template-columns: minmax(0, 1fr); }
    .media { grid-column: 1; }
    dl { grid-row: 2; }
  }
</style>
