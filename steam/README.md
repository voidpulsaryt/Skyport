# Skyport Tycoon: Steam edition

The desktop game is the same `www/index.html` the phone apps use, wrapped in Electron.
When it runs inside this wrapper (`window.SkyportDesktop` exists) the game switches to the Steam edition:

- **Premium:** the Airline Pass is included, there are no ads and no gem packs. Gems are earned by playing.
- **Achievements:** 29 Steam achievements unlock the moment their goal is met (list in `achievements.json`, icons in `store/achievements/`).
- **Steam Cloud:** the save is mirrored to `save.json` in the app's user-data folder; on start the newer of that file and the browser storage wins.
- **Desktop:** fullscreen toggle (F11 or Alt+Enter, and in Settings), Quit to desktop, keyboard shortcuts, mouse-wheel zoom, Steam overlay.

## Build

```
cd steam
npm ci
npm start              # play locally (copies ../www/index.html into steam/game first)
npm run dist:win       # dist/win-unpacked
npm run dist:linux     # dist/linux-unpacked
npm run dist:mac       # dist/mac-universal (build this one on a Mac)
```

Or run **Actions → Build Steam edition** on GitHub: it builds all three and can upload them to Steam.

## One-time Steamworks setup

1. Pay the Steam Direct fee and create the app in Steamworks. Put the App ID in `steam_appid.txt`
   (and in the repository variable `STEAM_APP_ID`). Until then the build uses 480, Valve's test app.
2. **Depots:** create three depots (Windows, Linux, macOS) and put their IDs in `steampipe/*.vdf`
   (`STEAM_APP_ID`, `STEAM_DEPOT_WIN`, `STEAM_DEPOT_LINUX`, `STEAM_DEPOT_MAC`), or let the GitHub upload do it (depots 1, 2, 3 follow the App ID).
3. **Launch options:**
   - Windows: `SkyportTycoon.exe`
   - Linux: `SkyportTycoon`
   - macOS: `Skyport Tycoon.app`
4. **Achievements:** add each entry from `achievements.json` under *Stats & Achievements*: API name, display name, description, and the matching `store/achievements/<API>.png` (unlocked) and `<API>_locked.png` icons. Publish them.
5. **Steam Cloud (Auto-Cloud):** quota 5 MB, 10 files. Add a root path:
   - Windows: root `WinAppDataRoaming`, subdirectory `Skyport Tycoon`, pattern `save.json`
   - Root overrides: macOS → `MacAppSupport` / `Skyport Tycoon`; Linux → `LinuxXdgConfigHome` / `Skyport Tycoon`
6. **Upload secrets for GitHub:** `STEAM_USERNAME` (a builder account with only build rights) and `STEAM_CONFIG_VDF`
   (see the game-ci/steam-deploy docs for making it with steamcmd and Steam Guard).
7. **Store page:** art and screenshots are in `store/` (sizes match Steam's requirements); copy is in `store/steam-page.md`.

## Notes

- Steam Deck: the game is fully playable with the touchscreen and the trackpad as a mouse; mark it as *Playable* when you submit for review.
- macOS builds are not notarised. Steam launches them fine, but you can add signing later in `package.json` (`mac.identity`).
- With `steam_appid.txt` present the game starts without going through Steam (handy for testing). Valve allows shipping it.
