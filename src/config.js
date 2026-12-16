'use strict';
// NEXUS — configuração em arquivo, para dotfiles: ~/.config/nexus/config.toml, temas em ~/.config/nexus/themes/*.toml
// e as cores do pywal (~/.cache/wal/colors.json, que wallust e matugen também podem gerar). Tudo é recarregado ao
// salvar. O TOML aceito é o subconjunto que a config usa ([seção], chave = "texto" | número | true/false | [lista]),
// lido por um parser pequeno daqui mesmo; valores inválidos são ignorados, nunca derrubam o app.
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');

const XDG = process.env.XDG_CONFIG_HOME || path.join(os.homedir(), '.config');
const DIR = path.join(XDG, 'nexus');
const THEMES_DIR = path.join(DIR, 'themes');
const CONFIG = path.join(DIR, 'config.toml');
const WAL = path.join(process.env.XDG_CACHE_HOME || path.join(os.homedir(), '.cache'), 'wal', 'colors.json');
const MAX_FILE = 64 * 1024;
const MAX_THEMES = 50;
const HEX = /^#?([0-9a-f]{6})$/i;
const HIDE = new Set(['ip', 'user', 'host', 'processes', 'cwd']);

// ---------- TOML (subconjunto) ----------
function parseValue(raw) {
  const v = raw.trim();
  if (/^".*"$/.test(v)) return v.slice(1, -1).replace(/\\"/g, '"').replace(/\\\\/g, '\\');
  if (/^'.*'$/.test(v)) return v.slice(1, -1);
  if (v === 'true' || v === 'false') return v === 'true';
  if (/^[+-]?\d+(\.\d+)?$/.test(v)) return Number(v);
  if (/^\[.*\]$/.test(v)) {
    const inner = v.slice(1, -1).trim();
    if (!inner) return [];
    return inner.match(/"[^"]*"|'[^']*'|[^,\s]+/g).map(parseValue).filter((x) => x !== undefined);
  }
  return undefined;
}

function parseToml(text) {
  const out = {};
  let sec = out;
  let pending = ''; // lista que continua nas linhas seguintes: key = [ ... ]
  for (const line0 of text.split('\n')) {
    let line = line0.replace(/\s+#.*$|^\s*#.*$/, '').trim(); // comentário (fora de texto entre aspas: simplificação aceita)
    if (pending) {
      pending += ` ${line}`;
      if (!line.includes(']')) continue;
      line = pending;
      pending = '';
    } else if (/=\s*\[[^\]]*$/.test(line)) {
      pending = line;
      continue;
    }
    if (!line) continue;
    const s = line.match(/^\[([A-Za-z0-9_-]+)\]$/);
    if (s) {
      out[s[1]] = out[s[1]] || {};
      sec = out[s[1]];
      continue;
    }
    const kv = line.match(/^([A-Za-z0-9_-]+)\s*=\s*(.+)$/);
    if (!kv) continue;
    const val = parseValue(kv[2]);
    if (val !== undefined) sec[kv[1]] = val;
  }
  return out;
}

function readSmall(file) {
  try {
    const st = fs.statSync(file);
    if (!st.isFile() || st.size > MAX_FILE) return null;
    return fs.readFileSync(file, 'utf8');
  } catch {
    return null;
  }
}

// ---------- Validação ----------
const color = (v) => {
  const m = typeof v === 'string' && v.trim().match(HEX);
  return m ? `#${m[1].toLowerCase()}` : null;
};
const num = (v, min, max, def) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(Math.max(v, min), max) : def);
const str = (v, max, def) => (typeof v === 'string' && v.trim() && v.length <= max ? v.trim() : def);

function readConfig() {
  const t = parseToml(readSmall(CONFIG) || '');
  const a = t.appearance || {};
  const shot = t.shot || {};
  return {
    theme: str(a.theme, 64, null),
    opacity: num(a.opacity, 0.3, 1, 1),
    font: str(a.font, 120, null),
    fontSize: num(a.font_size, 9, 32, null),
    shot: {
      hide: Array.isArray(shot.hide) ? shot.hide.filter((h) => HIDE.has(h)) : ['ip', 'user', 'host'],
      dir: str(shot.dir, 512, null),
    },
  };
}

// tema: text/accent/bg obrigatórios; hud, warn, alert e as 16 cores ANSI opcionais
function themeFrom(obj, id, name) {
  const text = color(obj.text);
  const accent = color(obj.accent);
  const bg = color(obj.bg || obj.background);
  if (!text || !accent || !bg) return null;
  const ansi = Array.isArray(obj.ansi) ? obj.ansi.map(color) : [];
  return {
    id,
    name: str(obj.name, 40, name),
    text,
    accent,
    bg,
    hud: color(obj.hud) || text,
    warn: color(obj.warn),
    alert: color(obj.alert),
    ansi: ansi.length === 16 && ansi.every(Boolean) ? ansi : null,
  };
}

function readThemes() {
  let files = [];
  try {
    files = fs.readdirSync(THEMES_DIR).filter((f) => /^[A-Za-z0-9_.-]+\.toml$/.test(f)).sort().slice(0, MAX_THEMES);
  } catch {
    return [];
  }
  return files.map((f) => {
    const base = f.replace(/\.toml$/, '');
    const text = readSmall(path.join(THEMES_DIR, f));
    return text ? themeFrom(parseToml(text), `user:${base}`, base) : null;
  }).filter(Boolean);
}

// pywal: fundo e texto do "special", destaque = a cor mais saturada e hud = a mais distante dela no círculo
function readWal() {
  let j;
  try {
    j = JSON.parse(readSmall(WAL) || 'null');
  } catch {
    return null;
  }
  const c = j?.colors;
  const sp = j?.special;
  if (!c || !sp) return null;
  const ansi = Array.from({ length: 16 }, (_, i) => color(c[`color${i}`]));
  const bg = color(sp.background);
  const fg = color(sp.foreground);
  if (!bg || !fg || !ansi.every(Boolean)) return null;
  const hsl = (hex) => {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const l = (max + min) / 2;
    const d = max - min;
    const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
    let h = 0;
    if (d) h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    return { h: (h * 60 + 360) % 360, s, l };
  };
  const cands = ansi.slice(1, 7).concat(ansi.slice(9, 15)).map((hex) => ({ hex, ...hsl(hex) })).filter((x) => x.l > 0.25 && x.l < 0.85);
  if (!cands.length) return null;
  const accent = cands.reduce((a, b) => (b.s > a.s ? b : a));
  const dist = (x) => Math.min(Math.abs(x.h - accent.h), 360 - Math.abs(x.h - accent.h));
  const hud = cands.filter((x) => x.hex !== accent.hex).reduce((a, b) => (dist(b) > dist(a) ? b : a), accent);
  return { id: 'wal', name: 'Wallpaper (pywal)', text: fg, accent: accent.hex, hud: hud.hex, bg, warn: null, alert: null, ansi };
}

// Primeira execução: cria a pasta com uma config comentada e um tema de exemplo (nunca sobrescreve).
const DEFAULT_CONFIG = `# NEXUS — configuração. Salve o arquivo e o NEXUS recarrega sozinho.

[appearance]
# tema: tron, cyberpunk, ambar, artico, toxico, synthwave, carmesim, imperial, retro, dos, planta,
# planta-noturna, teletipo, teletipo-kraft, teletipo-carbono, console,
# "wal" (cores do pywal/wallust) ou o nome de um arquivo em themes/ (ex.: "gruvbox")
# theme = "tron"
# opacidade do fundo (0.3 a 1). Abaixo de 1 a janela fica transparente para o blur do compositor
# (vale depois de reabrir o NEXUS).
# opacity = 0.9
# font = "JetBrainsMono Nerd Font"
# font_size = 14

[shot]
# o que o modo print (Ctrl+Shift+S) esconde: ip, user, host, processes, cwd
hide = ["ip", "user", "host"]
# pasta dos prints (padrão: Imagens/nexus)
# dir = "~/Pictures/rice"
`;
const EXAMPLE_THEME = `# Tema de exemplo. Copie, mude as cores e escolha no menu Theme (ou em config.toml).
name = "Gruvbox"
text = "#ebdbb2"     # texto e blocos do HUD
accent = "#fe8019"   # núcleos, moldura, cantos e cursor
hud = "#b8bb26"      # opcional: blocos e abas (padrão: igual ao texto)
bg = "#1d2021"
# warn = "#fabd2f"
# alert = "#fb4934"
ansi = ["#282828", "#cc241d", "#98971a", "#d79921", "#458588", "#b16286", "#689d6a", "#a89984",
        "#928374", "#fb4934", "#b8bb26", "#fabd2f", "#83a598", "#d3869b", "#8ec07c", "#ebdbb2"]
`;
function ensureDefaults() {
  if (fs.existsSync(DIR)) return;
  try {
    fs.mkdirSync(THEMES_DIR, { recursive: true });
    fs.writeFileSync(CONFIG, DEFAULT_CONFIG, { flag: 'wx' });
    fs.writeFileSync(path.join(THEMES_DIR, 'gruvbox.toml'), EXAMPLE_THEME, { flag: 'wx' });
  } catch (err) {
    console.error('[nexus] config: não deu para criar', DIR, err.message);
  }
}

function snapshot() {
  const wal = readWal();
  return { config: readConfig(), themes: readThemes(), wal, dir: DIR };
}

// Observa a pasta da config e a do pywal; ao mudar (com folga para salvamentos em vários passos) avisa a interface.
function setupConfig(ipcMain, send, { create = true, extra = () => ({}) } = {}) {
  if (create) ensureDefaults();
  ipcMain.handle('config:get', () => ({ ...snapshot(), ...extra() }));
  let t = null;
  const changed = () => {
    clearTimeout(t);
    t = setTimeout(() => send('config:changed', { ...snapshot(), ...extra() }), 250);
  };
  const watch = (dir) => {
    try {
      fs.watch(dir, changed);
    } catch { /* sem a pasta: sem recarga automática */ }
  };
  watch(DIR);
  watch(THEMES_DIR);
  try { fs.watch(path.dirname(WAL), changed); } catch { /* sem pywal */ }
  return { read: readConfig };
}

readConfig.defaults = { theme: null, opacity: 1, font: null, fontSize: null, shot: { hide: ['ip', 'user', 'host'], dir: null } };

module.exports = { setupConfig, parseToml, readConfig, readThemes, readWal, themeFrom, DIR };
