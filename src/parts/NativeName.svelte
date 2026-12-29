<script>
  /** A native name, each part of it in its own language's tag; an empty tag says that the language is not known. */
  let { name, lang = [] } = $props();
</script>

<bdi>{#each name.split(' / ') as part, i (i)}{i ? ' / ' : ''}<span lang={lang[i] ?? ''}>{part}</span>{/each}</bdi>
