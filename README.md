# website

The website of **World in Flashcards**: browse every card's content (names, maps, flags, emblems, recordings, and the
reasoning and sources behind each value), search the catalogue, and export any selection as an Anki deck.

It holds the static app (Svelte), the export and error-report functions (AWS Lambda) and the infrastructure (AWS CDK).

Status: browsing works on a local copy of the data. Nothing is online yet; export and error reports are not built.

## Run it

Needs Node 22.12 or later.

    npm ci
    npm run dev

The app reads a release of the data from `local-release/`, or from the folder `WIF_RELEASE` names: `current.json`,
`releases/<id>/` and `media/`. No release is published yet.

## Licence

The code is MIT-licensed. The content the site shows carries its own terms, credited beside each item; some of it is
for non-commercial use only.
