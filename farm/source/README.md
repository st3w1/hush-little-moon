# Farm world: source

Everything needed to rebuild the farm world page. No outside models or images: all shapes are made by the Python files.

- `sdf.py`: the sculpting kit (soft shapes melted together, turned into 3D surfaces)
- `soft.py`: the two anime characters
- `beings.py`: the animals, and the clay characters
- `things.py`: things to build with (hay, swing, table, mushroom, flags and more), sprout, watering can
- `quiet.py`: anime trees, bushes, windmill, well, stone walls, wildflowers
- `world.py`: house, fences, bridge, crops, decorations, and the colours of each style
- `pack.py`: puts all models of a style into one file
- `app.js`, `ui.html`: the page itself (drawing, movement, petting, menus)
- `shot.js`, `play.js`: picture and play tests (need Playwright)

Rebuild (Python with numpy and scikit-image):

    python3 pack.py anime clay
    bash mkpage.sh

The finished page is then in `out/`.

## The game itself (`game/`)

- `1engine.js`: drawing engine and shaders
- `2land.js`: the land, where things stand, what you can bump into, stand on or sit on
- `3draw.js`: loading, every pose of the two people and the animals, drawing a frame
- `4people.js`: movement, sitting, hugging, holding hands, animals, sound, camera, touch and buttons
- `5farm.js`: planting, watering, picking, building, hidden finds, being led by the hand, the bag, saving and merging
- `6run.js`: start and the main loop
- `game.html`: page and buttons; `mkgame.sh`: joins it all into `site/`
- `g.js` with `test*.js`, and `save.js`: play and saving tests (need Playwright)

Build: `python3 pack.py anime`, copy `anime.bin` next to the game files, then `bash mkgame.sh 1`. The number is the version of the model file; raise it when the models change.
The live copy is in `farm/` (index.html, world.bin, icon.png, manifest.webmanifest).

`grow.py` holds the windmill with its balcony and ladder, and every growth stage of the plants. In `game/5farm.js`, `AGE` says when each stage starts, `DAY` is the length of a day in minutes and `sky()` decides the time of day and the rain.

`game/5live.js` is the live two-player part: public relays introduce the two devices, a direct line takes over when it can, and only what changed on the farm goes across. `test-live.js` plays a whole session between two devices with a slow stand-in relay.

`craft.py` holds the materials, tools, stump and campfire. In `game/5craft.js`, `COST` says what each thing needs, `NODE` what lies around the world and how many minutes until there is more, `YIELD` what a tree gives, and `REGROW` how long a wild tree takes to come back.

`hollow.py` holds the house and the cabin as real buildings (floor, four walls with windows, roof, door, each a part of its own) and the two cockatiels. `home.py` holds furniture, the crafting table, copper, crystal and the better tools. `game/5home.js` has the houses you walk into (roof and near walls fade while you are inside), the bed and sleeping, and `TIER`: how long each tool lasts and how many blows it needs. `game/4sound.js` makes every sound in code, and `game/6music.js` plays three written pieces (day, night, indoors).

The clouds are drawn once at the start by `CLOUD` in `game/1engine.js`; the sun and moon move with the clock.

`mill.py` holds the windmill you can enter (round walls in four quarters, machinery, turning stone) and what is baked; the bakery is the third kind of house in `hollow.py`. `trees.py` holds the sapling and the young tree of each kind, and simpler trees for the distance. In `game/5mill.js`: the wind (by the clock, the same for both players), the mill, `BAKE` (what each thing takes and how long), eating and sharing.

`wilds.py` holds the wild animals and the landmarks further out. In `game/2land.js`, `REG` lists the regions of the wider world (place, height, width), `TALLF` the fields of tall grass, and `WR` how far you can walk; the ground is drawn in pieces (`LANDS`) and grass is made when you come near (`cellAt`). In `game/5wilds.js`, `WB` lists the wild animals with their homes, `WLIKE` what each likes; gifts raise `trust`, which both players share. On two devices one steers the animals and the other shows them.
- `game/5sky.js` weather (clear, cloudy, rain, storm on a shared 9 minute clock), lightning and thunder, splashes, wet and dry, the umbrella, branches for birds, stone footings on slopes, the weathervane. For testing: `window.__wx` = 0 to 3 forces the weather, `window.__wq` the minute within it.
- `sky.py` models for the above. The mountains are `RANGE` in `game/1engine.js`; wind gusts are `gust()` in the shaders.
- `untangle()` in `game/5live.js` keeps two people from taking one spot. `roof_()` in `hollow.py` builds the tiled roofs.
