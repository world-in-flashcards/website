<script>
  import { drawing } from '../lib/release.js';
  import { go, regionLink } from '../lib/router.svelte.js';
  import { partRings, zones } from '../lib/zones.js';
  import NativeName from './NativeName.svelte';

  /**
   * One of the deck's question maps, each region an outline tagged with its code: point at one to see its name, click
   * to open it. The sea of a place answers for it too, or an island state would be a speck to hit. `only` draws the map closer, on those codes. The list beside it holds the same links for the keyboard.
   */
  let { path, catalogue, lit = $bindable(''), only = null, reach, label } = $props();
  let holder = $state();
  let ready = $state(0);
  let failed = $state('');
  let tip = $state(null);
  let touched = $state(false);
  let seaOf = null;
  let tiny = { width: 0, outlines: [] };
  const place = $derived(catalogue.region(lit));

  $effect(() => {
    const into = holder;
    let gone = false;
    seaOf = null;
    tiny.width = 0;
    failed = '';
    drawing(path).then((text) => {
      if (gone || !into) return;
      const svg = new DOMParser().parseFromString(text, 'image/svg+xml').documentElement;
      const box = svg.getAttribute('data-wifq') ?? svg.getAttribute('viewBox');
      svg.removeAttribute('width');
      svg.removeAttribute('height');
      svg.setAttribute('viewBox', box);
      partRings(svg);
      const close = only && new Set(only);
      const insets = close && insetsAlone(svg, close);
      // As the click card shows it (`prepare` in the deck writer): without the red its file tints an island state's
      // waters for the answer map, and with the rings that mark the smallest islands.
      const drawn = svg.cloneNode(true);
      for (const tint of svg.querySelectorAll('g[stroke="#c04a38"]')) tint.remove();
      svg.querySelector('.wifrings')?.removeAttribute('display');
      steady(svg);
      into.replaceChildren(document.adoptNode(svg));
      shape(into.firstElementChild);
      if (close) closer(into.firstElementChild, close, insets);
      ready += 1;
      drawn.setAttribute('viewBox', into.firstElementChild.getAttribute('viewBox'));
      const codes = only ?? [...new Set([...drawn.querySelectorAll('.rg[data-code]')].map((shape) => shape.dataset.code))];
      zones(drawn, codes.filter((code) => catalogue.region(code)), reach).then((found) => !gone && (seaOf = found), console.warn);
    }, (error) => (failed = error.message));
    return () => (gone = true);
  });

  function shape(svg) {
    const { width, height } = svg.viewBox.baseVal;
    svg.style.setProperty('--shape', width / height);
  }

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

  /** Where all of `codes` lie in insets, shows only those insets, side by side. */
  function insetsAlone(svg, codes) {
    const shapes = [...svg.querySelectorAll('.rg')].filter((shape) => codes.has(shape.dataset.code));
    const insets = new Set(shapes.map((shape) => shape.closest('.wifinset')));
    if (!shapes.length || insets.has(null)) return false;
    const boxes = [...insets].map((inset) => inset.querySelector('svg'));
    const placed = (part) => boxes.some((box) => box.getAttribute('x') === part.getAttribute('x') && box.getAttribute('y') === part.getAttribute('y'));
    for (const part of svg.querySelectorAll(':scope > :not(.wifrings), .wifrings > *')) if (!insets.has(part) && !placed(part)) part.setAttribute('display', 'none');
    const height = Math.max(...boxes.map((box) => Number(box.getAttribute('height'))));
    let x = 0;
    for (const box of boxes) {
      const width = (height * Number(box.getAttribute('width'))) / Number(box.getAttribute('height'));
      // The inset's ground, its drawing, its frame and its rings.
      const parts = svg.querySelectorAll(`[x="${box.getAttribute('x')}"][y="${box.getAttribute('y')}"]`);
      for (const part of parts) for (const [name, value] of Object.entries({ x, y: 0, width, height })) part.setAttribute(name, value);
      x += width;
    }
    svg.setAttribute('viewBox', `0 0 ${x} ${height}`);
    return true;
  }

  /** Draws the map on `codes` alone, unless it is `framed` already, every other region as grey as the land abroad. */
  function closer(svg, codes, framed) {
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
    if (x0 === Infinity || framed) return;
    const pad = Math.max(x1 - x0, y1 - y0) * 0.12;
    const w = Math.min(whole.width, Math.max(x1 - x0 + 2 * pad, whole.width / 14));
    const h = Math.min(whole.height, Math.max(y1 - y0 + 2 * pad, w * 0.6));
    const x = Math.min(Math.max((x0 + x1 - w) / 2, whole.x), whole.x + whole.width - w);
    const y = Math.min(Math.max((y0 + y1 - h) / 2, whole.y), whole.y + whole.height - h);
    const rings = [...svg.querySelectorAll('.wifrings [data-code]')].map((ring) => [ring, ring.getBoundingClientRect().width]);
    svg.setAttribute('viewBox', `${x} ${y} ${w} ${h}`);
    shape(svg);
    for (const [ring, width] of rings) hold(ring, width);
  }

  /** Draws a ring `width` pixels wide again, or as wide as the land in it now needs. */
  function hold(ring, width) {
    const r = ring.getBoundingClientRect();
    const [x, y] = [r.left + r.width / 2, r.top + r.height / 2];
    let least = width / 2;
    for (const land of ring.ownerSVGElement.querySelectorAll(`.rg[data-code="${CSS.escape(ring.dataset.code)}"]`)) {
      const at = land.getBoundingClientRect();
      if (at.left < r.left || at.top < r.top || at.right > r.right || at.bottom > r.bottom) continue;
      for (const cx of [at.left, at.right]) for (const cy of [at.top, at.bottom]) least = Math.max(least, Math.hypot(cx - x, cy - y) + 6);
    }
    const own = ring.getBBox();
    const [cx, cy] = [own.x + own.width / 2, own.y + own.height / 2];
    const scale = Math.min(1, (2 * least) / r.width);
    ring.setAttribute('transform', `translate(${cx} ${cy}) scale(${scale}) translate(${-cx} ${-cy})`);
  }

  $effect(() => {
    if (!ready || !holder) return;
    const on = lit ? holder.querySelectorAll(`[data-code="${CSS.escape(lit)}"]`) : [];
    for (const shape of on) shape.classList.add('lit');
    return () => on.forEach((shape) => shape.classList.remove('lit'));
  });

  const sizeOf = (r) => r.width * r.height;
  /** The outlines of the places without a ring that are narrower than 8 pixels all over. */
  function tinyOutlines(svg) {
    if (tiny.width === svg.clientWidth) return tiny.outlines;
    const ringed = new Set([...svg.querySelectorAll('.wifrings [data-code]')].map((ring) => ring.dataset.code));
    const places = new Map();
    for (const shape of svg.querySelectorAll('.rg:not(.other)')) {
      const { code } = shape.dataset;
      if (!ringed.has(code) && catalogue.region(code)) places.set(code, [...(places.get(code) ?? []), shape]);
    }
    const narrow = (shape) => { const r = shape.getBoundingClientRect(); return Math.min(r.width, r.height) < 8; };
    tiny = { width: svg.clientWidth, outlines: [...places.values()].filter((shapes) => shapes.every(narrow)).flat() };
    return tiny.outlines;
  }

  /**
   * The place at the pointer: the land there, else whose sea it is. A place too small to hit answers for the ring drawn
   * round it, or without a ring from 4 pixels away, but leaves its small neighbours what they have: a ring's edge gives
   * way to land that is little larger than the ring, and the 4 pixels to land under 20 pixels square.
   */
  function codeAt({ clientX: x, clientY: y }) {
    const svg = holder.firstElementChild;
    if (!svg) return '';
    const shapes = document.elementsFromPoint(x, y).filter((shape) => catalogue.region(shape.dataset.code) && svg.contains(shape));
    const land = shapes.find((shape) => shape.classList.contains('rg'))?.dataset.code ?? '';
    let size = 0;
    if (land) for (const shape of svg.querySelectorAll(`.rg[data-code="${CSS.escape(land)}"]`)) size += sizeOf(shape.getBoundingClientRect());
    const rings = shapes.filter((shape) => !shape.classList.contains('rg')).map((shape) => {
      const r = shape.getBoundingClientRect();
      return { code: shape.dataset.code, away: Math.hypot(x - r.left - r.width / 2, y - r.top - r.height / 2), middle: Math.min(8.5, r.width / 4, r.height / 4), size: sizeOf(r) };
    });
    const ring = rings.sort((a, b) => a.away - b.away)[0];

    let [code, nearest] = ['', Math.min(4, ring?.away ?? 4)];
    for (const shape of tinyOutlines(svg)) {
      if (shape.dataset.code === land) return land;
      const r = shape.getBoundingClientRect();
      const away = Math.hypot(Math.max(r.left - x, 0, x - r.right), Math.max(r.top - y, 0, y - r.bottom));
      if (away < nearest && (!land || size > 400)) [code, nearest] = [shape.dataset.code, away];
    }
    if (code) return code;
    if (ring) return ring.away > ring.middle && land && (size <= 3 * ring.size || rings.some((one) => one.code === land)) ? land : ring.code;
    if (land || !seaOf) return land;
    const at = new DOMPoint(x, y).matrixTransform(svg.getScreenCTM().inverse());
    return seaOf(at.x, at.y);
  }
  function moved(event) {
    if (event.pointerType === 'touch') return;
    lit = codeAt(event);
    const r = event.currentTarget.getBoundingClientRect();
    tip = lit ? { x: event.clientX - r.left, y: event.clientY - r.top, flip: event.clientX - r.left > r.width / 2 } : null;
  }
  function clicked(event) {
    const code = codeAt(event);
    // A finger cannot point first: a tap names the region, and the line under the map opens it.
    if (touched) {
      lit = code;
      tip = null;
    } else if (code) go(regionLink(code));
  }
</script>

<!-- The keyboard way to every region is the list beside the map. -->
<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
<div class="map" style:cursor={lit ? 'pointer' : null} role="img" aria-label={label} onpointerdown={(e) => (touched = e.pointerType === 'touch')} onpointermove={moved} onpointerleave={(e) => e.pointerType !== 'touch' && ((lit = ''), (tip = null))} onclick={clicked}>
  <div bind:this={holder}></div>
  {#if tip && place}<span class={['tip', { flip: tip.flip }]} style:left="{tip.x}px" style:top="{tip.y}px">{place.name} {#if place.native && place.native !== place.name}<NativeName name={place.native} lang={place.nativeLang} />{/if}</span>{/if}
</div>
{#if failed}<p>The map did not load ({failed}). Reload the page to try again; the list has the same places.</p>{:else if !ready}<p>Loading the map…</p>{/if}
<p class={['named', { touched }]}>{#if place}<a href={regionLink(place.code)}>Open {place.name}</a>{:else}Tap a region to see its name.{/if}</p>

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
  .tip { position: absolute; transform: translate(14px, 14px); background: #26231f; color: #fff; padding: 0.3rem 0.65rem; font-size: 0.875rem; pointer-events: none; width: max-content; max-width: calc(50% - 14px); overflow-wrap: anywhere; }
  .tip.flip { transform: translate(calc(-100% - 10px), 14px); }
  .named { display: none; }
  .named.touched { display: block; padding: 0.5rem 0; min-height: 2.5rem; }
  @media (hover: none) {
    .named { display: block; padding: 0.5rem 0; min-height: 2.5rem; }
  }
</style>
