// Skyport Tycoon, Steam edition: an Electron shell around the same game the mobile apps run.
// Steam features: achievements, the Steam overlay and a save file that Steam Cloud syncs.
const { app, BrowserWindow, ipcMain, Menu, shell } = require('electron');
const path = require('path');
const fs = require('fs');

// The App ID comes from steam_appid.txt (480 is Valve's test app until Skyport has its own).
const APP_ID = Number(process.env.STEAM_APPID || readText(path.join(app.isPackaged ? path.dirname(process.execPath) : __dirname, 'steam_appid.txt')) || 480);

let steam = null;
try {
  const sw = require('steamworks.js');
  // In a store build, launching the .exe directly hands over to Steam, which then starts the game itself.
  if (app.isPackaged && !process.env.SKYPORT_NO_STEAM && sw.restartAppIfNecessary && sw.restartAppIfNecessary(APP_ID)) app.exit(0);
  steam = sw.init(APP_ID);
  sw.electronEnableSteamOverlay();
} catch (e) {
  console.warn('Steam is not running, playing without Steam features:', e.message);
}

function readText(f) { try { return fs.readFileSync(f, 'utf8').trim(); } catch (e) { return null; } }

// The save is stored as save.json in the user data folder, which Steam Auto-Cloud is set to sync.
const SAVE = () => path.join(app.getPath('userData'), 'save.json');
function writeSave(json) {
  try { const tmp = SAVE() + '.tmp'; fs.writeFileSync(tmp, json); fs.renameSync(tmp, SAVE()); } catch (e) { console.error('save failed', e); }
}

let win = null;
function createWindow() {
  Menu.setApplicationMenu(null);
  win = new BrowserWindow({
    width: 1600, height: 900, minWidth: 1024, minHeight: 600,
    backgroundColor: '#111214', title: 'Skyport Tycoon', show: false,
    icon: path.join(__dirname, 'build', 'icon.png'),
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, backgroundThrottling: false, devTools: !app.isPackaged }
  });
  win.once('ready-to-show', () => { win.maximize(); win.show(); });
  // links (Discord, privacy policy) open in the player's browser
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https?:/i.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('file:')) { e.preventDefault(); if (/^https?:/i.test(url)) shell.openExternal(url); } });
  // F11 and Alt+Enter toggle fullscreen
  win.webContents.on('before-input-event', (e, i) => {
    if (i.type !== 'keyDown') return;
    if (i.key === 'F11' || (i.key === 'Enter' && i.alt)) { e.preventDefault(); win.setFullScreen(!win.isFullScreen()); }
  });
  win.loadFile(path.join(__dirname, 'game', 'index.html'));
}

ipcMain.on('load-sync', e => { e.returnValue = readText(SAVE()); });
ipcMain.on('save', (e, json) => { if (typeof json === 'string' && json.length < 5e6) writeSave(json); });
ipcMain.on('achieve', (e, id) => { try { if (steam && typeof id === 'string') steam.achievement.activate(id); } catch (err) { console.warn('achievement', id, err.message); } });
ipcMain.on('fullscreen', (e, on) => { if (win) win.setFullScreen(!!on); });
ipcMain.on('is-fullscreen', e => { e.returnValue = !!(win && win.isFullScreen()); });
ipcMain.on('quit', () => app.quit());
ipcMain.on('player', e => { let n = null; try { n = steam ? steam.localplayer.getName() : null; } catch (err) {} e.returnValue = n; });

app.whenReady().then(createWindow);
app.on('window-all-closed', () => app.quit());
