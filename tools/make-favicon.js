// Gera os ícones do site (img/favicon.svg e img/icon-*.png) a partir do ícone do anão em js/data/icons.js.
// Só o SVG: node tools/make-favicon.js        SVG + PNGs: npx electron tools/make-favicon.js
'use strict';
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const src = fs.readFileSync(path.join(root, 'js/data/icons.js'), 'utf8');
const ICONS = JSON.parse(/const ICONS = (\{.*?\});/s.exec(src)[1]);
const inner = ICONS.r_anao.replace(/fill="currentColor"/g, 'fill="url(#g)"');

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
<defs><radialGradient id="bg" cx="50%" cy="35%" r="70%"><stop offset="0" stop-color="#3a1620"/><stop offset="1" stop-color="#120d14"/></radialGradient>
<linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6d98a"/><stop offset="1" stop-color="#c8902e"/></linearGradient></defs>
<rect x="8" y="8" width="496" height="496" rx="112" fill="url(#bg)" stroke="#8a6420" stroke-width="16"/>
<g transform="translate(70 70) scale(0.727)">${inner}</g>
</svg>`;
fs.mkdirSync(path.join(root, 'img'), { recursive: true });
const svgPath = path.join(root, 'img/favicon.svg');
fs.writeFileSync(svgPath, svg);
console.log('img/favicon.svg ok');

let electron = null;
try { electron = require('electron'); } catch { /* node puro */ }
if (electron && electron.app) {
  const { app, BrowserWindow } = electron;
  app.disableHardwareAcceleration();
  app.on('window-all-closed', () => { /* não sair entre um tamanho e outro */ });
  app.whenReady().then(async () => {
    const tmp = path.join(app.getPath('temp'), 'anao-favicon.html');
    const url = 'file:///' + svgPath.replace(/\\/g, '/');
    for (const size of [32, 180, 192, 512]) {
      fs.writeFileSync(tmp, `<html><body style="margin:0;background:transparent;overflow:hidden"><img src="${url}" width="${size}" height="${size}" style="display:block"></body></html>`);
      const win = new BrowserWindow({ width: size, height: size, useContentSize: true, show: false, frame: false, transparent: true, webPreferences: { offscreen: true } });
      try {
        await win.loadFile(tmp);
        await new Promise(r => setTimeout(r, 400));
        const img = await win.webContents.capturePage({ x: 0, y: 0, width: size, height: size });
        fs.writeFileSync(path.join(root, `img/icon-${size}.png`), img.resize({ width: size, height: size }).toPNG());
        console.log(`img/icon-${size}.png ok`);
      } catch (e) { console.error(size, e.message); }
      win.destroy();
    }
    fs.rmSync(tmp, { force: true });
    app.quit();
  });
}
