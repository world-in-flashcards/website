<script>
  import { file } from '../lib/release.js';
  import Linked from './Linked.svelte';

  /** The map as the card shows it: its layers stacked, the capital marked, the credit its data asks for beneath. */
  let { map, name } = $props();
</script>

<figure>
  <div class="layers" style:aspect-ratio="{map.width} / {map.height}">
    {#each map.layers as layer, i (layer)}<img src={file(layer)} alt={i ? '' : `Map showing where ${name} is`} />{/each}
    {#each map.dots as d, i (i)}<i title={d.city} style:left="{d.x * 100}%" style:top="{d.y * 100}%"></i>{/each}
  </div>
  {#if map.credit.length}<figcaption class="small soft"><Linked tokens={map.credit} /></figcaption>{/if}
</figure>

<style>
  .layers { display: grid; position: relative; background: var(--plate); max-width: 100%; max-height: 80vh; }
  img { grid-area: 1 / 1; width: 100%; height: 100%; }
  figcaption { margin-top: 0.35rem; }
  i { position: absolute; width: 16px; height: 16px; margin: -8px 0 0 -8px; border-radius: 50%;
    background: radial-gradient(circle closest-side, #0b3fa8 2.2px, #fff 2.6px 4px, #0b3fa8 4.4px 6.3px, #fff 6.7px); }
  @media (max-width: 860px) {
    i { scale: 0.7; }
  }
</style>
