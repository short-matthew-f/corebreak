# Corebreak

[Play Corebreak](https://short-matthew-f.github.io/corebreak/)

Excavate floating voxel islands and shatter their cores. The dig and all partial damage stay intact when your battery runs out. Spend coins on workshop upgrades, research chips with shards, or replay old islands for stars. Progress is stored on the current device.

## Controls

- Tap a block to strike it. Hold to repeat and slide while holding to carve a path.
- Swipe quickly or drag the sky to turn the island. Look underneath for buried veins. Arrows rotate and Space mines at the center when the field has keyboard focus.
- Select a charged tool, then tap a block. Bombs cost five energy, lasers and arcs cost three. Voltstone recharges the battery up to a per-run limit.
- Watch for golden relic chests starting on cube 3. Pick one of three bonuses for the remainder of that dig.
- Every sixth world is a Titan. Aim at the moving star on its core for triple pick damage.

## Progression

There are 60 campaign worlds in 10 regions, followed by repeating regions with difficulty scaling through cube 100. There are 24 workshop upgrades, 10 five-rank chips, 12 badges, rotating contracts and 5 permanent upgrades. The atlas parks your active dig during replays. Optional ascension becomes available after 12 clears.

Add the game to your home screen to play offline after the initial load. A pending release reloads automatically between runs when no dialog or gesture is active.

## Development

No package installation is needed. Serve this folder over local HTTP for development. Run the following with a recent Node.js installation.

- `node test.mjs` tests the mining engine and plays through all 60 campaign levels.
- `node pack.mjs` writes a standalone offline HTML file in the parent directory.
- `node pack.mjs --pages` writes a versioned service worker and installable game into `_site/`.

GitHub Actions tests and publishes the Pages build on pushes to main. The service worker only manages caches with the game's own prefix.

The game uses original canvas and SVG artwork, two generated sound effects, and local Oxanium, DM Sans and IBM Plex Mono fonts. Font licenses are in the fonts directory.
