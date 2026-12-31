<script>
  import { FEATURES } from '../lib/catalogue.js';
  import { credited } from '../lib/licence.js';
  import { distinct } from '../lib/release.js';
  import { currencyLink, waterLink, withQuery } from '../lib/router.svelte.js';
  import { linked } from '../lib/script.js';
  import CardMap from './CardMap.svelte';
  import Fact from './Fact.svelte';
  import Linked from './Linked.svelte';
  import NativeName from './NativeName.svelte';
  import Picture from './Picture.svelte';
  import Sound from './Sound.svelte';

  /** Everything the deck holds about one region. */
  let { entity, catalogue } = $props();
  const place = $derived(catalogue.region(entity.code));
  const f = $derived(entity.note.fields);
  const why = $derived(entity.why);
  const area = $derived(Number(f.area).toLocaleString('en', { maximumSignificantDigits: 15 }));
  const FEW = 8;
  const waters = $derived(catalogue.waters.filter((w) => w.countries.includes(entity.code)));
  // The currency's name is played, and its recording credited, on the currency's own page.
  const recordings = $derived(distinct(Object.entries(entity.audio).flatMap(([field, files]) => (field === 'currencyAudio' ? [] : files))));
  const lines = (text) => text.split('<br>');
  // A caption opens with its level, which this page already says; what follows it is worth reading.
  const capitalRemark = $derived((f.descCapital ?? '').replace(/^<span class="lvl">.*?<\/span>(; )?/, ''));
  const above = $derived(entity.level === 0 && f.admin && !f.status.includes(f.admin) ? f.admin : '');

  function without(role) {
    const reason = entity.noImage[role];
    if (!reason) return 'None in the deck';
    const start = typeof reason[0] === 'string' ? reason[0] : '';
    if (start.startsWith(`no ${role} of its own`)) return 'None of its own';
    return start.startsWith('provisionally empty') ? 'None found yet' : 'None shown';
  }
</script>

<div class="entry">
  <div class="media">
    <CardMap map={entity.map} name={f.placeEng} />
    {#if entity.pictures.length}
      <div class="pictures">
        {#each entity.pictures as picture (picture.slot)}<Picture {picture} all={entity.pictures} place={f.placeEng} {why} />{/each}
      </div>
    {/if}
  </div>

  <dl>
    <Fact label="English name" fields={['placeEng']} {why}>{f.placeEng}<Sound recordings={entity.audio.placeEngAudio} what="in English" /></Fact>
    <Fact label="Native name" fields={['placeOri', 'placeIPA']} names={{ placeIPA: 'Pronunciation' }} {why}>
      {#if f.placeOri}<NativeName name={f.placeOri} lang={entity.lang.placeOri} />{:else}None{/if}<Sound recordings={entity.audio.placeAudio} what="native name" />
      {#if f.placeIPA}<div class="ipa soft">{f.placeIPA}</div>{/if}
    </Fact>
    <Fact label="Capital" fields={['capitalEng', 'capitalOri', 'capitalIPA', 'capitalCoord']} {why}
      names={{ capitalOri: 'Native name', capitalIPA: 'Pronunciation', capitalCoord: 'Location' }}>
      {#if f.capitalEng}
        {f.capitalEng}<Sound recordings={entity.audio.capitalEngAudio} what="the capital, in English" />
        {#if f.capitalOri}<div><NativeName name={f.capitalOri} lang={entity.lang.capitalOri} /><Sound recordings={entity.audio.capitalAudio} what="the capital, native name" /></div>{/if}
        {#if f.capitalIPA}<div class="ipa soft">{f.capitalIPA}</div>{/if}
        {#if capitalRemark}<div class="small">{capitalRemark[0].toUpperCase() + capitalRemark.slice(1)}</div>{/if}
        {#if f.capitalCoord}<div class="small soft">{f.capitalCoord}</div>{/if}
      {:else}{why.capitalEng?.length ? 'None' : 'None in the deck'}{/if}
    </Fact>
    <Fact label="Status" fields={['status', 'category']} names={{ category: 'Type' }} {why}>{f.status}{#if above}<div>{above}</div>{/if}{#if !f.status.toLowerCase().includes(f.category.toLowerCase())}<div class="small soft">Type: {f.category}</div>{/if}</Fact>
    {#if f.language}<Fact label="Language of the native name" fields={['language']} {why}>{f.language}</Fact>{/if}
    {#if f.otherLanguages}<Fact label="Other languages" fields={['otherLanguages']} {why}>{f.otherLanguages}</Fact>{/if}
    <Fact label="Area as the map draws it">{area} km²</Fact>
    {#if waters.length}
      <Fact label="Waters">
        {#each waters.slice(0, FEW) as w, i (w.key)}{i ? ', ' : ''}<a href={waterLink(w.key)}>{w.name}</a>{/each}
        {#if waters.length > FEW}<a href={withQuery('/waters', { country: entity.code })}>and {waters.length - FEW} more</a>{/if}
      </Fact>
    {/if}
    {#if entity.currencies.length}
      <Fact label="Currency" fields={['currency']} {why}>
        {#each entity.currencies as c, i (i)}<div><a href={currencyLink(catalogue.currency(c.key))}>{c.text}</a></div>{/each}
        {#if f.currencyOrigin}{#each lines(f.currencyOrigin) as line, i (i)}<div class="small soft">{line}</div>{/each}{/if}
      </Fact>
    {/if}
    {#if f.callingCode}<Fact label="Calling code" fields={['callingCode']} {why}>{f.callingCode}{#if f.callingCodeShared}<div class="small soft">Shared with {f.callingCodeShared}</div>{/if}</Fact>{/if}
    {#if f.ccTld}<Fact label="Internet domain" fields={['ccTld']} {why}>{f.ccTld}</Fact>{/if}
    <Fact label="Codes">
      {#if f.iso3166_1Alpha2}ISO 3166-1: {f.iso3166_1Alpha2}, {f.iso3166_1Alpha3}, {f.iso3166_1Numeric}<br />{/if}
      {#if f.iso3166_2}ISO 3166-2: {f.iso3166_2}<br />{/if}
      <span class="small soft">In this project: {entity.code}{#if entity.formerCodes.length}{' '}(earlier {entity.formerCodes.join(', ')}){/if}</span>
    </Fact>
    {#if place.features.length}
      <Fact label="Also">
        {#each place.features as t (t)}<div><a href={withQuery('/', { feature: t })}>{FEATURES[t] ?? t}</a></div>{/each}
      </Fact>
    {/if}
    {#if f.note}<Fact label="Note" fields={['note']} {why}>{f.note}</Fact>{/if}
    {#if f.mem}<Fact label="Memory aid" fields={['mem']} {why}>{f.mem}</Fact>{/if}
    {#each ['flag', 'emblem'] as role (role)}
      {#if !f[role + '1']}
        <Fact label={role === 'flag' ? 'Flag' : 'Emblem'} fields={[role]} why={entity.noImage}>{without(role)}</Fact>
      {/if}
    {/each}
  </dl>
</div>

<section class="small">
  <h2>Sources</h2>
  <div class="sources">
    <div><h3>Map</h3><ul>{#each entity.map.sources as s, i (i)}<li><Linked tokens={s} /></li>{/each}</ul></div>
    <div><h3>Values</h3><ul>{#each entity.sources as s, i (i)}<li><Linked tokens={s} /></li>{/each}</ul></div>
    {#if recordings.length}
      <div><h3>Recordings</h3><ul>{#each recordings as r, i (i)}<li><a href={r.credit.url} target="_blank" rel="noreferrer">{r.spelling}</a>: <Linked tokens={credited(r.credit.text)} /></li>{/each}</ul></div>
    {/if}
  </div>
  <p class="soft">Each picture is credited beside it. Quotations from Wikipedia and Wiktionary are by their contributors, under <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">CC BY-SA 4.0</a>. <a href="/about">All credits and licences</a></p>
</section>

<style>
  .entry { display: grid; grid-template-columns: minmax(15rem, 24rem) minmax(0, 1fr); gap: 1.5rem 2rem; align-items: start; }
  dl { grid-column: 1; grid-row: 1; border-bottom: 1px solid var(--line); }
  .media { grid-column: 2; min-width: 0; }
  .pictures { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(14rem, 100%), 1fr)); gap: 1.75rem 1.5rem; margin-top: 1.5rem; align-items: start; }
  section { margin-top: 3rem; }
  section h2 { font-size: 1.25rem; margin-bottom: 0.6rem; }
  .sources { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(18rem, 100%), 1fr)); gap: 1rem 2rem; }
  .sources li { margin: 0.25rem 0; overflow-wrap: anywhere; }
  .sources div { min-width: 0; }
  section p { margin-top: 1rem; }
  @media (max-width: 68.75em) {
    .entry { grid-template-columns: minmax(0, 1fr); }
    .media { grid-column: 1; }
    dl { grid-row: 2; }
  }
</style>
