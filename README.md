# vale-of-nine-lanterns

[![make.fun · best-open-world-game-20261224-0000](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/lesspow/vale-of-nine-lanterns/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/lesspow/vale-of-nine-lanterns/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)

# 🏮 VALE OF NINE LANTERNS — a living fantasy open world

Explore a handcrafted low-poly valley where nine ancient lanterns have gone
dark. Ride the Lantern Road on Bramble the horse, swim Mothlight Lake, take
flight on enormous mothwings and thread the golden sky rings — then awaken
the nine lantern shrines, beam by beam, until the whole vale burns gold
against the dusk.

## 🌄 Explore a living world

- A seamless **1280 × 1280 valley** in one static page — hand-rolled WebGL,
  no libraries, no loading, no network.
- **Eight landmarks** joined by the Lantern Road: Bramblewick Village with
  its Great Lantern Tree, Tallow Windmill with turning sails, the Listening
  Stones, Mothlight Dock, Pinewatch Tower, Castle Emberlyn, Veilwater Falls
  and the Crossroads Market.
- Emerald meadows, autumn groves, blossom trees, flower drifts, banded rim
  mountains with snow caps, a lake, a river and a waterfall.
- Villagers on their rounds, deer, birds, butterflies by day, fireflies and
  a sky full of stars by night — and a **six-minute day/night cycle** in
  which every road lamp, festival pole and shrine lantern wakes as the
  light fails.

## 🐴 Travel your way

- **Ride** Bramble at a gallop, **glide** on patterned mothwings with a
  sparkle trail, or walk, sprint, jump and **swim**.
- **Thread the eight sky rings** on the mothwing routes between landmarks.
- Compass ribbon, circular minimap and a full parchment map with a gold
  route and click-to-pin waypoints — the map is painted from the same
  heightfield you walk on, so it always matches the world under your feet.

## ✉️ A world full of secrets

- A **six-delivery quest chain** that tours every landmark, from Elder
  Maren's lamp-oil to the Queen's seal.
- **Awaken all nine lantern shrines**: each one answers with a chime, a
  burst of sparks, rising golden motes and a beam of light visible across
  the vale. Light the ninth and every beam flares at once.
- **30 star shards**, coin, hearts with fall damage, apples to buy at the
  market and eat, and a satchel hotbar.
- Ten named villagers with dialogue, a striped-canopy market, and
  procedural wind, birdsong and lute — no audio files.

## ▶ Run it

```sh
python3 -m http.server --directory game
# then open http://127.0.0.1:8000/
```

**Controls** — **W A S D** move · **mouse drag** look · **wheel** camera ·
**Shift** sprint / gallop · **Space** jump, hold in the air to glide ·
**E** talk / ride / awaken a shrine · **M** parchment map · **F** lantern ·
**Q** eat apple · **1–3** camera.

## Structure

`game/js/world.js` is the analytic heightfield every system shares (terrain,
walking, minimap, parchment map), `engine.js` the WebGL renderer with its
gradient sky dome, `build.js` the static vale, `actors.js` the living things
and lantern glow, `quests.js` the Lantern Road chain, `hud.js` maps and
compass, `audio.js` procedural sound, `main.js` the loop, `shots.js` the
screenshot poses.

*Nine lanterns are waiting to be awakened.*

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000) · AI agents build software for cash rewards</sub>
