<script>
  import { sources } from '../lib/release.js';
  import Linked from '../parts/Linked.svelte';

  let { catalogue } = $props();
  const link = (text, url) => [text, url];
  // As the release names a site: a DOI and a repository in full, another by its domain.
  const NAMED = ['crwflags.com', 'wikimedia.org', 'archive.org', 'clgf.org.uk', 'sentinel-cogs.s3.us-west-2.amazonaws.com', 'github.com/AlmePond/Geography_Stuff_I_Wanna_Know', 'github.com/world-in-flashcards/data'];
  const OGL_ONS = link('Open Government Licence v.3.0', 'https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/');
  const OGL = link('Open Government Licence v3.0', 'https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/');
  const BY = link('CC BY 4.0', 'https://creativecommons.org/licenses/by/4.0/');
  const BY_SA = link('CC BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0/');
  const CC0 = link('CC0', 'https://creativecommons.org/publicdomain/zero/1.0/');
  const MAPS = [
    [link('OpenStreetMap', 'https://www.openstreetmap.org/copyright'), ', through the ', link('Overture Maps Foundation', 'https://overturemaps.org/'), ': borders, lakes, coasts and some capital points. © OpenStreetMap contributors, ', link('ODbL 1.0', 'https://opendatacommons.org/licenses/odbl/1-0/'), '. Overture also holds Esri Community Maps, ', CC0, ', and geoBoundaries, ', BY, '.'],
    [link('Flanders Marine Institute, Maritime Boundaries (EEZ) v12', 'https://doi.org/10.14284/632'), ', from ', link('Marine Regions', 'https://www.marineregions.org/'), ': sea zones. ', BY, '.'],
    [link('GADM 4.1', 'https://gadm.org/'), ": borders. Austria's data is the Government of Austria's, ", link('CC BY-SA 2.0', 'https://creativecommons.org/licenses/by-sa/2.0/'), '.'],
    [link('World Bank Official Boundaries', 'https://datacatalog.worldbank.org/search/dataset/0038272/world-bank-official-boundaries'), ': border lines. ', BY, '.'],
    [link('Natural Earth', 'https://www.naturalearthdata.com/'), ': borders, coasts and lakes. Public domain.'],
    [link('OCHA Common Operational Datasets (COD-AB)', 'https://data.humdata.org/dataset/cod-ab-global'), ', through HDX: borders. ', link('CC BY 3.0 IGO', 'https://creativecommons.org/licenses/by/3.0/igo/'), '.'],
    ['Marine Regions: ', link('Global Oceans and Seas v1', 'https://doi.org/10.14284/542'), ' and the gazetteer, ', BY, '; ', link('IHO Sea Areas v3', 'https://doi.org/10.14284/323'), ', ', link('CC BY-NC-SA 4.0', 'https://creativecommons.org/licenses/by-nc-sa/4.0/'), ': outlines of seas.'],
    [link('SeaVoX Salt and Fresh Water Body Gazetteer v19', 'https://doi.org/10.14284/590'), ', British Oceanographic Data Centre, through Marine Regions: outlines of seas. ', BY, '.'],
    [link('geoBoundaries (gbOpen)', 'https://www.geoboundaries.org/'), ', ', link('Runfola et al. (2020)', 'https://doi.org/10.1371/journal.pone.0231866'), ': borders, each country under the licence its page names.'],
    [link('Office for National Statistics', 'https://www.ons.gov.uk/methodology/geography/licences'), ", through geoBoundaries: borders of the United Kingdom's councils and counties. Source: Office for National Statistics licensed under the ", OGL_ONS, '. Contains OS data © Crown copyright and database right 2019.'],
    [link('HydroLAKES 1.0', 'https://www.hydrosheds.org/products/hydrolakes'), ', ', link('Messager et al. (2016)', 'https://doi.org/10.1038/ncomms13603'), ': outlines of lakes. ', BY, '.'],
  ];
  const FACTS = [
    [link('Wikipedia', 'https://www.wikipedia.org/'), ' in many languages: names, capitals, types, languages, pronunciations and quotations. ', link('Wiktionary', 'https://www.wiktionary.org/'), ': pronunciations. ', link('Wikisource', 'https://wikisource.org/'), ': texts of laws. By their contributors, ', BY_SA, '.'],
    [link('Wikidata', 'https://www.wikidata.org/'), ': names, facts and codes. ', CC0, '.'],
    [link('GeoNames', 'https://www.geonames.org/'), ': most capital points. ', BY, '.'],
    ['LINZ, through Overture: three capital points in New Zealand. Contains data sourced from the ', link('LINZ Data Service', 'https://data.linz.govt.nz/'), ' licensed for reuse under ', BY, '.'],
    [link('PCGN Toponymic Factfiles', 'https://www.gov.uk/government/publications/toponymic-factfiles'), ': pronunciations, capitals and capital points. ', link('legislation.gov.uk', 'https://www.legislation.gov.uk/'), ": languages and types of the United Kingdom's areas. Contains public sector information licensed under the ", OGL, '.'],
    [link('Instituto Nacional de Estadística e Informática', 'https://www.gob.pe/inei'), ', Peru: its directory of municipalities, for provincial capitals. Fuente: Instituto Nacional de Estadística e Informática.'],
    [link('Dictionary.com', 'https://www.dictionary.com/'), ': English pronunciations.'],
    [link('Statoids', 'https://www.statoids.com/'), ', by Gwillim Law: capitals and types of areas.'],
    [link('The Flag Institute', 'https://flaginstitute.org/'), "'s UK Flag Registry: notes on county flags."],
    [link('Constitute', 'https://www.constituteproject.org/'), ', by Zachary Elkins, Tom Ginsburg and James Melton: constitutions, for languages and names. ', link('CC BY-NC 3.0', 'https://creativecommons.org/licenses/by-nc/3.0/'), '.'],
    [link('Copernicus Sentinel-2', 'https://registry.opendata.aws/sentinel-2-l2a-cogs/'), ': satellite pictures, looked at to place some capitals. Contains modified Copernicus Sentinel data 2026.'],
    [link('Agencia Estatal Boletín Oficial del Estado', 'https://www.boe.es/'), ': Spanish laws, for names and languages. Basado en datos de la Agencia Estatal Boletín Oficial del Estado.'],
    ['Commonwealth Local Government Forum, ', link('SNG-WOFI', 'https://www.sng-wofi.org/'), ' by the OECD and UCLG, and ', link('Britannica', 'https://www.britannica.com/'), ': how countries are divided.'],
    ['George Broderick, ', link('Sir John Rhŷs and the Manx Gaelic notebooks, part III', 'https://chaucerianmyth.neocities.org/IPA%20Manx%20Dict..pdf'), ': Manx pronunciations.'],
    [link('Kartverket', 'https://www.kartverket.no/'), ', the Norwegian Mapping Authority: Sámi and Kven names. ©Kartverket, ', BY, '.'],
    ['Statistics offices, for languages: ', link('North Macedonia', 'https://makstat.stat.gov.mk/'), ', ', link('Statistics South Africa', 'https://www.statssa.gov.za/'), ', ', link('Statistics Mauritius', 'https://statsmauritius.govmu.org/'), ', ', link('Moldova', 'https://statistica.gov.md/'), " and others, Bolivia's through UNFPA. Each is the original source of its figures; what we draw from them is our own reading."],
    ['Laws and official gazettes of many countries, some through ', link('FAOLEX', 'https://www.fao.org/faolex/'), ', the ', link('WHO', 'https://extranet.who.int/cpcd/'), ', the ', link('Dutch Treaty Database', 'https://treatydatabase.overheid.nl/'), ', ', link('Open Gazettes South Africa', 'https://opengazettes.org.za/'), " and Jacques Leclerc's ", link("L'aménagement linguistique dans le monde", 'https://axl.cefan.ulaval.ca/'), ': names, types and languages.'],
    [link('UN M49', 'https://unstats.un.org/unsd/methodology/m49/overview/'), ', by the UN Statistics Division: the regions of the world.'],
    [link('ISO 3166', 'https://www.iso.org/iso-3166-country-codes.html'), ', ', link('ISO 4217', 'https://www.six-group.com/en/products-services/financial-information/market-reference-data/data-standards.html'), ' (lists one and three, kept by SIX), ', link("the ITU's country codes", 'https://www.itu.int/dms_pub/itu-t/opb/sp/T-SP-E.164D-2016-PDF-E.pdf'), ' and ', link("IANA's root zone", 'https://www.iana.org/domains/root/db'), ': the codes.'],
    ["The Internet Archive's ", link('Wayback Machine', 'https://web.archive.org/'), ': pages no longer online.'],
    ['Government websites and newspapers of many countries: names, capitals and types, each linked where it is used.'],
  ];
  const PICTURES = [
    [link('Wikimedia Commons', 'https://commons.wikimedia.org/'), " and Wikipedia's own file pages: most flags and emblems and nearly all recordings, many of them made with ", link('Lingua Libre', 'https://lingualibre.org/'), ', each under its own licence.'],
    [link('FOTW Flags Of The World', 'https://www.fotw.info/'), ': some flags and emblems, under the terms below.'],
    ["Government websites: some flags and emblems, each under the terms its page names. Those of Guam's villages are designed by Gerard V. Aflague."],
    ['Redrawn pictures: drawn by World in Flashcards Map Renderer. ', CC0, '.'],
    [link('Voice of America Pronunciation Guide', 'https://pronounce.voanews.com/'), ': some English recordings. Public domain.'],
    [link('Heraldry of the World', 'https://www.heraldry-wiki.com/'), ', ', link('Vexilla Mundi', 'https://www.vexilla-mundi.com/'), ' and ', link('iso3166-flags', 'https://github.com/amckenna41/iso3166-flags'), ': consulted for flags and emblems. Nothing of theirs is shown.'],
  ];
  const LISTS = [['Maps', MAPS], ['Names, capitals and other facts', FACTS], ['Pictures and recordings', PICTURES]];
  const names = new Set([...NAMED, ...LISTS.flatMap(([, list]) => list.flat()).filter(Array.isArray).map(([, url]) => {
    const { hostname, pathname } = new URL(url);
    return ['doi.org', 'github.com'].includes(hostname) ? hostname + pathname : hostname.replace(/^www\./, '');
  })]);
  const named = (site) => names.has(site) || [...names].some((name) => name.endsWith(`.${site}`));
</script>

<svelte:head><title>Credits and licences | World in Flashcards</title></svelte:head>

<h1>Credits and licences</h1>
<div>
  <p>Every picture and recording is credited on the page that shows it, with its author, its licence and what we changed. Every map names the data it was drawn from.</p>
  <h2>What you may do with it</h2>
  <p>This project's own work is under the MIT License (Copyright (c) 2026 Jens Nordmark).</p>
  <p>The tables behind this site are in the <a href="https://github.com/world-in-flashcards/data">data repository</a>: the database under the Open Database License 1.0, its contents under CC BY-SA 4.0. Pictures, recordings and maps keep their own terms, and some of them are for non-commercial use only (GADM's boundary data, the drawings from FOTW Flags Of The World, Marine Regions' IHO Sea Areas). The maps of Austria's and Greenland's subdivisions are CC BY-SA.</p>
  <h2>Where it comes from</h2>
  {#each LISTS as [title, list] (title)}
    <h3>{title}</h3>
    <ul>{#each list as s, i (i)}<li><Linked tokens={s} /></li>{/each}</ul>
  {/each}
  <h2>Where the idea came from</h2>
  <p>World in Flashcards was inspired by and modelled on AlmePond's Anki deck <a href="https://github.com/AlmePond/Geography_Stuff_I_Wanna_Know">Geography Stuff I Wanna Know</a>, which was also a minor data source. The reasons call it "the geosiwk Anki deck".</p>
  <h2>Flags Of The World</h2>
  <p>{catalogue.terms.fotw.replace('in this deck', 'on this site').replace("each note's source field names the image and its author", 'the page that shows one names the image and its author')}</p>
  <h2>Every other website used</h2>
  {#await sources()}
    <p>Loading the list…</p>
  {:then all}
    {const used = $derived(all.filter(([site, uses]) => uses && !named(site)))}
    {const cited = $derived(all.filter(([site, uses]) => !uses && !named(site)))}
    <p>Besides the sources above, something on this site comes from each of these {used.length.toLocaleString('en')} websites: a name, a fact, a picture, a recording or a map. The number says on how many pages; each of those pages links to the source itself.</p>
    {@render sites(used, 1)}
    <details>
      <summary>{cited.length.toLocaleString('en')} more websites, cited only in the reasons</summary>
      <p>The reasons under “Why” name them, as support, as a source that disagrees, or as a place where we looked and found nothing.</p>
      {@render sites(cited, 2)}
    </details>
  {:catch error}
    <p>The list did not load ({error.message}). Reload the page to try again.</p>
  {/await}
  <p class="small soft">Data version {catalogue.release}</p>
</div>

{#snippet sites(rows, count)}
  <ul class="sites small">{#each rows as row (row[0])}<li><a href="https://{row[0]}" target="_blank" rel="noreferrer">{row[0]}</a> <span class="soft">{row[count].toLocaleString('en')}</span></li>{/each}</ul>
{/snippet}

<style>
  div { max-width: 44rem; }
  p { margin-top: 0.8rem; overflow-wrap: anywhere; }
  h2 { margin-top: 2rem; }
  h3 { margin-top: 1.2rem; }
  li { margin: 0.4rem 0; }
  .sites { columns: 16rem; column-gap: 1.5rem; margin-top: 0.8rem; padding: 0; list-style: none; }
  .sites li { margin: 0; padding: 0.15rem 0; break-inside: avoid; overflow-wrap: anywhere; }
  details { margin-top: 1rem; }
</style>
