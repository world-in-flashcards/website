<script>
  // GitHub sends /latest/ on to the newest release, so nothing here changes with a new version of the decks.
  const LATEST = 'https://github.com/world-in-flashcards/decks/releases/latest';
  const file = (name) => `${LATEST}/download/${name}.apkg`;
  const PARTS = [
    ['Europe', 'World_in_Flashcards_Europe', 169],
    ['Asia and Oceania', 'World_in_Flashcards_Asia_and_Oceania', 147],
    ['Africa and the Americas', 'World_in_Flashcards_Africa_and_the_Americas', 169],
  ];
  const OTHERS = [
    ['More Second-Level Subdivisions', 'World_in_Flashcards_More_Second_Level_Subdivisions', 'those of China, Nepal, Peru, Rwanda, South Africa and the United Kingdom', 68],
    ['Currencies', 'World_in_Flashcards_Currencies', "the world's currencies", 3],
    ['Physical Geography', 'World_in_Flashcards_Physical_Geography', 'oceans, seas, straits and large lakes', 23],
  ];
</script>

<svelte:head><title>Download decks | World in Flashcards</title></svelte:head>

<h1>Download decks</h1>
<div>
  <p>The purpose of this site is to let you pick any places in the world and get them as your own deck. Until that is built, here are a few ready-made decks for <a href="https://apps.ankiweb.net/">Anki</a>, the free flashcard program.</p>
  <p>The decks are for non-commercial use only.</p>

  <h2>The whole world</h2>
  <p>Every country and territory, their subdivisions, flags, emblems, capitals and recordings, the currencies, and the oceans, seas and large lakes, in one deck.</p>
  <p><a class="get" href={file('World_in_Flashcards')}>Download the world deck</a> <span class="soft">about 577 MB</span></p>

  <h2>A part of the world</h2>
  <p>The places of one part of the world each. If you want all of it, take the world deck.</p>
  <ul>
    {#each PARTS as [name, deck, size] (deck)}
      <li><a href={file(deck)}>{name}</a> <span class="soft">about {size} MB</span></li>
    {/each}
  </ul>

  <h2>Other decks</h2>
  <p>These hold what the three parts leave out. The world deck has all of it.</p>
  <ul>
    {#each OTHERS as [name, deck, what, size] (deck)}
      <li><a href={file(deck)}>{name}</a>: {what} <span class="soft">about {size} MB</span></li>
    {/each}
  </ul>

  <h2>Put it into Anki</h2>
  <ol>
    <li>In Anki on a computer, choose <b>File &gt; Import</b> and open the file you downloaded.</li>
    <li>Import it with the default options.</li>
    <li>To study on a phone or on AnkiWeb, sync. The first sync takes a while.</li>
  </ol>
  <p>To update later, import the new version the same way: your cards are updated and your review history is kept. Read <a href={LATEST}>what's new in the latest version</a> first, since some versions need other import options.</p>
  <p>This site may show places, currencies and waters that the latest deck doesn't have yet.</p>
</div>

<style>
  div { max-width: 44rem; }
  p { margin-top: 0.8rem; }
  h2 { margin-top: 2rem; }
  li { margin: 0.4rem 0; }
  ul { margin-top: 0.8rem; }
  ol { margin: 0.8rem 0 0; padding-left: 1.4rem; }
  .get { display: inline-block; margin-right: 0.6rem; padding: 0.6rem 1.1rem; border-radius: 2px; background: var(--here); color: var(--on-here); font-weight: 650; text-decoration: none; }
  .get:hover { text-decoration: underline; }
</style>
