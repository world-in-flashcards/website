<script>
  import { file } from '../lib/release.js';

  /** A play button for each recording of a name; `what` tells one name's buttons from another's. */
  let { recordings = [], what } = $props();
  const labels = $derived(recordings.map((r, i) => {
    const alike = recordings.some((other) => other !== r && other.spelling === r.spelling);
    return `Play ${r.spelling}, ${what}${alike ? `, ${i + 1} of ${recordings.length}` : ''}`;
  }));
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
  <button type="button" onclick={() => play(r)} aria-label={labels[i]} title={labels[i]}>
    <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M4 2.5v11l9.5-5.5z" fill="currentColor" /></svg>
  </button>
{/each}
{#if failed}<span class="small">{failed}</span>{/if}

<style>
  button { background: var(--land); border: 1px solid var(--line); border-radius: 50%; width: 1.75rem; height: 1.75rem; padding: 0; display: inline-grid; place-items: center; vertical-align: middle; cursor: pointer; margin-left: 0.3rem; }
  button:hover { background: var(--here); color: var(--on-here); }
  @media (max-width: 53.75em) {
    button { width: 2.25rem; height: 2.25rem; }
  }
  @media print {
    button { display: none; }
  }
</style>
