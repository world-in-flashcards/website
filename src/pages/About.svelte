<script>
  import Linked from '../parts/Linked.svelte';

  let { catalogue } = $props();
  const link = (text, url) => [text, url];
  const SOURCES = [
    [link('OpenStreetMap', 'https://www.openstreetmap.org/copyright'), ', through the ', link('Overture Maps Foundation', 'https://overturemaps.org/'), ': borders, lakes, coasts and some capital points. © OpenStreetMap contributors, ODbL 1.0. Overture also holds Esri Community Maps, CC0.'],
    [link('GADM 4.1', 'https://gadm.org/'), ": borders. Austria's data is the Government of Austria's, CC BY-SA 2.0."],
    [link('Natural Earth', 'https://www.naturalearthdata.com/'), ': borders, coasts and lakes. Public domain.'],
    [link('World Bank Official Boundaries', 'https://datacatalog.worldbank.org/'), ': border lines. CC BY 4.0.'],
    [link('OCHA Common Operational Datasets (COD-AB)', 'https://data.humdata.org/'), ', through HDX: borders. CC BY-IGO.'],
    [link('geoBoundaries (gbOpen)', 'https://www.geoboundaries.org/'), ': borders, each country under the licence its page names.'],
    [link('Flanders Marine Institute, Maritime Boundaries (EEZ) v12', 'https://doi.org/10.14284/632'), ', from ', link('Marine Regions', 'https://www.marineregions.org/'), ': sea zones. CC BY 4.0.'],
    ['Marine Regions: ', link('Global Oceans and Seas v1', 'https://doi.org/10.14284/542'), ' and the gazetteer, CC BY 4.0; ', link('IHO Sea Areas v3', 'https://doi.org/10.14284/323'), ', CC BY-NC-SA 4.0: outlines of seas.'],
    ['SeaVoX Salt and Fresh Water Body Gazetteer v19, British Oceanographic Data Centre, through Marine Regions: outlines of seas. CC BY 4.0.'],
    [link('HydroLAKES 1.0', 'https://www.hydrosheds.org/products/hydrolakes'), ', Messager et al. (2016): outlines of lakes. CC BY 4.0.'],
    [link('GeoNames', 'https://www.geonames.org/'), ': most capital points. CC BY 4.0.'],
    [link('Wikipedia', 'https://www.wikipedia.org/'), ' and ', link('Wiktionary', 'https://www.wiktionary.org/'), ': names, capitals, pronunciations and quotations. CC BY-SA 4.0.'],
    [link('Wikidata', 'https://www.wikidata.org/'), ': names, facts and codes. CC0.'],
    [link('PCGN Toponymic Factfiles', 'https://www.gov.uk/government/publications/toponymic-factfiles'), ': names. Contains public sector information licensed under the ', link('Open Government Licence v3.0', 'https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/'), '.'],
    [link('UN M49', 'https://unstats.un.org/unsd/methodology/m49/overview/'), ', by the UN Statistics Division: the regions of the world.'],
    ['ISO 3166, ', link('ISO 4217 (List One)', 'https://www.six-group.com/dam/download/financial-information/data-center/iso-currrency/lists/list-one.xml'), ', ', link("the ITU's country codes", 'https://www.itu.int/dms_pub/itu-t/opb/sp/T-SP-E.164D-2016-PDF-E.pdf'), ' and ', link("IANA's root zone", 'https://www.iana.org/domains/root/db'), ': the codes.'],
    [link('Wikimedia Commons', 'https://commons.wikimedia.org/'), ': most flags, emblems and recordings, those of Lingua Libre among them, each under its own licence.'],
    ['Government websites: some flags and emblems, each under the terms its page names.'],
    ['Redrawn pictures: drawn by World in Flashcards Map Renderer. CC0.'],
    [link('Voice of America Pronunciation Guide', 'https://pronounce.voanews.com/'), ': some English recordings. Public domain.'],
  ];
</script>

<svelte:head><title>Credits and licences | World in Flashcards</title></svelte:head>

<h1>Credits and licences</h1>
<div>
  <p>Every picture and recording is credited on the page that shows it, with its author, its licence and what we changed. Every map names the data it was drawn from.</p>
  <h2>What you may do with it</h2>
  <p>This project's own work is under the MIT License (Copyright (c) 2026 Jens Nordmark).</p>
  <p>The tables behind this site are in the <a href="https://github.com/world-in-flashcards/data">data repository</a>: the database under the Open Database License 1.0, its contents under CC BY-SA 4.0. Pictures, recordings and maps keep their own terms, and some of them are for non-commercial use only (GADM's boundary data, the drawings from FOTW Flags Of The World, Marine Regions' IHO Sea Areas). The maps of Austria's and Greenland's subdivisions are CC BY-SA.</p>
  <h2>Where it comes from</h2>
  <ul>{#each SOURCES as s, i (i)}<li><Linked tokens={s} /></li>{/each}</ul>
  <p>World in Flashcards was inspired by and modelled on AlmePond's Anki deck <a href="https://github.com/AlmePond/Geography_Stuff_I_Wanna_Know">Geography Stuff I Wanna Know</a>, which was also a minor data source. The reasons call it "the geosiwk Anki deck".</p>
  <h2>Flags Of The World</h2>
  <p>{catalogue.terms.fotw.replace('in this deck', 'on this site').replace("each note's source field names the image and its author", 'the page that shows one names the image and its author')}</p>
  <p class="small soft">Data version {catalogue.release}</p>
</div>

<style>
  div { max-width: 44rem; }
  p { margin-top: 0.8rem; overflow-wrap: anywhere; }
  h2 { margin-top: 2rem; }
  li { margin: 0.4rem 0; }
</style>
