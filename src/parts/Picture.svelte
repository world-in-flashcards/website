<script>
  import { file } from '../lib/release.js';
  import { licenceLink } from '../lib/licence.js';
  import { linked } from '../lib/script.js';
  import Linked from './Linked.svelte';
  import Why from './Why.svelte';

  let { picture, all, place, why } = $props();
  const kind = $derived(picture.slot.startsWith('flag') ? 'Flag' : 'Emblem');
  const n = $derived(picture.slot.at(-1));
  const credit = $derived(picture.credit);
  const alt = $derived.by(() => {
    const kin = all.filter((other) => other.slot.slice(0, -1) === picture.slot.slice(0, -1));
    const alike = kin.filter((other) => other.caption === picture.caption).length > 1;
    return `${kind} of ${place}${picture.caption && `: ${picture.caption}`}${alike ? `, ${kin.indexOf(picture) + 1} of ${kin.length}` : ''}`;
  });
  const reasons = $derived([[`Caption`, why[`desc${kind}${n}`]], [`Meaning`, why[`${kind.toLowerCase()}Meaning${n}`]]].filter(([, t]) => t?.length));
  const caption = $derived(picture.caption && picture.caption[0].toUpperCase() + picture.caption.slice(1));
  const author = $derived((credit.author || 'an unnamed author') + (credit.site ? `, ${credit.site}` : ''));
  // Some credits are a phrase of their own: "drawn by ...", "uploaded by ...", "none stated".
  const by = $derived(/^(by|(re)?drawn by|made by|uploaded by|after|own|own work|none (stated|known)|no machine-readable)\b/i.test(author) ? ', ' : ' by ');
  const terms = $derived.by(() => {
    const own = licenceLink(credit.licence);
    if (own) return own;
    if (credit.site) return 'https://www.crwflags.com/fotw/flags/disclaim.html';
  });
</script>

<figure id={picture.slot}>
  <span class="plate"><img src={file(picture.file)} width={picture.width} height={picture.height} loading="lazy" {alt} /></span>
  <figcaption>
    <span class="head"><b>{caption || kind}</b><Why {reasons} about="{kind} {n}" /></span>
    {#if picture.meaning}<p>{picture.meaning}</p>{/if}
    <p class="small soft">
      <a href={credit.url} target="_blank" rel="noreferrer">Picture</a>{by}<Linked tokens={linked(author)} />{#if !author.endsWith('.')}.{/if}
      {#if terms}<a href={terms} target="_blank" rel="noreferrer">{credit.licence}</a>{:else}{credit.licence}{/if}.
      {#if credit.changes}Changed here: {credit.changes.replace('keyline added', 'a thin grey edge added')}.{/if}
    </p>
  </figcaption>
</figure>

<style>
  img { display: block; width: auto; height: auto; max-width: 100%; max-height: 9rem; }
  .head { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: baseline; gap: 0 0.75rem; }
  figcaption { font-size: 0.875rem; line-height: 1.45; margin-top: 0.6rem; }
  p { overflow-wrap: anywhere; }
  .small { margin-top: 0.3rem; }
  /* A black emblem would vanish on the dark page. */
  @media screen and (prefers-color-scheme: dark) {
    .plate { display: inline-block; background: var(--plate); padding: 0.5rem; }
  }
</style>
