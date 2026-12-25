# Corebreak

[Play Corebreak](https://short-matthew-f.github.io/corebreak/)

Excavate floating voxel islands and shatter their cores. The dig and all partial damage stay intact when your battery runs out. Spend coins on workshop upgrades, research chips with shards, or replay old islands for stars. Progress is stored on the current device.

## Controls

- Tap a block to strike it. Hold to repeat and slide while holding to carve a path.
- Drag horizontally to spin the cube around its center or vertically to turn it upside down. Tap **Rotate** to inspect it without mining. Tap again to return to the pick.
- Pinch, scroll or tap **+** and **−** to zoom. Tap the percentage to reset the view. The side arrows rotate by 45°. With the field focused, the arrow keys rotate and Space mines at the center.
- Select a charged tool, then tap a block. TNT costs five energy, lasers and arcs cost three. Voltstone recharges the battery up to a per-run limit.
- Watch for golden relic chests starting on cube 3. Choose one of three bonuses for the rest of that dig. Pink marks on the progress bar give extra choices at 35% from cube 4 and 70% from cube 12. The bonuses stack.
- Every sixth world is a Titan. Aim at the moving star on its core for triple pick damage.

## Finishing a cube

At the mining goal, choose **Face core now** to discard the remaining blocks and fight the core, or **Keep mining** to collect more loot. Your partial hits, remaining blocks and energy carry through the choice. Tap **Core** to reconsider at any time. Closing the choice keeps the terrain.

After collecting the runestones, use **Find block** to center a remaining block. Once you mine the last one, the core appears automatically. Shatter it to earn a permanent **100%** mark on that world in the atlas. The mark survives ascension and is separate from the three stars. Extra runs still count toward the four-run star.

### Permanent crowns

The first time you fully mine a numbered world and shatter its core, you earn **one crown** or **three on a Titan**. Each crown adds **10% damage, 5% coins from blocks and one base energy**. Bonuses stack additively with other crowns. For example, fully mining cubes 1–6 gives eight crowns for 80% more damage, 40% more coins from blocks and eight extra base energy.

Check **Worlds** for your total bonuses. Crowns survive ascension. A first full clear on replay counts, and each numbered Beyond world has its own reward. The game automatically credits existing 100% marks. Earlier versions only recorded these marks for campaign worlds.

## Forge

Open **Forge** beside TNT or from the Workshop. Break six basalt blocks to turn the Oak pick into a Stone pick. The material pouch lists sources for each ingredient. The hotbar shows a green dot when you can reforge.

- Work through 16 materials from Oak to Worldheart. Reforging replaces the base multiplier and retains the earlier perks.
- Spend mining XP on 12 enchantments with five ranks each. Bind and swap books for free. Copper, Diamond, Moonsteel, Skybronze and Aurora each add a slot, up to six. Try Vein call with Fortune for materials, or Echo with Fireburst for clearing.
- Basic TNT refills each run. Craft Tunnel, Cluster, Quake, Comet or Eclipse TNT in batches of one or five using powder and other materials. Each special blast uses one crafted item and one run charge. The hotbar reverts to regular TNT when the loaded stack runs out.
- Hire and train five villagers. Pip mines, Bea packs meals, Orin blasts, Fern increases XP and Lumi hunts ore. Build bunks for up to three active villagers. Swap the crew between runs.

Your Forge, inventory, enchantments and villagers survive ascension. Collect Aether in regions 11–14, Plasma in regions 15–17 and Radiance in regions 18–20.

## Mining Guild

**Scan** turns the nearest face toward a buried runestone. Hold the mint target to tunnel through to it. A broken stone pays one rune and causes a blast. Titan clears outside replays give two more runes. Choosing to face the core early removes any unmined runestones.

- Spend runes on the Excavator, Prospector or Warden path. Each has five skills with five ranks. Invest two ranks to open the next skill, then meet its cube requirement. Refunding mastery between runs returns all skill costs.
- Build seven village facilities with spare materials. Each takes five ranks to complete.
- Take a pact before the first swing of a new cube after clearing cube 1. Earn two bonus runes for Hard rock, three for Short shift, or four for Hand tools. Abandon a pact between runs to drop the modifier and its reward.
- Clear the first Titan on cube 6 to charge a pulse with pick swings. Its blast grows from 5³ to 7³ on cube 60 and 9³ on cube 108. On cores it deals at least 10% of total health. Charge survives battery swaps.
- Unlock Fault line, Treasure hunt, Meteor shower and Aftershock on cubes 24, 42, 66 and 90. Etch these pulse sigils with runes and switch between them freely at camp. Sigil ranks are permanent and separate from mastery refunds.

## Progression

The atlas spans 120 campaign worlds, 20 regions and 360 stars. Rock gets tougher inside each cube. Existing digs and parked replays keep their original size, damage and rock strength. New digs follow this growth schedule.

| Cube | Edge | Blocks |
| --- | ---: | ---: |
| 1 | 9 | 729 |
| 6 | 15 | 3,375 |
| 12 | 20 | 8,000 |
| 24 | 24 | 13,824 |
| 60 | 32 | 32,768 |
| 120 | 40 | 64,000 |
| 144 | 44 | 85,184 |

Beyond repeats regions with difficulty scaling through cube 160. There are 24 workshop upgrades, 16 five-rank chips with up to six sockets, 20 badges, rotating contracts and five permanent seed upgrades. The atlas parks your active dig during replays. Optional ascension becomes available after 12 clears. Guild progress and the pulse survive ascension.

Add the game to your home screen to play offline after the initial load. A pending release reloads automatically between runs when no dialog or gesture is active.

## Development

No package installation is needed. Serve this folder over local HTTP for development. Run the following with a recent Node.js installation.

- `node test.mjs` checks targeting on all six faces, compares incremental mesh edits to a full rebuild, tests older grids, compact saves, full clears, crown bonuses, pacts, buildings, mastery and sigils, then simulates 60 levels using the workshop and all 120 with the Forge and Guild.
- `node pack.mjs` writes a standalone offline HTML file in the parent directory.
- `node pack.mjs --pages` writes a versioned service worker and installable game into `_site/`.

GitHub Actions tests and publishes the Pages build on pushes to main. The service worker only manages caches with the game's own prefix.

The perspective renderer uses WebGL with a software depth buffer fallback. The game uses original canvas and SVG artwork, two generated sound effects, and local Oxanium, DM Sans and IBM Plex Mono fonts. Font licenses are in the fonts directory.
