<script>
  import { file } from '../lib/release.js';

  let { recordings = [] } = $props();
  let failed = $state('');
  let playing;
  function play(recording) {
    playing?.pause();
    playing = new Audio(file(recording.file));
    failed = '';
    playing.play().catch(() => (failed = 'The recording did not play.'));
  }
</script>

{#each recordings as r, i (i)}
  <button type="button" onclick={() => play(r)} aria-label="Play {r.spelling}" title="Play {r.spelling}">
    <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M4 2.5v11l9.5-5.5z" fill="currentColor" /></svg>
  </button>
{/each}
{#if failed}<span class="small">{failed}</span>{/if}

<style>
  button { background: var(--land); border: 1px solid var(--line); border-radius: 50%; width: 1.75rem; height: 1.75rem; padding: 0; display: inline-grid; place-items: center; vertical-align: middle; cursor: pointer; margin-left: 0.3rem; }
  button:hover { background: var(--here); color: var(--on-here); }
  @media (max-width: 860px) {
    button { width: 2.25rem; height: 2.25rem; }
  }
</style>
