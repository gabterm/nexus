'use strict';
// Gera os PNGs do ícone a partir dos SVGs em build/ (npm run icons). Roda no próprio Electron, numa janela fora
// da tela: renderiza cada SVG em 512x512 e reduz para os tamanhos que o Linux usa.
//   build/icon.svg        → 48 a 512 px (e build/icon.png, usado pela janela e pelo electron-builder)
//   build/icon-small.svg  → 16 a 32 px (anel grosso e >_ maior: o desenho completo vira borrão nesses tamanhos)
const { app, BrowserWindow, nativeImage } = require('electron');
const fs = require('node:fs');
const path = require('node:path');

const BUILD = path.join(__dirname, '..', 'build');
const OUT = path.join(BUILD, 'icons');
const SETS = [
  { svg: 'icon.svg', sizes: [48, 64, 128, 256, 512] },
  { svg: 'icon-small.svg', sizes: [16, 24, 32] },
];

app.disableHardwareAcceleration();
app.whenReady().then(async () => {
  const win = new BrowserWindow({ width: 512, height: 512, show: false, transparent: true, frame: false, webPreferences: { offscreen: true } });
  fs.mkdirSync(OUT, { recursive: true });
  for (const { svg, sizes } of SETS) {
    const markup = fs.readFileSync(path.join(BUILD, svg), 'utf8');
    const html = `<html><body style="margin:0;background:transparent">${markup}</body></html>`;
    await win.loadURL(`data:text/html,${encodeURIComponent(html)}`);
    await new Promise((r) => { setTimeout(r, 300); }); // filtros de brilho pintam no quadro seguinte
    const full = await win.webContents.capturePage({ x: 0, y: 0, width: 512, height: 512 });
    for (const s of sizes) {
      const img = s === 512 ? full : nativeImage.createFromBuffer(full.resize({ width: s, height: s, quality: 'best' }).toPNG());
      fs.writeFileSync(path.join(OUT, `${s}x${s}.png`), img.toPNG());
    }
    if (svg === 'icon.svg') fs.writeFileSync(path.join(BUILD, 'icon.png'), full.toPNG());
  }
  console.log(`ícones: ${fs.readdirSync(OUT).sort((a, b) => parseInt(a, 10) - parseInt(b, 10)).join(' ')}`);
  app.quit();
});
