<script>
  import { credited } from '../lib/licence.js';
  import { distinct, entity } from '../lib/release.js';
  import Fact from '../parts/Fact.svelte';
  import Linked from '../parts/Linked.svelte';
  import NativeName from '../parts/NativeName.svelte';
  import PlaceList from '../parts/PlaceList.svelte';
  import Sound from '../parts/Sound.svelte';
  import Missing from './Missing.svelte';

  let { catalogue, args } = $props();
  const currency = $derived(catalogue.currency(args[0]));
</script>

<svelte:head><title>{currency?.name ?? 'No such page'} | World in Flashcards</title></svelte:head>

{#if !currency}
  <Missing />
{:else}
  <p><a href="/currencies">Currencies</a></p>
  <h1>{currency.name}</h1>
  {#if currency.native && currency.native !== currency.name}<p class="native"><NativeName name={currency.native} lang={currency.nativeLang} /></p>{/if}
  {#await entity(currency.key)}
    <p>Loading…</p>
  {:then e}
    {const f = $derived(e.note.fields)}
    {const why = $derived(e.why)}
    {const recordings = $derived(distinct(Object.values(e.audio).flat()))}
    <div class="entry">
      <dl>
        <Fact label="Name" fields={['currencyEng', 'currencyOri', 'currencyIPA']} names={{ currencyEng: 'English name', currencyOri: 'Native name', currencyIPA: 'Pronunciation' }} {why}>
          {f.currencyEng}<Sound recordings={e.audio.currencyEngAudio} what="in English" />
          {#if f.currencyIPA}<div class="ipa soft">{f.currencyIPA}</div>{/if}
          {#if f.currencyOrigin}<div class="small soft">{f.currencyOrigin}</div>{/if}
        </Fact>
        {#if f.symbol}<Fact label="Sign" fields={['symbol']} {why}><span class="sign">{@html f.symbol}</span>{#each e.signCredit as credit, i (i)}<div class="small soft"><Linked tokens={credit} /></div>{/each}</Fact>{/if}
        {#if f.language}<Fact label="Language of the native name" fields={['language']} {why}>{f.language}</Fact>{/if}
        <Fact label={f.codeStatus ? 'Code' : 'ISO 4217 code'} fields={['code', 'codeStatus']} {why}>{f.code || 'None'}{#if f.isoNumeric}, {f.isoNumeric}{/if}{#if f.minorUnits}<div class="small soft">Decimal places: {f.minorUnits}</div>{/if}{#if f.codeStatus}<div class="small soft">{f.codeStatus}</div>{/if}</Fact>
        {#each [1, 2, 3] as n (n)}
          {#if f[`subunit${n}`]}
            <Fact label={n === 1 ? 'Subunit' : 'Further subunit'} fields={[`subunit${n}`, `subunit${n}Ratio`, `subunit${n}Symbol`, `subunit${n}Ori`, `subunit${n}IPA`]}
              names={{ [`subunit${n}Ratio`]: 'Ratio', [`subunit${n}Symbol`]: 'Sign', [`subunit${n}Ori`]: 'Native name', [`subunit${n}IPA`]: 'Pronunciation' }} {why}>
              {f[`subunit${n}`]}{#if f[`subunit${n}Symbol`]}{' '}({f[`subunit${n}Symbol`]}){/if}, 1/{f[`subunit${n}Ratio`]}
              {#if f[`subunit${n}Ori`]}<div><NativeName name={f[`subunit${n}Ori`]} lang={e.lang[`subunit${n}Ori`]} /><Sound recordings={e.audio[`subunit${n}Audio`]} what="subunit, native name" /></div>{/if}
              {#if f[`subunit${n}IPA`]}<div class="ipa soft">{f[`subunit${n}IPA`]}</div>{/if}
            </Fact>
          {/if}
        {/each}
        {#if f.issuer}<Fact label="Issued by" fields={['issuer']} {why}>{f.issuer}</Fact>{/if}
        {#if f.union}<Fact label="Union" fields={['union']} {why}>{f.union}</Fact>{/if}
        {#if f.adopted}<Fact label="Since" fields={['adopted']} {why}>{f.adopted}</Fact>{/if}
        {#if f.note}<Fact label="Note" fields={['note']} {why}>{f.note}</Fact>{/if}
      </dl>
      <div>
        <h2>Used in {e.places.length} {e.places.length === 1 ? 'place' : 'places'}</h2>
        <PlaceList places={e.places.map(catalogue.region).sort((a, b) => a.name.localeCompare(b.name, 'en'))} where />
      </div>
    </div>
    <section class="small">
      <h2>Sources</h2>
      <ul>
        {#each e.sources as s, i (i)}<li><Linked tokens={s} /></li>{/each}
        {#each recordings as r, i (i)}<li>Recording of <a href={r.credit.url} target="_blank" rel="noreferrer">{r.spelling}</a>: <Linked tokens={credited(r.credit.text)} /></li>{/each}
      </ul>
    </section>
  {:catch error}
    <p>This page did not load: {error.message}. Reload to try again.</p>
  {/await}
{/if}

<style>
  .native { font-size: 1.75rem; line-height: 1.3; font-weight: 350; margin-top: 0.2rem; overflow-wrap: anywhere; }
  .entry { display: grid; grid-template-columns: minmax(15rem, 26rem) minmax(0, 1fr); gap: 2rem; margin-top: 1.5rem; }
  .sign { font-size: 2.5rem; line-height: 1.1; }
  h2 { margin-bottom: 0.6rem; }
  section { margin-top: 2.5rem; }
  section h2 { font-size: 1.25rem; }
  li { margin: 0.25rem 0; overflow-wrap: anywhere; }
  @media (max-width: 68.75em) {
    .entry { grid-template-columns: minmax(0, 1fr); }
  }
</style>
