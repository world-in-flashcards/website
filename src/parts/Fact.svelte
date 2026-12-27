<script>
  import Why from './Why.svelte';

  /**
   * One line of an entry: what it is, its value, and the reasoning of every field it shows. `fields` are the data
   * tables' own column names, the first being the line's address (`#capitalEng`).
   */
  let { label, fields = [], names = {}, why = {}, children } = $props();
  const reasons = $derived(fields.filter((f) => why[f]?.length).map((f) => [names[f] ?? label, why[f]]));
</script>

<div id={fields[0]}>
  <dt>{label}</dt>
  <Why {reasons} about={label} />
  <dd>{@render children()}</dd>
</div>

<style>
  div { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: baseline; border-top: 1px solid var(--line); padding: 0.5rem 0 0.55rem; }
  dt { font-size: 0.8125rem; color: var(--soft); }
  dd { flex-basis: 100%; overflow-wrap: anywhere; }
</style>
