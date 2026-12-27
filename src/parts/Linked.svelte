<script>
  /** Text with links, as the release writes it: a string, or `[text, address]`. */
  let { tokens } = $props();
</script>

{#each tokens as t, i (i)}{#if typeof t === 'string'}{t}{:else}<a href={t[1]} target="_blank" rel="noreferrer">{t[0]}</a>{/if}{/each}

<style>
  a { overflow-wrap: anywhere; }
</style>
