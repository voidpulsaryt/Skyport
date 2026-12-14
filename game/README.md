# Dockside Tycoon: game source

The whole game is plain JavaScript drawn on one canvas. There are no libraries and no build tools except Python.

## Build
```
python3 game/build.py
```
This writes `game/dockside.html` (open it in any browser to play) and `www/index.html` (the copy the Android app uses).
Edit the files in `game/src`, never `www/index.html` directly: the build overwrites it.

## Files
| File | What's in it |
|---|---|
| `src/shell.html` | Page layout and all CSS (HUD, buttons, panels, phone sizes) |
| `src/core.js` | Numbers and save data: port tiers (`TIERS`), upgrades (`UPG`), speeds, box value, `rates()` (the flow bar and offline earnings) |
| `src/sim.js` | The port simulation: layout, ships, cranes, yard tractors, yard slots, trucks, trains, events |
| `src/draw.js` | Camera and all drawing: static background, ships, cranes, vehicles, the frame loop |
| `src/ui.js` | HUD, panels (Upgrades, Port, Contracts, Shop, Settings), ads/purchases bridge, offline earnings, input, tutorial |
| `src/main.js` | Sound effects, music, start-up, autosave |
| `fonts/` | Lilita One and Overpass (SIL Open Font License, see the OFL files) |
| `art/icon.html` | Draws the app icon and splash screen |

## Common tweaks
- **Pacing:** `TIERS` in `core.js` (box value `v`, earnings needed `need`, upgrade fee `fee`) and each upgrade's `base` cost and growth `g`.
- **Speeds:** `craneCycle`, `tractorSpeed`, `truckGap`, `trainCap`, `trainGap` in `core.js`. If you change these, update the matching text in `effText()` in `ui.js`.
- **New upgrade:** add an entry to `UPG` in `core.js`, give it a line in `effText()` in `ui.js`, and use `lv('yourId')` where it should have an effect.
- **Events:** `evStep()` at the bottom of `sim.js`.
- **Shop prices and items:** `shopHtml()` in `ui.js`. Product IDs for Google Play are in `www/dockside-native.js`.

## Testing tip
`python3 game/build.py --test` makes `game/test.html`. In the browser console, `__D` gives you the state, for example:
`__D.S.money=1e9` or `__D.S.tier=3;__D.buildWorld()`.

## Release
1. Raise `versionCode` (and `versionName`) in `release.config.json`, and add a line to `CHANGELOG.md`.
2. Run `python3 game/build.py`, commit, and push the `dockside-android` branch.
3. GitHub Actions ("Build Android") builds the app. Download `dockside-release` from the run: it has the `.aab` for Google Play.
