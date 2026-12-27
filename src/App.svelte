<script>
  import { build } from './lib/catalogue.js';
  import { open } from './lib/release.js';
  import { route, start } from './lib/router.svelte.js';
  import About from './pages/About.svelte';
  import Area from './pages/Area.svelte';
  import Browse from './pages/Browse.svelte';
  import Currencies from './pages/Currencies.svelte';
  import Currency from './pages/Currency.svelte';
  import Missing from './pages/Missing.svelte';
  import Region from './pages/Region.svelte';
  import SideMenu from './parts/SideMenu.svelte';

  start();
  const loading = open().then(build);

  const PAGES = { '': Browse, in: Area, region: Region, currencies: Currencies, currency: Currency, about: About };
  const parts = $derived(route.path.split('/').slice(1));
  const Page = $derived(PAGES[parts[0]] ?? Missing);
</script>

{#await loading}
  <p class="wait">Loading the index…</p>
{:then catalogue}
  <div class="frame">
    <SideMenu {catalogue} {parts} />
    <main><Page {catalogue} args={parts.slice(1)} /></main>
  </div>
{:catch error}
  <p class="wait">The index did not load: {error.message}. Reload the page to try again.</p>
{/await}

<style>
  .wait { padding: 2rem; }
  .frame { display: grid; grid-template-columns: 15rem minmax(0, 1fr); min-height: 100vh; }
  main { padding: 1.75rem 2rem 4rem; min-width: 0; }
  @media (max-width: 860px) {
    .frame { display: block; }
    main { padding: 1.25rem 1rem 3rem; }
  }
</style>
