# website

The website of **World in Flashcards**: browse every card's content (names, maps, flags, emblems, recordings, and the
reasoning and sources behind each value), search the catalogue, and export any selection as an Anki deck.

It holds the static app (Svelte) and its infrastructure on AWS (CDK): CloudFront in front of a private bucket.

Status: browsing works, at https://worldinflashcards.com. Changes are tried first at https://test.worldinflashcards.com. Export
and error reports are not built.

## Run it

Needs Node 22.12 or later.

    npm ci
    npm run dev

The app reads a release of the data from `local-release/`, or from the folder `WIF_RELEASE` names: `current.json`,
`releases/<id>/` and `media/`. Releases are not offered for download yet.

## Put it online

A push to `main` updates the test site. The live site is sent by hand, from the Deploy workflow under Actions, and only while
the test site shows the same build.
`infra/app.py` writes the CloudFormation templates; it contacts nothing.

## Licence

The code is MIT-licensed. The content the site shows carries its own terms, credited beside each item; some of it is
for non-commercial use only.
