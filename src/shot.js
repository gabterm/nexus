'use strict';
// NEXUS — modo print ("rice shot"): captura a janela inteira, cola por cima a página do Web (view nativa, que a
// captura da janela não inclui), salva um PNG em Imagens/nexus (ou no dir da config) e copia para a área de
// transferência. Quem esconde IP, usuário etc. antes da captura é a interface (app.js).
const { app, clipboard, nativeImage, ClipboardItem } = require('electron');
const fs = require('node:fs/promises');
const path = require('node:path');
const os = require('node:os');

const stamp = () => {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`;
};

// destino: dir da config (aceita ~) ou ~/Imagens/nexus; nunca fora da pasta pessoal
function outDir(dir) {
  const home = os.homedir();
  const fallback = path.join(app.getPath('pictures'), 'nexus');
  if (!dir) return fallback;
  const abs = path.resolve(dir.replace(/^~(?=$|\/)/, home));
  return abs === home || abs.startsWith(home + path.sep) ? abs : fallback;
}

// cola a imagem `top` (já do tamanho certo) em `base` na posição x,y (pixels BGRA)
function paste(base, top, x, y) {
  const b = base.getSize();
  const t = top.getSize();
  const bb = Buffer.from(base.toBitmap());
  const tb = top.toBitmap();
  const w = Math.min(t.width, b.width - x);
  for (let row = 0; row < Math.min(t.height, b.height - y); row++) {
    tb.copy(bb, ((y + row) * b.width + x) * 4, row * t.width * 4, (row * t.width + w) * 4);
  }
  return nativeImage.createFromBitmap(bb, { width: b.width, height: b.height });
}

function setupShot(ipcMain, getWin, web, getDir) {
  ipcMain.handle('shot:take', async () => {
    const win = getWin();
    if (!win || win.isDestroyed()) return { error: 'no window' };
    let img = await win.webContents.capturePage();
    const bounds = web.bounds();
    if (bounds) {
      const page = await web.capture().catch(() => null);
      if (page && !page.isEmpty()) {
        const scale = img.getSize().width / win.getContentSize()[0];
        const w = Math.round(bounds.width * scale);
        const h = Math.round(bounds.height * scale);
        img = paste(img, page.resize({ width: w, height: h, quality: 'best' }), Math.round(bounds.x * scale), Math.round(bounds.y * scale));
      }
    }
    const dir = outDir(getDir());
    const file = path.join(dir, `nexus-${stamp()}.png`);
    try {
      await fs.mkdir(dir, { recursive: true });
      await fs.writeFile(file, img.toPNG());
    } catch (err) {
      return { error: `could not save: ${err.code || err.message}` };
    }
    let copied = true;
    try {
      // Electron 45: clipboard assíncrono, com ClipboardItem (o antigo writeImage saiu)
      await clipboard.write([new ClipboardItem({ 'image/png': new Blob([img.toPNG()], { type: 'image/png' }) })]);
    } catch (err) {
      copied = false;
      console.error('[nexus] shot: não copiou para a área de transferência:', err.message);
    }
    return { file: file.replace(os.homedir(), '~'), copied };
  });
}

module.exports = { setupShot, outDir };
