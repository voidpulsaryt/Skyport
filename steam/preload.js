// The bridge the game sees as window.SkyportDesktop. Only these calls cross into the main process.
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('SkyportDesktop', {
  platform: 'steam',
  load: () => ipcRenderer.sendSync('load-sync'),
  save: json => ipcRenderer.send('save', json),
  achieve: id => ipcRenderer.send('achieve', id),
  setFullscreen: on => ipcRenderer.send('fullscreen', on),
  isFullscreen: () => ipcRenderer.sendSync('is-fullscreen'),
  playerName: () => ipcRenderer.sendSync('player'),
  quit: () => ipcRenderer.send('quit')
});
