# Playroom

A responsive browser-gaming portal built with plain HTML, CSS, and JavaScript. It is designed to deploy directly to GitHub Pages; no build step or external game dependencies are required.

## Run locally

Open `index.html` in a browser, or serve this directory with any static file server. Game pages use `game.html?id=<game-id>` and embed the local mini-game runner from `games/play/`.

## Add a game

Add a game object to `assets/js/games.js`. Set a unique `id`, title, category, description, instructions, card `color`, icon, date added, and a `game` mode. The game mode selects a built-in playable experience in `assets/js/play.js` (`drift`, `catcher`, `pong`, `hop`, or `memory`). The homepage and detail-page links are generated from this catalog.

## Approved advertising

No advertising network or remote ad loader is used. Ad slots remain empty by default. To show a creative, an administrator must upload its image to `assets/ads/` and add a record to `window.APPROVED_ADS` in `assets/js/approved-ads.js`, with `approved: true`, a matching slot (`homepage-banner` or `game-sidebar`), an image filename, and a same-site destination URL. The renderer ignores unapproved records, non-local image paths, and off-site destinations.
