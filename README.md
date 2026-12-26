# DOTATO: BLADEFALL — Emberwild 11

Mobile web playtest and development handoff built from the supplied v9.1 game via the v10 source snapshot. This is HTML5 Canvas, not an APK. There is no account requirement for offline play.

## Run

- Open `Bladefall-v11-Emberwild.html` in a browser that can run local JavaScript, not a chat preview. Campaign, AI companions, and solo survival work without network. Phone file managers that block local HTML should use the hosted site instead.
- For web deployment publish all files from `site/` together. For testing run `python -m http.server 8080 --directory site` then open http://localhost:8080/ in Chromium. Only the game directory needs hosting.
- Touch: drag on the left to move, right to aim, use the skill pad for Q/W/R, Blink, and Jump. Pause for aiming and FPS. Select AUTO, LOW or HIGH from the lobby. The campaign test unlock uses a confirmation prompt and persists in this browser. Use a fresh profile to test progression. The coin purchase screen simulates transactions; no payment takes place.
- Progress uses the original `dotato_v91_meta_v1` and `dotato_best_wave` keys; quality uses `bf_quality`. Storage is scoped to origin/browser. Switching preview URLs or using local files can produce a different save. No cloud save.
- Online rooms only: PeerJS 1.5.4 loads on demand from https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js . Internet, signaling and compatible WebRTC connectivity are required. This build retains the host-led prototype. Real-device peer connections, dropout recovery and online parity are not verified. No TURN service is bundled.

## Development

`site/game.js` is the editable runtime, `site/index.html` the shell, `site/ember.css` the main redesign above `moon.css` and `styles.css`. The original developer-supplied item icons are in `assets/` and in an embedded atlas. `ten/` is a frozen input for the optional rebuild pipeline. Do not edit that input or change its line numbers. For edits to the built runtime just run `python pack.py` afterwards. For reproducible generator edits, use `atelier/`, `rework.py` and `atelier/trade.py`, then `python rework.py` (overwrites site/game.js and site/index.html), `node --check site/game.js`, `python pack.py`, `python bundle.py`. The last script checks each ZIP entry against its source. All commands start at the project root. The game and packer require no npm packages or remote build service.

The WebP atlases are already built. Optional art regeneration requires Python 3.12, Pillow, numpy and scipy. Run `python atelier/units.py`, `python atelier/mobs.py`, `python atelier/magic.py`, `python atelier/lords.py`, `python atelier/world.py`, `python atelier/prizes.py`, `python atelier/citadel.py`. These export sheets to `site/` and some review PNGs to the working directory. Repack afterwards. The game uses precomputed color ramps, signed fields, layered noise and baked glow instead of per-fragment shaders.

- `champions.webp`: 20 rows of 16 frames at 64px. Idle 0–3, run 4–9, attack 10–15. Four outfits per hero.
- `fiends.webp`: 21 rows of 10 frames at 40px. `lords.webp`: 4 guardians with 2 phases each, 10 frames at 80px. Internal `roshan` kind dispatches to four visual rigs by stage.
- `arc.webp`, `nova.webp`, `divine.webp`: 41 effects, 10 frames each at 96px. `sigils.webp`: 17 action icons. `prizes.webp`: 10 rows of 8 frames at 32px. Chapter grounds `grove0` through `grove9` render at 3× world size. `realm` and `plinth` are the lobby art.
- `atelier/paint.js`, `fast.js`, `fight.js`, `routes.js`, `trade.js`, `vault.html` cover rendering, reduced-cost path, encounters, campaign map and item shop. AUTO uses frame-time pressure to reduce effects and resolution. Target 60 FPS, not a guarantee. Stress runs in desktop headless Chromium dropped below 60. Profile on target Android hardware in a long survival session with the pause-menu meter enabled. The meter counts browser frames, not display hardware refreshes.

## Mechanics and checks

100 campaign stages share 10 chapter maps and 10 encounter patterns across 450 timed waves. The 20 boss stages retain the timer-based survival rule; killing a boss awards a revival, and the first lethal hit transitions to phase two. Stun (up to 1s) and root (up to 0.88s) do not stack or refresh. Recovery starts a 3-second shared control lockout. Ordinary damage is separate. Linken's Sphere blocks a control application on a 12s cooldown. This applies to the local player, not a promise of full online replication.

80 items, including 43 upgrades; costs in run gold, not skin coins. Upgrade cost is the recursive component sum plus the displayed recipe fee, less matched components, using each slot at most once. Six item slots are separate from weapons. Quickbuy can reserve a goal between waves. Sell for half base value rounded down. Undo is for the last item purchase in the same shop before other inventory transactions. These are custom values, not an exact Dota patch. Start with 14 gold; passive gold every 2.5s; wave reward 6 + min(12, 2 × wave) before harvesting; 65% of missed gold goes into a capped 80-gold bag. First campaign clear gives a 50% bonus in cosmetic coins. The economy has had short simulations, not full playtesting at every difficulty.

For automated checks install Python Playwright and Chromium. Run `python offline.py` directly, and the other scripts with localhost:8080 running. `tests.py` + `verify.js` exercise CC, item pricing and nested components, wave scheduling and artificial stress. `releaseqa.py` uses accelerated transitions, stage 100 and a heavy wave. `flow.py` exercises 15 skills and touch input. `check.py`, `qs.py`, `tradeqa.py`, `simulate.py` support visual checks, recipe navigation, ranged enemies and short economy simulations. These scripts inject temporary hooks only into the test browser. Screenshots use simulated mobile viewports. Campaign schedule coverage is not 100 human playthroughs.

Balance and encounter design references: https://brotato.wiki.spellsandguns.com/Enemies , https://brotato.wiki.spellsandguns.com/Horde_Wave , https://liquipedia.net/dota2/Recipe , https://liquipedia.net/dota2/Items/Selling . Original game names, source and existing third-party artwork were supplied by the project owner. Verify commercial rights to those assets and marks before publishing. Vazirmatn: see `licenses/OFL.txt`.
