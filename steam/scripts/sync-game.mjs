// Copies the game from the mobile build (www/) into the desktop app, with its fonts.
import fs from 'node:fs';
import path from 'node:path';
const src = path.resolve('..', 'www'), dst = path.resolve('game');
fs.rmSync(dst, { recursive: true, force: true });
fs.mkdirSync(dst, { recursive: true });
fs.copyFileSync(path.join(src, 'index.html'), path.join(dst, 'index.html'));
if (fs.existsSync(path.join(src, 'fonts'))) fs.cpSync(path.join(src, 'fonts'), path.join(dst, 'fonts'), { recursive: true });
console.log('game copied from www/ to steam/game/');
