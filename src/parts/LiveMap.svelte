<script module>
  const texts = new Map();
  function load(url) {
    if (!texts.has(url)) texts.set(url, fetch(url).then((r) => (r.ok ? r.text() : Promise.reject(new Error(`map answered ${r.status}`)))));
    return texts.get(url);
  }
</script>

<script>
  import { file } from '../lib/release.js';
  import { go, regionLink } from '../lib/router.svelte.js';
  import { zones } from '../lib/zones.js';

  /**
   * One of the deck's question maps, each region an outline tagged with its code: point at one to see its name, click
   * to open it. The sea of a place answers for it too, or an island state would be a speck to hit. `only` draws the map closer, on those codes. The list beside it holds the same links for the keyboard.
   */
  let { path, catalogue, lit = $bindable(''), only = null, reach = null, label } = $props();
  let holder = $state();
  let ready = $state(0);
  let failed = $state('');
  let tip = $state(null);
  let seaOf = null;
  const place = $derived(catalogue.region(lit));

  $effect(() => {
    const into = holder;
    let gone = false;
    seaOf = null;
    failed = '';
    load(file(path)).then((text) => {
      if (gone || !into) return;
      const svg = new DOMParser().parseFromString(text, 'image/svg+xml').documentElement;
      const box = svg.getAttribute('data-wifq') ?? svg.getAttribute('viewBox');
      svg.removeAttribute('width');
      svg.removeAttribute('height');
      svg.setAttribute('viewBox', box);
      // As the click card shows it (`prepare` in the deck writer): without the red its file tints an island state's
      // waters for the answer map, and with the rings that mark the smallest islands.
      const drawn = svg.cloneNode(true);
      for (const tint of svg.querySelectorAll('g[stroke="#c04a38"]')) tint.remove();
      svg.querySelector('.wifrings')?.removeAttribute('display');
      steady(svg);
      into.replaceChildren(document.adoptNode(svg));
      if (only) closer(into.firstElementChild, new Set(only));
      const { width, height } = into.firstElementChild.viewBox.baseVal;
      into.firstElementChild.style.setProperty('--shape', width / height);
      ready += 1;
      drawn.setAttribute('viewBox', into.firstElementChild.getAttribute('viewBox'));
      const codes = only ?? [...new Set([...drawn.querySelectorAll('.rg[data-code]')].map((shape) => shape.dataset.code))];
      zones(drawn, codes.filter((code) => catalogue.region(code)), reach).then((found) => !gone && (seaOf = found), console.warn);
    }, (error) => (failed = error.message));
    return () => (gone = true);
  });

  /** The deck's own border widths and dashes, held in screen pixels however close the map is drawn. */
  function steady(svg) {
    for (const g of svg.querySelectorAll('g[stroke-width]:not(.wifrings)')) {
      const scale = 0.72 * Number(/scale\(([\d.]+)/.exec(g.closest('[transform]')?.getAttribute('transform'))?.[1] ?? 1);
      for (const name of ['stroke-width', 'stroke-dasharray']) {
        const value = g.getAttribute(name);
        if (value) g.setAttribute(name, value.trim().split(/[\s,]+/).map((n) => Number((n * scale).toFixed(2))).join(' '));
      }
      for (const path of g.querySelectorAll('path')) path.setAttribute('vector-effect', 'non-scaling-stroke');
    }
  }

  /** Draws the map on `codes` alone, every other region as grey as the land abroad. */
  function closer(svg, codes) {
    const back = svg.getScreenCTM().inverse();
    const whole = svg.viewBox.baseVal;
    let [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity];
    for (const shape of svg.querySelectorAll('[data-code]')) {
      if (!codes.has(shape.dataset.code)) {
        shape.classList.add('other');
        continue;
      }
      const r = shape.getBoundingClientRect();
      const a = new DOMPoint(r.left, r.top).matrixTransform(back);
      const b = new DOMPoint(r.right, r.bottom).matrixTransform(back);
      if (b.x < whole.x || a.x > whole.x + whole.width || b.y < whole.y || a.y > whole.y + whole.height) continue;
      [x0, y0, x1, y1] = [Math.min(x0, a.x), Math.min(y0, a.y), Math.max(x1, b.x), Math.max(y1, b.y)];
    }
    if (x0 === Infinity) return;
    const pad = Math.max(x1 - x0, y1 - y0) * 0.12;
    const w = Math.min(whole.width, Math.max(x1 - x0 + 2 * pad, whole.width / 14));
    const h = Math.min(whole.height, Math.max(y1 - y0 + 2 * pad, w * 0.6));
    const x = Math.min(Math.max((x0 + x1 - w) / 2, whole.x), whole.x + whole.width - w);
    const y = Math.min(Math.max((y0 + y1 - h) / 2, whole.y), whole.y + whole.height - h);
    svg.setAttribute('viewBox', `${x} ${y} ${w} ${h}`);
  }

  $effect(() => {
    if (!ready || !holder) return;
    const on = lit ? holder.querySelectorAll(`[data-code="${CSS.escape(lit)}"]`) : [];
    for (const shape of on) shape.classList.add('lit');
    return () => on.forEach((shape) => shape.classList.remove('lit'));
  });

  /** The region under the pointer, else the one whose sea it is, else the one whose ring it is in. */
  function codeAt(event) {
    const shape = event.target.closest?.('[data-code]');
    let code = shape?.classList.contains('rg') ? shape.dataset.code : '';
    const svg = holder.firstElementChild;
    if (!code && seaOf && svg) {
      const at = new DOMPoint(event.clientX, event.clientY).matrixTransform(svg.getScreenCTM().inverse());
      code = seaOf(at.x, at.y);
    }
    code ||= shape?.dataset.code;
    return code && catalogue.region(code) ? code : '';
  }
  function moved(event) {
    if (event.pointerType === 'touch') return;
    lit = codeAt(event);
    const r = event.currentTarget.getBoundingClientRect();
    tip = lit ? { x: event.clientX - r.left, y: event.clientY - r.top, flip: event.clientX - r.left > r.width * 0.6 } : null;
  }
  function clicked(event) {
    const code = codeAt(event);
    // A finger cannot point first: a tap names the region, and the line under the map opens it.
    if (event.pointerType === 'touch') {
      lit = code;
      tip = null;
    } else if (code) go(regionLink(code));
  }
</script>

<!-- The keyboard way to every region is the list beside the map. -->
<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
<div class="map" style:cursor={lit ? 'pointer' : null} role="img" aria-label={label} onpointermove={moved} onpointerleave={(e) => e.pointerType !== 'touch' && ((lit = ''), (tip = null))} onclick={clicked}>
  <div bind:this={holder}></div>
  {#if tip && place}<span class={['tip', { flip: tip.flip }]} style:left="{tip.x}px" style:top="{tip.y}px">{place.name} <bdi>{place.native === place.name ? '' : place.native}</bdi></span>{/if}
</div>
{#if failed}<p>The map did not load ({failed}). The list has the same places.</p>{/if}
<p class="named">{#if place}<a href={regionLink(place.code)}>Open {place.name}</a>{:else}Tap a region to see its name.{/if}</p>

<style>
  .map { position: relative; }
  /* Exactly the shape of its box, or the drawing outside the box would show beside it. */
  .map :global(svg) { display: block; aspect-ratio: var(--shape); width: min(100%, calc(var(--map-height, 88vh) * var(--shape))); height: auto; background: var(--plate); outline: 1px solid var(--line); touch-action: manipulation; }
  .map :global(.rg.other) { fill: #dcdcdc; }
  .map :global(.mk.other) { display: none; }
  .map :global(path:not([data-code])), .map :global(use) { pointer-events: none; }
  .map :global([data-code]) { cursor: pointer; pointer-events: all; }
  .map :global(.lit) { fill: var(--region) !important; fill-opacity: 1 !important; stroke: var(--region-edge) !important; stroke-width: 1.1px !important; vector-effect: non-scaling-stroke; }
  .map :global(.rh.lit), .map :global(.mk.lit) { fill: none !important; stroke: var(--region) !important; stroke-width: 2px !important; }
  .tip { position: absolute; transform: translate(14px, 14px); background: #26231f; color: #fff; padding: 0.3rem 0.65rem; font-size: 0.875rem; pointer-events: none; white-space: nowrap; }
  .tip.flip { transform: translate(calc(-100% - 10px), 14px); }
  .named { display: none; }
  @media (hover: none) {
    .named { display: block; padding: 0.5rem 0; min-height: 2.5rem; }
  }
</style>
