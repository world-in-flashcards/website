# website

The website of **World in Flashcards**: browse what is on the cards (places, waters and currencies, with their names, maps,
flags, emblems and recordings, and the reasoning and sources behind each value) and search the catalogue. Exporting any
selection as an Anki deck is planned.

It holds the static app (Svelte) and its infrastructure on AWS (CDK): CloudFront in front of a private bucket.

Status: browsing and search work, at https://worldinflashcards.com, and the ready-made decks can be downloaded there. Changes
are tried first at https://test.worldinflashcards.com. Export and error reports are not built.

## Run it

Needs Node 22.12 or later.

    npm ci
    npm run dev

The app reads a release of the data from `local-release/`, or from the folder `WIF_RELEASE` names: `current.json`,
`releases/<id>/` and `media/`. The [generator](https://github.com/world-in-flashcards/generator) writes them from a finished
deck (`src/publish.py`). They are not offered for download yet.

The tests:

    node --test infra/edge/edge.test.mjs scripts/deploy.test.mjs

## Put it online

A push to `main` updates the test site. The live site is sent by hand, from the Deploy workflow under Actions, and only while
the test site shows the same build. Both send the app only; the data is uploaded apart from it.

`infra/app.py` writes the CloudFormation templates; it contacts nothing.

## Licence

The code is MIT-licensed. The content the site shows carries its own terms, credited beside each item; some of it is
for non-commercial use only.
