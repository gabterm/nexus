'use strict';
// NEXUS — interface: liga terminal, painéis e teclado aos dados do processo principal.
(function () {
  const $ = (id) => document.getElementById(id);
  const { LineGraph, themeRGB } = window.NexusGraphs;
  const hud = window.NexusHud;

  const THEMES = ['tron', 'cyberpunk', 'ambar', 'artico', 'toxico', 'synthwave', 'carmesim', 'imperial', 'retro', 'dos',
    'planta', 'planta-noturna', 'teletipo', 'teletipo-kraft', 'teletipo-carbono', 'console'];
  const TEXT_STYLE = new Set(['retro', 'dos', 'planta', 'planta-noturna']); // o Teletype usa o layout completo do HUD, no papel
  const THEME_NAMES = {
    tron: 'Tron', cyberpunk: 'Cyberpunk', ambar: 'Amber', artico: 'Arctic', toxico: 'Toxic', synthwave: 'Synthwave',
    carmesim: 'Crimson', imperial: 'Imperial', retro: 'Retro',
    dos: 'DOS', planta: 'Blueprint', 'planta-noturna': 'Blueprint Dark', teletipo: 'Teletype',
    'teletipo-kraft': 'Teletype Kraft', 'teletipo-carbono': 'Teletype Carbon', console: 'Console',
  };
  const ANSI = {
    // cores ANSI do terminal no mesmo tom dessaturado da interface
    tron: ['#0b1418', '#e8727c', '#7fdcaa', '#e8c98a', '#7ab4e8', '#b99ad8', '#7fd8e6', '#aacfd1',
      '#3a5560', '#f0959c', '#a4ecc6', '#f0dcaa', '#a0cbf0', '#d2bdea', '#a8e8f0', '#e6f4f5'],
    cyberpunk: ['#1a1030', '#e8557e', '#78e8a0', '#e8cf6a', '#9a6ee0', '#f05abe', '#5ccfe0', '#cfe8d8',
      '#4a3b6b', '#f07a98', '#a0f2c0', '#f0dc8c', '#b490f0', '#f586d0', '#8ae0ec', '#f2f7f4'],
    ambar: ['#1a1200', '#e07a50', '#c2c86a', '#ebaa55', '#c9a060', '#e09470', '#e8c88a', '#e6c48a',
      '#4d3a10', '#eb9878', '#d6dc8c', '#f0c27a', '#dcb880', '#f0b090', '#f0dcaa', '#f6ead2'],
    artico: ['#0c121c', '#ec8a8a', '#94dcc0', '#f2b070', '#8cbcf0', '#c0a8e8', '#90d8ee', '#c4dcf0',
      '#3a4a62', '#f4a8a8', '#b4ecd6', '#f8c894', '#aed0f6', '#d4c4f2', '#b4e8f6', '#eef6fc'],
    toxico: ['#16121e', '#f07a8a', '#bce872', '#e8dc70', '#9a86f0', '#b67cf4', '#78dcc8', '#dcecc4',
      '#40384e', '#f498a6', '#d0f294', '#f2e894', '#b4a4f6', '#ca9cf8', '#9ce8d8', '#f2f8e8'],
    synthwave: ['#1a1030', '#f0708c', '#7ee8b8', '#f0d080', '#8aa0f8', '#d080f0', '#5ae0ec', '#d8c8f4',
      '#4a3a70', '#f492aa', '#a2f2d0', '#f6e0a0', '#aabcfa', '#e0a2f6', '#8aecf4', '#f2ecfc'],
    carmesim: ['#1a0606', '#ff8a7a', '#a8d08a', '#f0c070', '#a8a0d8', '#e08aa8', '#6cdcc8', '#e8c4c0',
      '#4a2020', '#ffa898', '#c0e0a8', '#f6d496', '#c2bce8', '#eca8c0', '#98ecdc', '#f8e6e4'],
    imperial: ['#0c101e', '#e8806e', '#a8d08c', '#e8c472', '#6e98f8', '#b49ae8', '#7cc8e4', '#e2d4b4',
      '#363e5a', '#f09e8e', '#c0e0a8', '#f2d696', '#94b4fa', '#cab4f2', '#a2dcf0', '#f6eedc'],
    // fósforo âmbar: tudo em tons de âmbar, como no monitor monocromático (vermelho e verde só levemente puxados)
    retro: ['#140c00', '#ff8a4a', '#e0c060', '#ffc040', '#d09040', '#f0a070', '#f0c880', '#ffb84a',
      '#4a3010', '#ffa070', '#f0d888', '#ffd470', '#e8b068', '#ffbc94', '#ffdca4', '#ffe8c0'],
    // DOS: as 16 cores do VGA, só um pouco suavizadas para o fundo azul
    dos: ['#000000', '#c84848', '#48c848', '#c8a048', '#6a6aff', '#c848c8', '#48c8c8', '#d0d0d0',
      '#606060', '#ff7070', '#70ff70', '#ffff70', '#9a9aff', '#ff70ff', '#70ffff', '#ffffff'],
    // planta (azul de cópia heliográfica): tons claros que leem bem sobre o azul
    planta: ['#0a2e5c', '#ff9a8a', '#a8e6b8', '#ffe08a', '#9cc8ff', '#d6b4ff', '#9ef0ff', '#e8f2ff',
      '#4a6c96', '#ffb8ac', '#c4f0d0', '#fff0b4', '#bcdcff', '#e6ccff', '#c0f6ff', '#ffffff'],
    // planta noturna (azul quase preto e cinza claro): cores apagadas, quase em escala de cinza
    'planta-noturna': ['#0b0d1f', '#e08a8a', '#a8c8a8', '#d8d0a0', '#a0b0d8', '#c0a8d0', '#a8c8d0', '#d8d8d8',
      '#3a3d55', '#f0a8a8', '#c4dcc4', '#ece4b8', '#bcc8ec', '#d8c4e4', '#c4dce4', '#f5f5f5'],
    // teletipo (tinta pastel no papel creme): as tintas das seções, fundas o bastante para ler no claro
    teletipo: ['#464261', '#b4637a', '#3f7f63', '#b87a1c', '#286983', '#907aa9', '#3f8592', '#797593',
      '#9893a5', '#c97b91', '#56967a', '#d08c26', '#3a7fa0', '#a48fbd', '#56949f', '#575279'],
    // teletipo kraft (papel pardo): as mesmas tintas, um tom mais fundas
    'teletipo-kraft': ['#3a2f38', '#963e58', '#2f6a54', '#8a5410', '#1e546c', '#6c528c', '#2a6a74', '#5a4a52',
      '#7a6a70', '#ac4c68', '#3a7c62', '#a06418', '#286a86', '#7e64a0', '#347c88', '#42343e'],
    // console (tela inicial de videogame): cores vivas e claras sobre o azul-noite
    console: ['#1a2440', '#ff6b81', '#3ddc97', '#ffc44d', '#4da3ff', '#a78bfa', '#38d6e0', '#dfe7ff',
      '#4a5a80', '#ff8fa0', '#6fe8b4', '#ffd57a', '#7fbcff', '#c2abff', '#6fe4ec', '#ffffff'],
    // teletipo carbono (papel-carbono): tintas claras sobre o escuro
    'teletipo-carbono': ['#26233a', '#eb6f92', '#8cc4aa', '#f6c177', '#31748f', '#c4a7e7', '#9ccfd8', '#e0def4',
      '#6e6a86', '#f08aa8', '#a8d8c0', '#f8d29a', '#4a90b0', '#d4bef0', '#b8e0e8', '#ffffff'],
  };
  const ANSI_KEYS = ['black', 'red', 'green', 'yellow', 'blue', 'magenta', 'cyan', 'white',
    'brightBlack', 'brightRed', 'brightGreen', 'brightYellow', 'brightBlue', 'brightMagenta', 'brightCyan', 'brightWhite'];

  // Temas vindos de arquivo (config.js): os de ~/.config/nexus/themes ('user:<nome>') e o do pywal ('wal').
  // Os embutidos vêm do CSS por data-theme; os de arquivo entram como variáveis CSS na raiz.
  const custom = new Map();
  let cfg = null; // config.toml já validado
  const VARS = ['--rgb', '--accent-rgb', '--hud-rgb', '--bg', '--warn-rgb', '--alert-rgb', '--sig-rgb'];
  const hexRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)).join(', ');
  const themeName = (t) => THEME_NAMES[t] || custom.get(t)?.name || t;
  const known = (t) => THEMES.includes(t) || custom.has(t);
  const ansiFor = (t) => custom.get(t)?.ansi || ANSI[t] || ANSI.tron;
  // nome na config.toml → id: embutido, "wal" ou arquivo de themes/
  const fromConfig = (n) => (!n ? null : THEMES.includes(n) || n === 'wal' ? n : `user:${n}`);
  function themeVars(el, c) {
    el.style.setProperty('--rgb', hexRgb(c.text));
    el.style.setProperty('--accent-rgb', hexRgb(c.accent));
    el.style.setProperty('--hud-rgb', hexRgb(c.hud));
    el.style.setProperty('--bg', c.bg);
    for (const [k, v] of [['--warn-rgb', c.warn], ['--alert-rgb', c.alert], ['--sig-rgb', c.warn]]) {
      if (v) el.style.setProperty(k, hexRgb(v)); else el.style.removeProperty(k);
    }
  }
  function applyTheme(t) {
    const root = document.documentElement;
    const c = custom.get(t);
    if (c) themeVars(root, c);
    else VARS.forEach((k) => root.style.removeProperty(k));
    // temas de "modo texto" trocam o estilo inteiro (molduras de caixa, barras em texto, etiquetas): style.css
    root.dataset.style = TEXT_STYLE.has(t) ? 'texto' : '';
    root.dataset.theme = c ? t.replace(':', '-') : t; // muda o atributo: quem observa o tema (globo) relê as cores
    applyPageBg();
  }
  // fundo translúcido (opacity < 1 na config, janela criada transparente): o compositor faz o blur por trás
  function applyPageBg() {
    const root = document.documentElement;
    const op = cfg?.transparent ? cfg.opacity : 1;
    root.classList.toggle('translucent', op < 1);
    if (op < 1) {
      const bg = getComputedStyle(root).getPropertyValue('--bg').trim();
      root.style.setProperty('--page-bg', `rgba(${hexRgb(bg)}, ${op})`);
    } else root.style.removeProperty('--page-bg');
  }

  // Tema inicial: o escolhido no menu (salvo) ou o NEXUS_THEME das capturas. Um tema de arquivo só é aplicado quando
  // a config chega; se a config.toml define theme, ela vence.
  let wanted = null;
  try { wanted = localStorage.getItem('nexus.theme'); } catch { /* sem localStorage: fica o padrão */ }
  const forced = new URLSearchParams(location.search).get('theme'); // NEXUS_THEME
  const FORCED = THEMES.includes(forced);
  if (FORCED) wanted = forced;
  let theme = THEMES.includes(wanted) ? wanted : 'tron';
  document.documentElement.dataset.theme = theme;

  const sound = window.NexusSound;
  const SNAPSHOT = new URLSearchParams(location.search).has('snapshot');
  if (SNAPSHOT) document.documentElement.classList.add('snapshot');
  // Reinicia uma animação CSS: tira a classe, força o reflow e põe de novo.
  function replay(el, cls) {
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
  }

  // ---------- Formatação ----------
  const pad = (n) => String(n).padStart(2, '0');
  const MESES = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
  function bytes(n, suffix = '') {
    const u = ['B', 'KB', 'MB', 'GB', 'TB'];
    let i = 0;
    let v = n || 0;
    while (v >= 1024 && i < u.length - 1) { v /= 1024; i++; }
    return `${v.toFixed(v >= 100 || i === 0 ? 0 : 1)} ${u[i]}${suffix}`;
  }
  function duration(sec) {
    const d = Math.floor(sec / 86400);
    const h = Math.floor((sec % 86400) / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = Math.floor(sec % 60);
    return d > 0 ? `${d}d ${pad(h)}:${pad(m)}` : `${h}:${pad(m)}:${pad(s)}`;
  }
  const shellQuote = (s) => `'${s.replace(/'/g, "'\\''")}'`;

  // ---------- Terminal ----------
  // Mistura a cor do tema com o fundo (0..1): texto do terminal menos gritante que a cor pura.
  function soften(rgb, bgHex, amount) {
    const fg = rgb.split(',').map(Number);
    const bg = [1, 3, 5].map((i) => parseInt(bgHex.slice(i, i + 2), 16));
    const mix = fg.map((c, i) => Math.round(c * amount + bg[i] * (1 - amount)));
    return `rgb(${mix.join(',')})`;
  }
  function termTheme() {
    const rgb = themeRGB();
    const acc = themeRGB('--accent-rgb');
    const bg = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim();
    const t = {
      background: bg,
      foreground: soften(rgb, bg, 0.86),
      cursor: `rgb(${acc})`,
      cursorAccent: bg,
      selectionBackground: `rgba(${rgb},0.3)`,
    };
    ansiFor(theme).forEach((c, i) => { t[ANSI_KEYS[i]] = c; });
    // fundo transparente (o fundo fica na moldura): assim o brilho do CSS pega em cada letra, não na caixa toda
    t.background = 'rgba(0,0,0,0)';
    return t;
  }

  const term = new window.Terminal({
    fontFamily: '"MesloLGS NF", "JetBrains Mono", monospace',
    fontSize: 14,
    lineHeight: 1.15,
    cursorBlink: true,
    cursorStyle: 'block',
    scrollback: 10000,
    allowProposedApi: false,
    allowTransparency: true, // fundo translúcido (opacity na config)
    theme: termTheme(),
  });
  const fit = new window.FitAddon.FitAddon();
  term.loadAddon(fit);
  // aba do shell no hub do centro (hub.js); esconder é só CSS, o processo segue rodando
  const hub = window.NexusHub;
  let shellTitle = '';
  hub.register('shell', {
    label: () => ['Terminal', shellTitle],
    get title() { return shellTitle || 'Main shell'; },
    show: (on) => { if (on && term.element) requestAnimationFrame(() => fit.fit()); },
    focus: () => term.focus(),
    close: () => {},
  });

  // Ctrl+Shift+C / Ctrl+Shift+V copiam e colam, como no GNOME Terminal
  term.attachCustomKeyEventHandler((e) => {
    if (e.type !== 'keydown' || !e.ctrlKey || !e.shiftKey) return true;
    if (e.code === 'KeyC') {
      const sel = term.getSelection();
      if (sel) navigator.clipboard.writeText(sel).catch(() => {});
      return false;
    }
    if (e.code === 'KeyV') {
      navigator.clipboard.readText().then((txt) => term.paste(txt)).catch(() => {});
      return false;
    }
    return true;
  });

  function startTerminal() {
    term.open($('terminal'));
    try {
      const webgl = new window.WebglAddon.WebglAddon();
      webgl.onContextLoss(() => webgl.dispose());
      term.loadAddon(webgl);
    } catch { /* sem WebGL: usa o renderizador padrão */ }
    fit.fit();
    window.nexus.onData((d) => {
      termBytes += d.length;
      term.write(d);
    });
    term.onData((d) => window.nexus.write(d));
    term.onResize(({ cols, rows }) => window.nexus.resize(cols, rows));
    term.onBell(() => sound.play('bell'));
    term.onTitleChange((t) => {
      shellTitle = t || '';
      hub.refresh();
    });
    const showSize = () => { $('term-size').textContent = `${term.cols}×${term.rows}`; };
    term.onResize(showSize);
    showSize();
    window.nexus.spawn(term.cols, term.rows);
    // escondido (outra aba do hub na frente): não redimensiona, senão o shell iria para 1 linha
    new ResizeObserver(() => { if ($('terminal').offsetWidth) fit.fit(); }).observe($('terminal'));
    hub.focus();
  }
  document.addEventListener('mouseup', (e) => {
    if (e.target instanceof Element && e.target.closest('#web, #globe')) return; // navegador e globo cuidam do foco
    if (!window.getSelection()?.toString()) hub.focus();
  });

  // ---------- Som de digitação ----------
  window.addEventListener('keydown', (e) => {
    if (e.repeat || e.ctrlKey || e.metaKey) return;
    if (e.key === 'Enter') sound.play('enter');
    else if (e.key === ' ') sound.play('space');
    else if (e.key === 'Backspace' || e.key === 'Delete') sound.play('back');
    else if (e.key.length === 1 || e.key === 'Tab') sound.play('key');
  }, true);

  // Tique ao passar o mouse em botões e arquivos (só ao entrar num elemento novo).
  let hovered = null;
  document.addEventListener('pointerover', (e) => {
    const el = e.target instanceof Element ? e.target.closest('button:not(:disabled), .file') : null;
    if (el && el !== hovered) sound.play('hover');
    hovered = el;
  });

  // ---------- Relógio ----------
  function clock() {
    const d = new Date();
    // segundos num span à parte: o tema Console mostra só hora e minuto, como a tela inicial de um videogame
    const sec = document.createElement('span');
    sec.className = 'clock-s';
    sec.textContent = `:${pad(d.getSeconds())}`;
    $('clock').replaceChildren(`${pad(d.getHours())}:${pad(d.getMinutes())}`, sec);
    $('year').textContent = d.getFullYear();
    $('date').textContent = `${pad(d.getDate())} ${MESES[d.getMonth()]}`;
  }
  clock();
  setInterval(clock, 1000);

  // ---------- Modo econômico ----------
  // Janela sem foco há mais de 1 min: as rotações de enfeite param (os dados seguem atualizando). O foco vem do
  // processo principal: clicar na página do Web não conta como sair da janela.
  let ecoTimer = null;
  window.nexus.onFocus((on) => {
    clearTimeout(ecoTimer);
    if (on) document.documentElement.classList.remove('eco');
    else ecoTimer = setTimeout(() => document.documentElement.classList.add('eco'), 60 * 1000);
  });

  // ---------- Peças do HUD (núcleos, faixas de blocos, planta e moldura) ----------
  hud.planta($('planta'));
  hud.moldura($('term-moldura'), $('term-frame'));
  const cpuCore = hud.nucleo($('cpu-core'), { rotulo: 'CPU' });
  const memSeg = hud.faixa($('mem-seg'), 30);
  const swapSeg = hud.faixa($('swap-seg'), 30);
  const mountSeg = hud.faixa($('mount-seg'), 40);
  const termAtv = hud.faixa($('term-atv'), 12);
  // atividade do terminal: bytes recebidos do shell, com decaimento (escala log: 10 B a 100 KB)
  let termBytes = 0;
  let termLevel = 0;
  setInterval(() => {
    const now = termBytes ? Math.min(1, Math.log10(termBytes + 1) / 5) : 0;
    termBytes = 0;
    termLevel = Math.max(now, termLevel * 0.6);
    termAtv(termLevel < 0.03 ? 0 : termLevel);
  }, 200);

  // Cor por faixa: normal, atenção e crítico (temperatura, memória, disco).
  function level(el, value, warn, crit) {
    el.classList.toggle('lv-warn', value >= warn && value < crit);
    el.classList.toggle('lv-crit', value >= crit);
  }

  // ---------- CPU ----------
  // 60 s de histórico em área, com escala; barras por núcleo; médias de 1, 5 e 15 min
  const cpuGraph = new LineGraph($('cpu-graph'), { series: 1, max: 100, size: 60, area: true, yLabels: true });
  const CPU_HISTORY = 15 * 60; // 15 min de amostras de 1 s para as médias
  const cpuHistory = [];
  if (SNAPSHOT) { // capturas do README: histórico fictício e suave, para os gráficos não saírem vazios
    cpuGraph.data[0] = cpuGraph.data[0].map((_, i) => 28 + 14 * Math.sin(i / 6) + 6 * Math.sin(i / 2.3));
    for (let i = 0; i < CPU_HISTORY; i++) cpuHistory.push(24 + 10 * Math.sin(i / 40));
  }
  const average = (arr) => arr.reduce((x, y) => x + y, 0) / arr.length;
  function cpuAverages() {
    // até a janela encher, a média usa o que tem e o rótulo ganha "~"
    [[1, 'cpu-1'], [5, 'cpu-5'], [15, 'cpu-15']].forEach(([min, id]) => {
      const n = min * 60;
      const part = cpuHistory.slice(-n);
      $(id).textContent = part.length ? `${part.length < n ? '~' : ''}${average(part).toFixed(0)}%` : '—';
    });
  }
  const coreBars = [];
  function ensureCoreBars(n) {
    if (coreBars.length === n) return;
    const box = $('core-bars');
    box.replaceChildren();
    coreBars.length = 0;
    for (let i = 0; i < n; i++) {
      const col = document.createElement('div');
      col.className = 'core';
      const stack = document.createElement('div');
      stack.className = 'core-stack';
      col.append(stack);
      col.title = `Core ${i + 1}`;
      box.append(col);
      coreBars.push({ col, set: hud.faixa(stack, 8) });
    }
  }

  window.NexusGlobeView = new window.NexusGlobe($('globe')); // referência para scripts de captura e testes

  // ---------- Dados fixos ----------
  // "CoffeeLake-S GT2 [UHD Graphics 630]" → "UHD Graphics 630"
  const gpuName = (g) => (g.model.match(/\[([^\]]+)\]/)?.[1] || g.model).trim();
  let gpuStatic = null;
  window.nexus.staticInfo().then((info) => {
    $('cpu-model').textContent = info.cpu;
    $('cpu-model').title = `${info.cpu} · ${info.cores} cores`;
    $('host').textContent = `${info.user}@${info.hostname} · ${info.distro} · kernel ${info.kernel}`;
    ensureCoreBars(info.cores);
    gpuStatic = info.gpus[0] || null;
    $('gpu-model').textContent = gpuStatic ? `GPU ${gpuName(gpuStatic)}` : 'no GPU detected';
    $('gpu-model').title = gpuStatic ? `${gpuStatic.vendor} ${gpuStatic.model}` : '';
    renderGpu(null);
  }).catch(() => {});

  function renderGpu(live) {
    if (!gpuStatic) {
      $('gpu-info').textContent = '—';
      return;
    }
    const vram = gpuStatic.vram ? `${gpuStatic.vram >= 1024 ? `${(gpuStatic.vram / 1024).toFixed(0)} GB` : `${gpuStatic.vram} MB`} VRAM` : '';
    if (live && Number.isFinite(live.util)) {
      const parts = [`load ${Math.round(live.util)}%`];
      if (Number.isFinite(live.temp)) parts.push(`${Math.round(live.temp)}°C`);
      if (live.memUsed && live.memTotal) parts.push(`${(live.memUsed / 1024).toFixed(1)}/${(live.memTotal / 1024).toFixed(0)} GB`);
      $('gpu-info').textContent = parts.join(' · ');
    } else {
      // Intel/AMD não expõem uso sem root
      $('gpu-info').textContent = [vram, 'load n/a'].filter(Boolean).join(' · ');
      $('gpu-info').title = "This GPU's driver doesn't report load without root permission";
    }
  }

  // ---------- Tick rápido (1 s) ----------
  window.nexus.onTick((t) => {
    cpuGraph.push(t.load);
    cpuHistory.push(t.load);
    if (cpuHistory.length > CPU_HISTORY) cpuHistory.shift();
    cpuAverages();
    $('cpu-avgs').title = `System load (load average 1/5/15 min): ${t.loadavg.map((v) => v.toFixed(2)).join(' / ')}`;
    cpuCore.set(t.load / 100);
    cpuCore.valor(`${t.load.toFixed(0)}%`);
    $('cpu-txt').textContent = `${t.load.toFixed(0)}%`;
    cpuCore.sinal(t.temp >= 70);
    $('cpu-freq').textContent = Number.isFinite(t.ghz) && t.ghz > 0 ? `${t.ghz.toFixed(2)} GHz` : '—';
    ensureCoreBars(t.cores.length);
    t.cores.forEach((v, i) => {
      coreBars[i].set(v / 100);
      coreBars[i].col.classList.toggle('hot', v >= 90);
    });
    $('temp').textContent = t.temp ? `${t.temp.toFixed(0)}°C` : '--°C';
    level($('temp'), t.temp || 0, 70, 85);
    $('uptime').textContent = duration(t.uptime);

    const ratio = t.memUsed / t.memTotal;
    memSeg(ratio);
    swapSeg(t.swapTotal ? t.swapUsed / t.swapTotal : 0);
    $('mem-pct').textContent = `${Math.round(ratio * 100)}%`;
    level($('mem-pct'), ratio * 100, 75, 90);
    $('mem-used').textContent = bytes(t.memUsed);
    $('mem-avail').textContent = bytes(t.memAvailable);
    $('mem-total').textContent = bytes(t.memTotal);
    $('swap-text').textContent = bytes(t.swapUsed);

    if (t.net) {
      // tráfego: uma linha no Network status (o painel com gráfico deu lugar ao globo); total desde o boot na dica
      $('rx').textContent = bytes(t.net.rx, '/s');
      $('tx').textContent = bytes(t.net.tx, '/s');
      $('traffic').title = `Total since boot ↓ ${bytes(t.net.rxTotal)} · ↑ ${bytes(t.net.txTotal)}`;
    }
    alerts({ cpu: t.load >= 90, temp: t.temp >= 85, mem: ratio >= 0.9 });
    $('power').textContent = t.battery
      ? `${Math.round(t.battery.percent)}%${t.battery.charging ? ' ⚡' : ''}`
      : 'AC';
  });

  // ---------- Avisos (toasts) ----------
  // tom: 'info' | 'ok' | 'warn' | 'crit'. Texto sempre por textContent. Até 3 na tela; somem em 6 s.
  const TOAST_ICON = { info: 'i', ok: '✓', warn: '!', crit: '!' };
  function toast(tone, title, text) {
    const box = $('toasts');
    const el = document.createElement('div');
    el.className = `toast ${tone}`;
    const icon = document.createElement('i');
    icon.textContent = TOAST_ICON[tone] || 'i';
    const t = document.createElement('b');
    t.textContent = title;
    const d = document.createElement('span');
    d.textContent = text;
    el.append(icon, t, d);
    box.prepend(el);
    if (tone === 'warn') sound.play('warn');
    else if (tone !== 'crit') sound.play('notify'); // o crítico já toca o 'alert'
    while (box.children.length > 3) box.lastElementChild.remove();
    setTimeout(() => {
      el.classList.add('leaving');
      el.addEventListener('animationend', () => el.remove(), { once: true });
      setTimeout(() => el.remove(), 600); // sem animação (reduzir movimento): remove assim mesmo
    }, 6000);
  }
  window.NexusToast = toast;

  // Alerta: painel pulsa e toca um aviso (no máximo uma vez por minuto para cada tipo).
  const ALERT_BLOCKS = { cpu: $('cpu-graph').closest('.block'), temp: $('temp'), mem: $('mem-seg').closest('.block') };
  const ALERT_TEXT = {
    cpu: ['CPU maxed out', 'Usage above 90%.'],
    temp: ['High temperature', 'Processor above 85 °C.'],
    mem: ['Memory almost full', 'Over 90% of RAM in use.'],
  };
  const lastAlert = {};
  function alerts(state) {
    if (SNAPSHOT) return; // capturas de tela ficam sem alerta
    for (const [kind, on] of Object.entries(state)) {
      ALERT_BLOCKS[kind].classList.toggle('alert', on);
      if (on && Date.now() - (lastAlert[kind] || 0) > 60000) {
        lastAlert[kind] = Date.now();
        sound.play('alert');
        toast('crit', ...ALERT_TEXT[kind]);
      }
    }
  }

  // ---------- Tick lento (3 s) ----------
  const ms = (v) => (!Number.isFinite(v) || v < 0 ? '—' : v < 1 ? '<1 ms' : `${Math.round(v)} ms`);
  function renderDisks(disks) {
    const box = $('disks');
    if (!disks.length) {
      box.textContent = 'No disks found';
      return;
    }
    box.replaceChildren(...disks.map((d) => {
      const row = document.createElement('div');
      row.className = 'disk';
      const name = document.createElement('span');
      name.className = 'num';
      name.textContent = d.mount;
      const detail = document.createElement('small');
      detail.className = 'dim';
      detail.textContent = `${bytes(d.used)} of ${bytes(d.size)}`;
      const pct = document.createElement('b');
      pct.className = 'num';
      pct.textContent = `${Math.round(d.use)}%`;
      level(pct, d.use, 80, 95);
      const bar = document.createElement('div');
      bar.className = 'seg fino';
      hud.faixa(bar, 40)(d.use / 100);
      level(bar, d.use, 80, 95);
      row.append(name, detail, pct, bar);
      return row;
    }));
  }

  let wasOnline = null;
  window.nexus.onSlow((s) => {
    $('tasks').textContent = s.tasks;
    const body = $('procs');
    body.replaceChildren(...s.top.map((p) => {
      const tr = document.createElement('tr');
      [p.pid, p.name, `${p.cpu.toFixed(1)}%`, `${p.mem.toFixed(1)}%`].forEach((v, i) => {
        const td = document.createElement('td');
        if (i === 2) { // cpu: 5 blocos (20% cada) e o valor
          const mini = document.createElement('span');
          mini.className = 'mini';
          hud.faixa(mini, 5)(p.cpu / 100);
          td.append(mini, v);
        } else {
          td.textContent = v;
        }
        tr.append(td);
      });
      return tr;
    }));

    const n = s.net;
    if (wasOnline !== null && wasOnline !== n.online && !SNAPSHOT) {
      if (n.online) toast('ok', 'Network connected', `${n.conn} · ${n.ip4}`);
      else toast('warn', 'Network disconnected', 'No IPv4 address on the main interface.');
    }
    wasOnline = n.online;
    $('net-state').textContent = n.online ? 'Online' : 'Offline';
    $('net-state').classList.toggle('lv-crit', !n.online);
    $('net-conn').textContent = n.conn;
    $('iface').textContent = n.iface;
    $('ip4').textContent = n.ip4;
    $('ip6').textContent = n.ip6 ? `${n.ip6}${n.ip6.toLowerCase().startsWith('fe80') ? ' (local)' : ''}` : '—';
    $('gw').textContent = n.gw || '—';
    $('dns').textContent = n.dns.length ? n.dns.join(' · ') : '—';
    $('ping').textContent = ms(n.ping);
    $('loss').textContent = Number.isFinite(n.loss) ? `${n.loss.toFixed(0)}%` : '—';
    level($('loss'), n.loss || 0, 1, 10);

    renderDisks(s.disks);
    renderGpu(s.gpu);
    // rodapé: o disco da pasta atual só quando não é o "/" (que o painel Armazenamento já mostra), ex.: um pendrive
    const other = Boolean(s.mount && s.mount.mount !== '/');
    $('mount-text').hidden = !other;
    $('mount-seg').hidden = !other;
    if (other) {
      $('mount-text').textContent = `Disk ${s.mount.mount}: ${Math.round(s.mount.use)}% used`;
      mountSeg(s.mount.use / 100);
    }
  });

  // ---------- Arquivos ----------
  const ICON_DIR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 5a2 2 0 0 1 2-2h5l2 2h9a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2z"/></svg>';
  const ICON_FILE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 2h9l5 5v13a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zm8 1.5V8h4.5z"/></svg>';
  // Tipo pela extensão: escolhe o ícone (folha com uma marca recortada) e o nome no rodapé do painel.
  const KINDS = {
    code: { label: 'code', mark: '<path class="mk-s" d="M9.5 12l-2.5 3 2.5 3M14.5 12l2.5 3-2.5 3"/>',
      ext: 'js mjs cjs ts tsx jsx py sh bash zsh fish json html htm css scss c h cpp hpp go rs java kt rb php lua toml yaml yml xml sql vue svelte' },
    image: { label: 'image', mark: '<path class="mk" d="M6 19l3.5-4.5 2.5 3 2-2.5 4 4z"/><circle class="mk" cx="15.5" cy="12" r="1.6"/>',
      ext: 'png jpg jpeg gif webp svg bmp ico avif tif tiff' },
    pdf: { label: 'PDF', mark: '<path class="mk" d="M5 14h14v5H5z"/>', ext: 'pdf' },
    text: { label: 'text', mark: '<path class="mk-s" d="M7 12h10M7 15h10M7 18h6"/>', ext: 'md txt rst log csv tsv ini conf cfg env' },
    archive: { label: 'archive', mark: '<path class="mk-s" d="M10 3v2h2v2h-2v2h2v2h-2v2"/>',
      ext: 'zip tar gz tgz xz bz2 zst 7z rar deb rpm appimage' },
    audio: { label: 'audio', mark: '<path class="mk" d="M13 11v5.2a2.2 2.2 0 1 1-1.4-2V11z"/><path class="mk-s" d="M13 11.5l3-1"/>',
      ext: 'mp3 flac ogg oga wav m4a opus aac' },
    video: { label: 'video', mark: '<path class="mk" d="M9.5 11.5v7l6-3.5z"/>', ext: 'mp4 mkv webm avi mov m4v' },
  };
  const EXT_KIND = {};
  for (const [k, v] of Object.entries(KINDS)) for (const e of v.ext.split(' ')) EXT_KIND[e] = k;
  const kindOf = (name) => EXT_KIND[(name.match(/\.([^.]+)$/)?.[1] || '').toLowerCase()] || null;
  const fileIcon = (name) => {
    const k = kindOf(name);
    return k ? ICON_FILE.replace('</svg>', `${KINDS[k].mark}</svg>`) : ICON_FILE;
  };
  const ICON_UP = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4l7 7h-4v9H9v-9H5z"/></svg>';

  function fileButton(name, kind, onClick) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `file ${kind}`;
    btn.title = kind === 'file' ? `${name}\nClick: open · Shift+click: paste the name into the prompt` : name;
    btn.innerHTML = kind === 'up' ? ICON_UP : kind === 'dir' ? ICON_DIR : fileIcon(name); // SVG fixo; o nome só escolhe qual
    // etiqueta em texto no lugar do ícone (tema Retro): <dir>, <..> ou a extensão
    const ext = (name.match(/\.([^.]{1,4})$/)?.[1] || '').toLowerCase();
    btn.dataset.tag = kind === 'up' ? '<..>' : kind === 'dir' ? '<dir>' : `<${ext || 'file'}>`;
    if (kind === 'file') btn.dataset.kind = kindOf(name) || 'plain'; // o Teletype pinta cada tipo com uma tinta
    const label = document.createElement('span');
    label.textContent = name;
    btn.append(label);
    btn.addEventListener('mousedown', (e) => e.preventDefault());
    if (kind !== 'up') {
      btn.addEventListener('pointerenter', () => showInfo(name));
      btn.addEventListener('pointerleave', () => showInfo(null));
    }
    btn.addEventListener('click', (e) => {
      if (kind === 'file') sound.play('select'); // pasta troca a lista e já toca 'files'
      onClick(e);
    });
    return btn;
  }

  // ---------- Rodapé do painel de arquivos ----------
  // Sem nada sob o mouse: resumo da pasta. Com um arquivo: tipo, tamanho e data (pedidos ao processo principal).
  const infoEl = $('files-info');
  let summary = '';
  let infoTimer = null;
  let infoFor = null;
  const fmtSize = (n) => {
    const u = ['B', 'KB', 'MB', 'GB', 'TB'];
    let i = 0;
    let v = n;
    while (v >= 1024 && i < u.length - 1) { v /= 1024; i++; }
    return `${v.toLocaleString('en-US', { maximumFractionDigits: v >= 100 || i === 0 ? 0 : 1 })} ${u[i]}`;
  };
  const fmtWhen = (ms) => new Date(ms).toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  function showInfo(name) {
    clearTimeout(infoTimer);
    infoFor = name;
    if (!name) {
      infoEl.textContent = summary;
      return;
    }
    infoTimer = setTimeout(async () => {
      const i = await window.nexus.fileInfo(name).catch(() => null);
      if (infoFor !== name) return; // o mouse já saiu
      const parts = [name];
      if (i?.dir) parts.push('folder', `${i.count} ${i.count === 1 ? 'item' : 'items'}`);
      else if (i) parts.push(KINDS[kindOf(name)]?.label || 'file', fmtSize(i.size));
      if (i) parts.push(`modified ${fmtWhen(i.mtime)}`);
      infoEl.textContent = parts.join(' · ');
    }, 120);
  }

  let lastFilesCwd = null;
  window.nexus.onFiles((f) => {
    const changed = f.cwd !== lastFilesCwd;
    lastFilesCwd = f.cwd;
    const shown = f.cwd.startsWith(f.home) ? `~${f.cwd.slice(f.home.length)}` : f.cwd;
    $('cwd').textContent = shown || '~';
    const box = $('files');
    const nodes = [];
    if (f.cwd !== '/') {
      // \x15 limpa a linha digitada antes do cd
      nodes.push(fileButton('..', 'up', () => window.nexus.write('\x15cd ..\r')));
    }
    for (const it of f.items) {
      nodes.push(fileButton(it.name, it.dir ? 'dir' : 'file', (e) => {
        if (it.dir) window.nexus.write(`\x15cd -- ${shellQuote(it.name)}\r`);
        else if (e.shiftKey || !window.NexusViewer) window.nexus.write(`${shellQuote(it.name)} `); // Shift: cola o nome
        else window.NexusViewer.open(it.name); // arquivo: abre no visualizador
        hub.focus();
      }));
    }
    if (f.error) {
      const p = document.createElement('div');
      p.className = 'empty';
      p.textContent = `No access to this folder (${f.error})`;
      nodes.push(p);
    } else if (f.total > f.items.length) {
      const p = document.createElement('div');
      p.className = 'empty';
      p.textContent = `… and ${f.total - f.items.length} more items`;
      nodes.push(p);
    }
    nodes.forEach((n, i) => n.style.setProperty('--i', Math.min(i, 30)));
    box.replaceChildren(...nodes);
    const dirs = f.items.filter((it) => it.dir).length;
    const files = f.items.length - dirs;
    summary = f.error ? '' : `${dirs} ${dirs === 1 ? 'folder' : 'folders'} · ${files} ${files === 1 ? 'file' : 'files'}`
      + (f.total > f.items.length ? ` · ${f.total} in total` : '') + ' · hover an item for details';
    if (!infoFor) infoEl.textContent = summary;
    if (changed) {
      replay(box, 'enter');
      sound.play('files');
    }
  });

  // ---------- Teclado ----------
  function fieldKey(seq) {
    const el = document.activeElement;
    if (!(el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement)) return;
    if (seq === '\x7f') el.value = el.value.slice(0, -1);
    else if (seq === '\r' && el instanceof HTMLTextAreaElement) el.value += '\n';
    else if ([...seq].length === 1 && seq >= ' ') el.value += seq;
  }
  function homeKey(seq) {
    const input = $('hub-web-url');
    if (seq === '\r') $('hub-web-form').requestSubmit();
    else if (seq === '\x7f') input.value = input.value.slice(0, -1);
    else if ([...seq].length === 1 && seq >= ' ') input.value += seq;
  }
  new window.NexusKeyboard($('keyboard'), (seq) => {
    sound.play(seq === '\r' ? 'enter' : seq === ' ' ? 'space' : seq === '\x7f' ? 'back' : 'key');
    if (hub.active() === 'web') window.nexus.web.key(seq); // Web na frente: digita na página
    else if (hub.active() === 'shell') window.nexus.write(seq);
    else if (!hub.active()) homeKey(seq); // tela inicial: digita no endereço do Web
    else fieldKey(seq); // Git/Docker: digita no campo com foco (ex.: mensagem de commit)
    hub.focus();
  });

  // ---------- Tema ----------
  // Menu de temas: uma amostra por tema (fundo, texto e destaque vêm do CSS do próprio tema via data-theme).
  const themeMenu = $('theme-menu');
  function showThemeMenu(on) {
    themeMenu.hidden = !on;
    $('theme-btn').setAttribute('aria-expanded', String(on));
    if (!on) return;
    const items = [...THEMES, ...custom.keys()].map((t) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('role', 'menuitemradio');
      b.setAttribute('aria-checked', String(t === theme));
      if (custom.has(t) && t === [...custom.keys()][0]) b.classList.add('sep'); // divisória antes dos temas de arquivo
      const sw = document.createElement('span');
      sw.className = 'theme-sw';
      if (custom.has(t)) themeVars(sw, custom.get(t)); // cores do arquivo direto na amostra
      else sw.dataset.theme = t;
      sw.setAttribute('aria-hidden', 'true');
      sw.append(document.createElement('i'), document.createElement('i'));
      b.append(sw, themeName(t));
      b.addEventListener('click', () => {
        showThemeMenu(false);
        if (t !== theme) setTheme(t);
        hub.focus();
      });
      return b;
    });
    themeMenu.replaceChildren(...items);
    const r = $('theme-btn').getBoundingClientRect();
    themeMenu.style.left = `${Math.max(8, r.right - themeMenu.offsetWidth)}px`;
    themeMenu.style.bottom = `${window.innerHeight - r.top + 6}px`;
    themeMenu.querySelector('[aria-checked="true"]')?.focus();
  }
  $('theme-btn').addEventListener('click', () => showThemeMenu(themeMenu.hidden));
  document.addEventListener('pointerdown', (e) => {
    if (!themeMenu.hidden && !e.target.closest('#theme-menu, #theme-btn')) showThemeMenu(false);
  });
  themeMenu.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      showThemeMenu(false);
      hub.focus();
    }
  });

  function setTheme(t, { quiet = false } = {}) {
    theme = known(t) ? t : 'tron';
    applyTheme(theme);
    try { localStorage.setItem('nexus.theme', theme); } catch { /* ignora */ }
    term.options.theme = termTheme();
    applyTermFont();
    $('theme-btn').textContent = `Theme: ${themeName(theme)}`;
    if (quiet) return;
    replay($('ui'), 'glitch');
    sound.play('theme');
    hub.focus();
  }

  // ---------- Modo print ("rice shot") ----------
  // Esconde o que a config pede (IP, usuário/máquina, processos, pasta), tira o print pelo processo principal (PNG +
  // área de transferência) e devolve tudo. O texto do próprio terminal (prompt com usuário@máquina) não é mexido.
  let shooting = false;
  async function takeShot() {
    if (shooting) return;
    shooting = true;
    const hide = new Set(cfg?.shot?.hide || ['ip', 'user', 'host']);
    const saved = [];
    const mask = (el, text) => {
      if (!el) return;
      saved.push([el, el.textContent]);
      el.textContent = text;
    };
    if (hide.has('ip')) ['ip4', 'ip6', 'gw', 'dns'].forEach((id) => mask($(id), '•••'));
    if (hide.has('user') || hide.has('host')) mask($('host'), 'user@nexus');
    if (hide.has('processes')) document.querySelectorAll('#procs td:nth-child(2)').forEach((td) => mask(td, '•••'));
    if (hide.has('cwd')) mask($('cwd'), '~');
    const root = document.documentElement;
    root.classList.add('shooting');
    await new Promise((r) => { requestAnimationFrame(() => requestAnimationFrame(r)); }); // pinta antes de capturar
    const res = await window.nexus.shot().catch(() => ({ error: 'capture failed' }));
    saved.reverse().forEach(([el, text]) => { el.textContent = text; });
    root.classList.remove('shooting');
    shooting = false;
    if (res.error) {
      toast('warn', 'Shot', res.error);
      sound.play('error');
      return;
    }
    const flash = document.createElement('div');
    flash.className = 'shot-flash';
    flash.addEventListener('animationend', () => flash.remove());
    document.body.append(flash);
    sound.play('select');
    toast('ok', 'Shot saved', `${res.file}${res.copied ? ' · copied to the clipboard' : ''}`);
  }
  window.NexusShot = takeShot;
  $('shot-btn').addEventListener('click', () => { takeShot(); hub.focus(); });
  // barra de atalhos do tema DOS: cada botão aciona o botão de verdade do rodapé (só clique: as teclas F ficam
  // para os programas do terminal, como mc e htop)
  document.querySelectorAll('#fkeys button').forEach((b) => b.addEventListener('click', () => $(b.dataset.for)?.click()));

  // ---------- Config em arquivo (~/.config/nexus) ----------
  // Chega na abertura e de novo a cada vez que config.toml, um tema de themes/ ou as cores do pywal mudam.
  const TERM_FONT = '"MesloLGS NF", "JetBrains Mono", monospace';
  // fonte do terminal: a da config; no tema Retro, a de bitmap (VT323, de terminal DEC), maior porque é baixa, com a
  // Meslo atrás para os ícones do prompt. Espera a fonte carregar antes de medir as células.
  function applyTermFont() {
    const base = cfg?.font ? `"${cfg.font.replace(/"/g, '')}", ${TERM_FONT}` : TERM_FONT;
    const size = cfg?.fontSize || 14;
    const retro = theme === 'retro';
    const family = retro ? `"VT323", ${base}` : base;
    const px = retro ? Math.round(size * 1.4) : size;
    const refit = () => {
      if (term.options.fontFamily !== family) term.options.fontFamily = family;
      if (term.options.fontSize !== px) term.options.fontSize = px;
      term.options.fontWeightBold = retro ? 'normal' : 'bold'; // a VT323 não tem negrito: o falso borra as letras
      term.options.letterSpacing = retro ? 2 : 0; // e é colada: um respiro entre as letras para ler bem
      if (term.element && $('terminal').offsetWidth) requestAnimationFrame(() => fit.fit());
    };
    if (retro) document.fonts.load(`${px}px "VT323"`).then(refit, refit);
    else refit();
  }
  function loadConfig(snap, first) {
    if (!snap?.config) return;
    const prev = cfg;
    cfg = { ...snap.config, transparent: Boolean(snap.transparent) };
    custom.clear();
    if (snap.wal) custom.set('wal', snap.wal);
    for (const t of snap.themes || []) custom.set(t.id, t);
    applyTermFont();
    const want = fromConfig(cfg.theme);
    let target = theme;
    if (first) target = FORCED ? theme : (want && known(want) ? want : known(wanted) ? wanted : theme);
    else if (want && known(want) && want !== fromConfig(prev?.theme)) target = want; // mudou o theme na config
    setTheme(target, { quiet: true }); // sempre reaplica: as cores do tema (ou do pywal) podem ter mudado
    if (!first) window.NexusToast?.('info', 'Config', 'reloaded ~/.config/nexus');
  }
  window.nexus.config.get().then((snap) => loadConfig(snap, true)).catch((err) => console.error('[nexus] config:', err));
  window.nexus.config.onChange((snap) => loadConfig(snap, false));
  // scripts de captura (demo, promo) trocam o tema por aqui
  window.NexusTheme = { set: setTheme, next: () => setTheme(THEMES[(THEMES.indexOf(theme) + 1) % THEMES.length]) };
  $('ui').addEventListener('animationend', (e) => {
    if (e.animationName === 'glitch') $('ui').classList.remove('glitch');
  });

  // ---------- Som ----------
  const soundBtn = $('sound-btn');
  function paintSound() {
    soundBtn.textContent = `Sound: ${sound.enabled ? 'on' : 'off'}`;
    soundBtn.setAttribute('aria-pressed', String(sound.enabled));
  }
  soundBtn.addEventListener('click', () => {
    sound.setEnabled(!sound.enabled);
    sound.play('toggle');
    paintSound();
    hub.focus();
  });
  paintSound();
  $('theme-btn').textContent = `Theme: ${themeName(theme)}`;

  // ---------- Abertura ----------
  // 1) CRT ligando  2) ícone traçado  3) nome decodificado  4) slogan + log com barra  5) revelação.
  // ~2,5 s; qualquer tecla ou clique pula. Reduzir movimento: logo parado por meio segundo.
  // Capturas de tela pulam a abertura; a gravação da demo mostra.
  const BOOT = [
    'Initializing telemetry modules ................. OK',
    'Connecting to the system bus ................... OK',
    'Mapping network interfaces ..................... OK',
    'Loading memory matrix .......................... OK',
    'Rendering globe ................................ OK',
    'Opening secure shell ........................... OK',
  ];
  const RECORD = new URLSearchParams(location.search).has('record');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&*<>/\\';
  let introDone = false;
  let stopHum = () => {};

  function finishIntro() {
    if (introDone) return;
    introDone = true;
    window.removeEventListener('keydown', skipIntro, true);
    window.removeEventListener('pointerdown', skipIntro, true);
    $('boot').classList.add('done');
    // depois do esmaecimento a abertura sai da página: invisível, seguia redesenhando os cursores piscando
    setTimeout(() => { $('boot').hidden = true; }, 700);
    $('ui').classList.remove('hidden');
    $('ui').classList.add('scan');
    stopHum();
    sound.play('reveal');
    sound.play('boot');
    if (term.element) { // o terminal já abriu (startTerminal roda no próximo quadro)
      fit.fit();
      hub.focus();
    }
  }
  // a tecla que pula a abertura não vai para o shell
  function skipIntro(e) {
    e.preventDefault();
    e.stopPropagation();
    finishIntro();
  }

  // letras trocando até cada uma travar no lugar, da esquerda para a direita
  async function decode(el, word, ms) {
    const start = performance.now();
    let lastLocked = 0;
    while (!introDone) {
      const t = (performance.now() - start) / ms;
      const locked = Math.min(word.length, Math.floor(t * word.length));
      el.textContent = word.slice(0, locked)
        + [...word.slice(locked)].map(() => GLYPHS[Math.floor(Math.random() * GLYPHS.length)]).join('');
      if (locked > lastLocked) sound.play('lock'); // cada letra que trava faz um clique
      lastLocked = locked;
      if (locked >= word.length) return;
      sound.play('glyph');
      await sleep(40);
    }
  }

  async function typeText(el, text, perChar) {
    for (let k = 1; k <= text.length && !introDone; k++) {
      el.textContent = text.slice(0, k);
      if (text[k - 1] !== ' ') sound.play('type');
      await sleep(perChar);
    }
  }

  async function intro() {
    const box = $('intro');
    const version = await window.nexus.staticInfo().then((i) => i.version).catch(() => '');
    const tag = `Command system${version ? ` · v${version}` : ''}`;
    if (SNAPSHOT && !RECORD) return finishIntro();
    if (reduce) {
      box.classList.add('on');
      $('intro-word').textContent = 'NEXUS';
      $('intro-tag').textContent = tag;
      await sleep(500);
      return finishIntro();
    }
    window.addEventListener('keydown', skipIntro, true);
    window.addEventListener('pointerdown', skipIntro, true);

    $('boot').classList.add('crt');
    sound.play('poweron');
    stopHum = sound.startHum();
    await sleep(450);
    if (introDone) return;
    box.classList.add('on');
    sound.play('scan'); // o ícone sendo traçado
    await sleep(200);
    await decode($('intro-word'), 'NEXUS', 650);
    await typeText($('intro-tag'), tag, 14);
    const log = $('boot-log');
    for (let k = 0; k < BOOT.length && !introDone; k++) {
      log.textContent += `${BOOT[k]}\n`;
      $('intro-bar').style.width = `${((k + 1) / BOOT.length) * 100}%`;
      sound.play('data');
      await sleep(70);
    }
    if (!introDone) sound.play('granted');
    await sleep(220);
    finishIntro();
  }

  // o shell abre já, por trás da abertura
  requestAnimationFrame(startTerminal);
  intro().catch(() => finishIntro());
})();
