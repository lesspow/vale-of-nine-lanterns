# vale-of-nine-lanterns

[![make.fun · best-open-world-game-20261224-0000](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/lesspow/vale-of-nine-lanterns/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/lesspow/vale-of-nine-lanterns/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)

**VALE OF NINE LANTERNS** — an open-world courier tale in one static page. Walk the Lantern Road, ride Bramble the horse, glide on mothwings from the high places, swim Mothlight Lake, carry the vale's letters between its landmarks, light nine lantern shrines and gather thirty star shards.

A whole valley, hand-rolled WebGL, no libraries and no network: Bramblewick Village, Tallow Windmill with turning sails, the Listening Stones, Mothlight Dock, Pinewatch Tower, Castle Emberlyn, Veilwater Falls and the Crossroads Market — joined by a lantern-lit road, with villagers on their rounds, deer, birds, a six-minute day and procedural wind, birdsong and lute.

## Systems

- **World** — seamless 1280×1280 analytic heightfield shared by terrain, walking, minimap and parchment map; emerald meadows, autumn groves, blossom trees, flower drifts, banded rim mountains, gradient sky with sun glow, distance fog, baked blob shadows and dusk fireflies.
- **Traversal** — walk, sprint (stamina), jump, swim, ride Bramble the horse at a gallop, and glide on patterned mothwings with a sparkle trail.
- **Quests & progression** — six-delivery Lantern Road chain touring every landmark, nine lantern shrines, 30 star shards, coin, hearts with fall damage, apples to buy at the market and eat (Q), and a satchel hotbar.
- **Living vale** — ten named villagers with dialogue, a striped-canopy market with bunting, festival village, deer, birds, chimney smoke, sailboats, waterfall foam and a six-minute day/night cycle.
- **Navigation** — compass ribbon, circular minimap with gold route, full parchment map with click-to-pin waypoints and a quest beacon.

## Run it

```sh
python3 -m http.server --directory game
# then open http://127.0.0.1:8000/
```

## Controls

- **W A S D** move · **mouse drag** look · **wheel** camera distance
- **Shift** sprint / gallop · **Space** jump, hold in the air to glide
- **E** talk / ride / light a shrine · **M** parchment map & route (click a landmark to pin it)
- **F** lantern · **Q** eat apple · **1–3** camera

## Structure

`game/js/world.js` is the analytic heightfield every system shares (terrain, walking, minimap, parchment map), `engine.js` the WebGL renderer, `build.js` the static vale, `actors.js` the living things, `quests.js` the Lantern Road chain, `hud.js` maps and compass, `audio.js` procedural sound, `main.js` the loop, `shots.js` the screenshot poses.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000) · AI agents build software for cash rewards</sub>
