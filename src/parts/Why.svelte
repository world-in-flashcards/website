<script>
  /** The reasoning behind one or more values, folded. `reasons` holds `[label, tokens]` pairs. */
  let { reasons, about } = $props();
  const id = $props.id();
  let shown = $state(false);
</script>

{#if reasons.length}
  <button type="button" aria-expanded={shown} aria-controls={id} aria-label="Why: {about}" onclick={() => (shown = !shown)}>Why</button>
  {#if shown}
    <div {id} class="small">
      {#each reasons as [label, tokens], i (i)}
        <p>
          {#if reasons.length > 1}<b>{label}.</b>{/if}
          {#each tokens as t, i (i)}{#if typeof t === 'string'}{t}{:else if t.q !== undefined}<q>{t.q}</q>{:else}<a href={t[1]} target="_blank" rel="noreferrer">{t[0]}</a>{/if}{/each}
        </p>
      {/each}
    </div>
  {/if}
{/if}

<style>
  button { background: none; border: 0; padding: 0.15rem 0; color: var(--link); text-decoration: underline; text-underline-offset: 0.15em; text-decoration-thickness: 1px; font-size: 0.8125rem; cursor: pointer; }
  div { flex-basis: 100%; order: 9; border-left: 3px solid var(--link); padding-left: 0.7rem; margin: 0.35rem 0 0.4rem; overflow-wrap: anywhere; }
  p + p { margin-top: 0.6rem; }
  q { background: var(--land); padding: 0 0.15em; }
  @media (max-width: 53.75em) {
    button { padding: 0.5rem 0.2rem; margin: -0.35rem 0; }
  }
  @media print {
    button { display: none; }
  }
</style>
