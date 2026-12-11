'use strict';
// Globo da "Global view": continentes reais em pontos e litoral (Natural Earth, em globe-data.js), dia e noite em tempo real (posição do sol
// pela hora UTC), "você está aqui" pelo fuso horário do sistema (nada sai da máquina) e cidades com a hora local.
// Arrastar gira (com inércia), roda dá zoom, duplo clique volta à visão inicial; passar o mouse numa cidade mostra
// a hora de lá e clicar fixa um relógio dela no rodapé do painel (até 4, salvos).
// Leve: trigonometria dos pontos pré-calculada, cada camada em uma chamada de desenho, cores em cache, 20 fps parado
// (10 sem foco) e quadro a quadro só enquanto você mexe.
(function () {
  const { fitCanvas, themeRGB } = window.NexusGraphs;
  const DOT_LEVELS = 4;
  const RAD = Math.PI / 180;
  const MAX_PINS = 4;
  const DOTS = 9000; // pontos na esfera inteira; ~30% caem em terra
  // outras metrópoles, só para as luzes da noite: latitude, longitude
  const LIGHTS = [
    [41.88, -87.63], [29.76, -95.37], [33.45, -112.07], [47.61, -122.33], [25.76, -80.19], [33.75, -84.39],
    [45.5, -73.57], [49.28, -123.12], [39.95, -75.17], [42.36, -71.06], [-22.91, -43.17], [-19.92, -43.94],
    [-15.79, -47.88], [-30.03, -51.23], [-25.43, -49.27], [10.48, -66.9], [-0.18, -78.47], [23.13, -82.38],
    [53.48, -2.24], [55.95, -3.19], [53.35, -6.26], [50.85, 4.35], [48.14, 11.58], [50.11, 8.68], [45.46, 9.19],
    [52.23, 21.01], [50.08, 14.44], [47.5, 19.04], [48.21, 16.37], [59.33, 18.07], [59.91, 10.75], [55.68, 12.57],
    [60.17, 24.94], [44.43, 26.1], [37.98, 23.73], [41.01, 28.98], [50.45, 30.52], [59.94, 30.31], [39.93, 32.86],
    [35.69, 51.39], [33.31, 44.36], [24.71, 46.68], [31.95, 35.93], [19.08, 72.88], [12.97, 77.59], [13.08, 80.27],
    [22.57, 88.36], [23.81, 90.41], [24.86, 67.01], [31.55, 74.34], [13.76, 100.5], [21.03, 105.85], [10.82, 106.63],
    [14.6, 120.98], [31.23, 121.47], [23.13, 113.26], [30.57, 104.07], [34.34, 108.94], [25.03, 121.57],
    [34.69, 135.5], [35.18, 136.91], [43.06, 141.35], [-37.81, 144.96], [-27.47, 153.03], [-31.95, 115.86],
    [-33.92, 18.42], [-1.29, 36.82], [9.03, 38.74], [5.6, -0.19], [14.72, -17.47], [33.57, -7.59], [36.75, 3.06],
    [-4.32, 15.31], [-8.84, 13.23], [15.5, 32.56], [55.03, 82.92], [56.84, 60.6], [43.24, 76.95], [41.3, 69.24],
  ];

  // cidades: nome, fuso IANA, latitude e longitude (graus; leste e norte positivos)
  const CITIES = [
    ['London', 'Europe/London', 51.5, -0.13], ['New York', 'America/New_York', 40.71, -74.0],
    ['São Paulo', 'America/Sao_Paulo', -23.55, -46.63], ['Tokyo', 'Asia/Tokyo', 35.68, 139.69],
    ['Sydney', 'Australia/Sydney', -33.87, 151.21], ['Moscow', 'Europe/Moscow', 55.76, 37.62],
    ['Dubai', 'Asia/Dubai', 25.2, 55.27], ['Delhi', 'Asia/Kolkata', 28.61, 77.21],
    ['Beijing', 'Asia/Shanghai', 39.9, 116.4], ['Los Angeles', 'America/Los_Angeles', 34.05, -118.24],
    ['Lagos', 'Africa/Lagos', 6.52, 3.38], ['Berlin', 'Europe/Berlin', 52.52, 13.4],
    ['Mexico City', 'America/Mexico_City', 19.43, -99.13], ['Buenos Aires', 'America/Argentina/Buenos_Aires', -34.6, -58.38],
    ['Cairo', 'Africa/Cairo', 30.04, 31.24], ['Singapore', 'Asia/Singapore', 1.35, 103.82],
    ['Toronto', 'America/Toronto', 43.65, -79.38], ['Johannesburg', 'Africa/Johannesburg', -26.2, 28.05],
  ];
  // fusos comuns que não são de uma cidade da lista (para o "você está aqui")
  const EXTRA_TZ = {
    'America/Fortaleza': [-3.73, -38.52], 'America/Recife': [-8.05, -34.9], 'America/Bahia': [-12.97, -38.5],
    'America/Manaus': [-3.12, -60.02], 'America/Belem': [-1.46, -48.5], 'America/Cuiaba': [-15.6, -56.1],
    'America/Campo_Grande': [-20.44, -54.65], 'America/Porto_Velho': [-8.76, -63.9], 'America/Rio_Branco': [-9.97, -67.81],
    'America/Noronha': [-3.85, -32.42], 'America/Chicago': [41.88, -87.63], 'America/Denver': [39.74, -104.99],
    'America/Santiago': [-33.45, -70.67], 'America/Bogota': [4.71, -74.07], 'America/Lima': [-12.05, -77.04],
    'Europe/Paris': [48.86, 2.35], 'Europe/Madrid': [40.42, -3.7], 'Europe/Lisbon': [38.72, -9.14],
    'Europe/Rome': [41.9, 12.5], 'Europe/Amsterdam': [52.37, 4.9], 'Asia/Seoul': [37.57, 126.98],
    'Asia/Hong_Kong': [22.32, 114.17], 'Asia/Jakarta': [-6.2, 106.85], 'Pacific/Auckland': [-36.85, 174.76],
  };

  // ponto na esfera com senos/cossenos guardados; `lift` afasta da superfície (arcos)
  const point = (lat, lon, lift = 1) => ({
    lat, lon, cl: Math.cos(lat), sl: Math.sin(lat), co: Math.cos(lon), so: Math.sin(lon), lift,
  });
  // arco de grande círculo entre dois pontos (slerp), levantado no meio
  function arcPoints(a, b, n = 36) {
    const va = [a.cl * a.co, a.cl * a.so, a.sl];
    const vb = [b.cl * b.co, b.cl * b.so, b.sl];
    const d = Math.acos(Math.min(1, Math.max(-1, va[0] * vb[0] + va[1] * vb[1] + va[2] * vb[2])));
    if (d < 1e-3) return [];
    return Array.from({ length: n + 1 }, (_, i) => {
      const f = i / n;
      const k1 = Math.sin((1 - f) * d) / Math.sin(d);
      const k2 = Math.sin(f * d) / Math.sin(d);
      const v = va.map((x, j) => k1 * x + k2 * vb[j]);
      return point(Math.asin(v[2]), Math.atan2(v[1], v[0]), 1 + Math.sin(f * Math.PI) * Math.min(0.25, d * 0.12));
    });
  }
  // ponto sob o sol agora: declinação pela data, longitude pela hora UTC (sem equação do tempo: erro de minutos)
  function sunPoint(now) {
    const start = Date.UTC(now.getUTCFullYear(), 0, 0);
    const day = (now - start) / 86400000;
    const decl = -23.44 * RAD * Math.cos(((2 * Math.PI) / 365) * (day + 10));
    const hours = now.getUTCHours() + now.getUTCMinutes() / 60 + now.getUTCSeconds() / 3600;
    let lon = (12 - hours) * 15 * RAD;
    lon = Math.atan2(Math.sin(lon), Math.cos(lon));
    return point(decl, lon);
  }
  const fmtTime = (tz) => {
    try {
      return new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit' }).format(new Date());
    } catch {
      return '--:--';
    }
  };
  const isDay = (p, sun) => p.cl * sun.cl * Math.cos(p.lon - sun.lon) + p.sl * sun.sl > 0;

  class Globe {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.tilt = 0.38;
      this.zoom = 1;
      this.vrot = 0; // velocidade do arrasto (inércia)
      this.vtilt = 0;
      this.idleUntil = 0; // rotação automática volta depois de um tempo sem mexer
      // continentes reais (Natural Earth): malha uniforme de pontos (espiral de Fibonacci), só os que caem em terra
      const data = window.NexusGlobeData;
      const mask = data ? Uint8Array.from(atob(data.LAND), (ch) => ch.charCodeAt(0)) : null;
      const isLand = (lat, lon) => {
        if (!mask) return Math.sin(lon * 3) * Math.cos(lat * 2.4) + Math.sin(lat * 5 + lon) > 0.15;
        const row = Math.min(179, Math.max(0, Math.floor(90 - lat / RAD)));
        const col = Math.min(359, Math.max(0, Math.floor(lon / RAD + 180)));
        const k = row * 360 + col;
        return (mask[k >> 3] >> (k & 7)) & 1;
      };
      const golden = Math.PI * (3 - Math.sqrt(5));
      this.dots = [];
      for (let i = 0; i < DOTS; i++) {
        const lat = Math.asin(1 - (2 * (i + 0.5)) / DOTS);
        const lon = Math.atan2(Math.sin(i * golden), Math.cos(i * golden));
        if (isLand(lat, lon)) this.dots.push(point(lat, lon));
      }
      // litoral: anéis em quartos de grau, guardados como diferenças
      this.coast = (data?.COAST || []).map((flat) => {
        const pts = [];
        let x = 0;
        let y = 0;
        for (let i = 0; i < flat.length; i += 2) {
          x += flat[i];
          y += flat[i + 1];
          pts.push(point((y / 4) * RAD, (x / 4) * RAD));
        }
        return pts;
      });
      // grade: a cada 30° mais forte, a cada 15° bem fraca; trópicos e círculos polares tracejados
      this.lines = [];
      this.minor = [];
      for (let m = 0; m < 24; m++) {
        const lon = (m / 24) * Math.PI * 2;
        (m % 2 ? this.minor : this.lines).push(Array.from({ length: 49 }, (_, i) => point(-Math.PI / 2 + (i / 48) * Math.PI, lon)));
      }
      for (let k = 1; k < 12; k++) {
        const lat = -Math.PI / 2 + (k / 12) * Math.PI;
        (k % 2 ? this.minor : this.lines).push(Array.from({ length: 73 }, (_, i) => point(lat, (i / 72) * Math.PI * 2)));
      }
      this.special = [23.44, -23.44, 66.56, -66.56].map((d) => Array.from({ length: 73 }, (_, i) => point(d * RAD, (i / 72) * Math.PI * 2)));
      // luzes das cidades no lado da noite
      this.lights = [...CITIES.map((c) => [c[2], c[3]]), ...Object.values(EXTRA_TZ), ...LIGHTS].map(([la, lo]) => point(la * RAD, lo * RAD));

      // cidades e "você está aqui"
      this.cities = CITIES.map(([name, tz, lat, lon], i) => ({ name, tz, ...point(lat * RAD, lon * RAD), phase: i * 1.7 }));
      this.home = this.findHome();
      this.rot = -this.home.lon; // começa olhando para você
      try {
        this.pins = JSON.parse(localStorage.getItem('nexus.globe.pins') || '[]')
          .filter((n) => CITIES.some((c) => c[0] === n)).slice(0, MAX_PINS);
      } catch {
        this.pins = [];
      }
      this.buildArcs();

      this.tip = document.getElementById('globe-tip');
      this.clocksEl = document.getElementById('globe-clocks');
      this.hover = null;
      this.sun = sunPoint(new Date());
      this.dayFlags();
      this.sunAt = 0;
      this.paintClocks();

      this.last = performance.now();
      this.lastDraw = 0;
      this.readColors();
      new MutationObserver(() => this.readColors())
        .observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
      this.size = null;
      new ResizeObserver(() => { this.size = null; }).observe(canvas);
      this.bindInput();
      this.frame = this.frame.bind(this);
      requestAnimationFrame(this.frame);
    }

    // fuso do sistema → cidade (ou coordenada conhecida); senão, longitude estimada pela diferença para o UTC
    findHome() {
      let tz = '';
      try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch { /* sem Intl */ }
      const c = this.cities.find((x) => x.tz === tz);
      if (c) return { ...c, label: `You · ${c.name} time zone`, tz, city: c.name };
      if (EXTRA_TZ[tz]) {
        const [lat, lon] = EXTRA_TZ[tz];
        return { ...point(lat * RAD, lon * RAD), label: `You · ${tz.split('/').pop().replace(/_/g, ' ')} time zone`, tz };
      }
      const lon = -new Date().getTimezoneOffset() / 4;
      return { ...point(20 * RAD, lon * RAD), label: `You · UTC${lon >= 0 ? '+' : ''}${lon / 15} (approx.)`, tz: undefined };
    }

    // arcos de você até as cidades fixadas (ou até 4 grandes centros, se nada estiver fixado)
    buildArcs() {
      const names = this.pins.length ? this.pins : ['London', 'New York', 'Tokyo', 'Sydney'];
      this.arcs = names.map((n) => this.cities.find((c) => c.name === n)).filter(Boolean).map((c) => arcPoints(this.home, c));
    }

    // dia ou noite de cada ponto, trecho de litoral e luz (o sol anda devagar: uma vez por segundo basta)
    dayFlags() {
      this.dotDay = this.dots.map((d) => isDay(d, this.sun));
      this.coastDay = this.coast.map((ring) => ring.map((p) => isDay(p, this.sun)));
      this.lightOn = this.lights.map((p) => !isDay(p, this.sun));
    }

    readColors() {
      const rgb = themeRGB();
      const acc = themeRGB('--accent-rgb');
      const hud = themeRGB('--hud-rgb');
      this.colors = {
        outline: `rgba(${rgb},0.35)`,
        grid: `rgba(${rgb},0.12)`,
        minor: `rgba(${rgb},0.05)`,
        special: `rgba(${hud},0.22)`,
        coast: `rgba(${acc},0.55)`,
        coastNight: `rgba(${acc},0.2)`,
        light: `rgba(${hud},0.9)`,
        lightGlow: `rgba(${hud},0.18)`,
        dots: Array.from({ length: DOT_LEVELS }, (_, i) => `rgba(${rgb},${(0.25 + ((i + 0.5) / DOT_LEVELS) * 0.6).toFixed(2)})`),
        night: Array.from({ length: DOT_LEVELS }, (_, i) => `rgba(${rgb},${(0.06 + ((i + 0.5) / DOT_LEVELS) * 0.16).toFixed(2)})`),
        arc: `rgba(${acc},0.5)`,
        term: `rgba(${hud},0.55)`,
        acc,
        hud,
        rgb,
      };
      this.glow = null;
    }

    // ---------- Mouse e teclado ----------
    bindInput() {
      const cv = this.canvas;
      let drag = null;
      const R0 = () => (this.size ? (Math.min(this.size.w, this.size.h) * 0.46) / this.size.dpr : 100);
      cv.addEventListener('pointerdown', (e) => {
        if (e.button !== 0) return;
        drag = { x: e.clientX, y: e.clientY, t: performance.now(), moved: 0 };
        cv.setPointerCapture(e.pointerId);
        this.vrot = 0;
        this.vtilt = 0;
      });
      cv.addEventListener('pointermove', (e) => {
        if (!drag) {
          this.pick(e);
          return;
        }
        const dx = e.clientX - drag.x;
        const dy = e.clientY - drag.y;
        const now = performance.now();
        const dt = Math.max(now - drag.t, 1) / 1000;
        const k = 1 / (R0() * this.zoom);
        this.rot += dx * k;
        this.tilt = Math.max(-1.3, Math.min(1.3, this.tilt + dy * k));
        this.vrot = (dx * k) / dt;
        this.vtilt = (dy * k) / dt;
        drag = { x: e.clientX, y: e.clientY, t: now, moved: drag.moved + Math.abs(dx) + Math.abs(dy) };
        this.setHover(null);
        this.touch();
        cv.classList.add('dragging');
      });
      const end = (e) => {
        if (!drag) return;
        if (drag.moved < 4) this.click(e); // quase sem arrastar: é um clique
        else if (performance.now() - drag.t > 80) { this.vrot = 0; this.vtilt = 0; } // parou antes de soltar
        drag = null;
        cv.classList.remove('dragging');
        this.touch();
      };
      cv.addEventListener('pointerup', end);
      cv.addEventListener('pointercancel', end);
      cv.addEventListener('pointerleave', () => { if (!drag) this.setHover(null); });
      cv.addEventListener('wheel', (e) => {
        e.preventDefault();
        this.zoom = Math.max(0.7, Math.min(2.4, this.zoom * Math.exp(-e.deltaY * 0.0015)));
        this.touch();
      }, { passive: false });
      cv.addEventListener('dblclick', () => this.reset());
      cv.addEventListener('keydown', (e) => {
        const step = 0.12;
        if (e.key === 'ArrowLeft') this.rot += step;
        else if (e.key === 'ArrowRight') this.rot -= step;
        else if (e.key === 'ArrowUp') this.tilt = Math.min(1.3, this.tilt + step);
        else if (e.key === 'ArrowDown') this.tilt = Math.max(-1.3, this.tilt - step);
        else if (e.key === '+' || e.key === '=') this.zoom = Math.min(2.4, this.zoom * 1.15);
        else if (e.key === '-') this.zoom = Math.max(0.7, this.zoom / 1.15);
        else if (e.key === '0' || e.key === 'Home') this.reset();
        else return;
        e.preventDefault();
        e.stopPropagation();
        this.touch();
      });
    }

    touch() {
      this.idleUntil = performance.now() + 5000;
      this.wake = true;
    }

    reset() {
      this.rot = -this.home.lon;
      this.tilt = 0.38;
      this.zoom = 1;
      this.vrot = 0;
      this.vtilt = 0;
      this.touch();
    }

    // cidade (ou você) mais perto do mouse, do lado da frente
    pick(e) {
      if (!this.projected || !this.size) return;
      const rect = this.canvas.getBoundingClientRect();
      const { dpr } = this.size;
      const x = (e.clientX - rect.left) * dpr;
      const y = (e.clientY - rect.top) * dpr;
      let best = null;
      let bd = (12 * dpr) ** 2;
      for (const p of this.projected) {
        const d = (p.x - x) ** 2 + (p.y - y) ** 2;
        if (d < bd) { bd = d; best = p; }
      }
      this.setHover(best, e.clientX - rect.left, e.clientY - rect.top);
    }

    setHover(p, x, y) {
      this.hover = p ? p.ref : null;
      this.canvas.classList.toggle('pick', Boolean(p));
      if (!this.tip) return;
      if (!p) {
        this.tip.hidden = true;
        return;
      }
      const c = p.ref;
      const day = isDay(c, this.sun) ? 'day ☀' : 'night ☾';
      const pinned = this.pins.includes(c.name);
      this.tip.textContent = c === this.home
        ? `${c.label} · ${fmtTime(c.tz)} · ${day}`
        : `${c.name} · ${fmtTime(c.tz)} · ${day} · ${pinned ? 'click to unpin' : 'click to pin'}`;
      this.tip.hidden = false;
      const box = this.tip.parentElement.getBoundingClientRect();
      const cr = this.canvas.getBoundingClientRect();
      this.tip.style.left = `${Math.max(4, Math.min(cr.left - box.left + x + 12, box.width - this.tip.offsetWidth - 4))}px`;
      this.tip.style.top = `${cr.top - box.top + y + 14}px`;
    }

    click(e) {
      this.pick(e);
      const c = this.hover;
      if (!c || c === this.home) return;
      const i = this.pins.indexOf(c.name);
      if (i >= 0) this.pins.splice(i, 1);
      else {
        if (this.pins.length >= MAX_PINS) this.pins.shift();
        this.pins.push(c.name);
      }
      try { localStorage.setItem('nexus.globe.pins', JSON.stringify(this.pins)); } catch { /* ignora */ }
      window.NexusSound?.play('select');
      this.buildArcs();
      this.paintClocks();
      this.pick(e);
    }

    // relógios fixados no rodapé do painel (atualizados uma vez por segundo pelo laço de desenho)
    paintClocks() {
      if (!this.clocksEl) return;
      this.clocksEl.hidden = !this.pins.length;
      this.clocksEl.replaceChildren(...this.pins.map((n) => {
        const c = this.cities.find((x) => x.name === n);
        const el = document.createElement('span');
        el.className = 'gclock';
        const b = document.createElement('b');
        b.textContent = fmtTime(c.tz);
        el.append(`${c.name} `, b, isDay(c, this.sun) ? ' ☀' : ' ☾');
        el.title = `${c.name} (${c.tz})`;
        return el;
      }));
    }

    // ---------- Laço ----------
    frame(t) {
      requestAnimationFrame(this.frame);
      if (document.hidden) return;
      const moving = this.wake || Math.abs(this.vrot) > 0.01 || Math.abs(this.vtilt) > 0.01;
      const fps = moving ? 60 : document.hasFocus() ? 20 : 10;
      if (t - this.lastDraw < 1000 / fps - 2) return;
      const dt = Math.min((t - this.last) / 1000, 0.25);
      this.last = t;
      this.lastDraw = t;
      this.wake = false;
      // inércia do arrasto; parado, volta a girar sozinho
      if (Math.abs(this.vrot) > 0.01 || Math.abs(this.vtilt) > 0.01) {
        this.rot += this.vrot * dt;
        this.tilt = Math.max(-1.3, Math.min(1.3, this.tilt + this.vtilt * dt));
        const k = Math.exp(-dt * 3);
        this.vrot *= k;
        this.vtilt *= k;
      } else if (t > this.idleUntil) {
        this.rot += dt * 0.12;
      }
      // sol e relógios: uma vez por segundo basta
      if (t - this.sunAt > 1000) {
        this.sunAt = t;
        this.sun = sunPoint(new Date());
        this.dayFlags();
        this.paintClocks();
      }
      this.draw(t / 1000);
    }

    draw(time) {
      if (!this.size) {
        this.size = fitCanvas(this.canvas);
        this.glow = null;
      }
      const { w, h, dpr } = this.size;
      const ctx = this.ctx;
      const c = this.colors;
      const R = Math.min(w, h) * 0.46 * this.zoom;
      const cx = w / 2;
      const cy = h / 2;
      const cr = Math.cos(this.rot);
      const sr = Math.sin(this.rot);
      const ct = Math.cos(this.tilt);
      const st = Math.sin(this.tilt);
      const proj = (p) => {
        const x0 = p.cl * (p.so * cr + p.co * sr);
        const z0 = p.cl * (p.co * cr - p.so * sr);
        const y = p.sl * ct - z0 * st;
        const z = p.sl * st + z0 * ct;
        const rr = R * p.lift;
        return [cx + x0 * rr, cy - y * rr, z];
      };

      ctx.clearRect(0, 0, w, h);
      ctx.lineWidth = dpr;
      if (!this.glow || this.glowR !== R) {
        this.glowR = R;
        this.glow = ctx.createRadialGradient(cx, cy, R * 0.6, cx, cy, R * 1.15);
        this.glow.addColorStop(0, `rgba(${c.rgb},0)`);
        this.glow.addColorStop(1, `rgba(${c.rgb},0.10)`);
      }
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.strokeStyle = c.outline;
      ctx.stroke();
      ctx.fillStyle = this.glow;
      ctx.fill();

      const polyline = (pts, minZ) => {
        let started = false;
        for (const p of pts) {
          const [x, y, z] = proj(p);
          if (z < minZ) { started = false; continue; }
          if (started) ctx.lineTo(x, y);
          else { ctx.moveTo(x, y); started = true; }
        }
      };
      ctx.beginPath();
      for (const line of this.minor) polyline(line, 0);
      ctx.strokeStyle = c.minor;
      ctx.stroke();
      ctx.beginPath();
      for (const line of this.lines) polyline(line, 0);
      ctx.strokeStyle = c.grid;
      ctx.stroke();
      ctx.save();
      ctx.setLineDash([2 * dpr, 3 * dpr]);
      ctx.beginPath();
      for (const line of this.special) polyline(line, 0);
      ctx.strokeStyle = c.special;
      ctx.stroke();
      ctx.restore();

      // pontos: os do lado da noite bem mais apagados; o tamanho acompanha o zoom
      const size = Math.max(1.1, Math.min(2.4, (R / dpr) * 0.015)) * dpr;
      const half = size / 2;
      const day = Array.from({ length: DOT_LEVELS }, () => new Path2D());
      const night = Array.from({ length: DOT_LEVELS }, () => new Path2D());
      this.dots.forEach((d, i) => {
        const [x, y, z] = proj(d);
        if (z < 0) return;
        const lvl = Math.min(DOT_LEVELS - 1, Math.floor(z * DOT_LEVELS));
        (this.dotDay[i] ? day : night)[lvl].rect(x - half, y - half, size, size);
      });
      day.forEach((p, i) => { ctx.fillStyle = c.dots[i]; ctx.fill(p); });
      night.forEach((p, i) => { ctx.fillStyle = c.night[i]; ctx.fill(p); });

      // litoral: forte no dia, apagado na noite
      const coastDay = new Path2D();
      const coastNight = new Path2D();
      this.coast.forEach((ring, r) => {
        const flags = this.coastDay[r];
        let prev = null;
        ring.forEach((p, i) => {
          const q = proj(p);
          if (prev && q[2] >= 0 && prev[2] >= 0) {
            const path = flags[i] && flags[i - 1] ? coastDay : coastNight;
            path.moveTo(prev[0], prev[1]);
            path.lineTo(q[0], q[1]);
          }
          prev = q;
        });
      });
      ctx.strokeStyle = c.coast;
      ctx.stroke(coastDay);
      ctx.strokeStyle = c.coastNight;
      ctx.stroke(coastNight);

      // luzes das cidades do lado da noite
      const lights = new Path2D();
      const glows = new Path2D();
      this.lights.forEach((p, i) => {
        if (!this.lightOn[i]) return;
        const [x, y, z] = proj(p);
        if (z < 0.05) return;
        lights.rect(x - dpr, y - dpr, 2 * dpr, 2 * dpr);
        glows.moveTo(x + 3.5 * dpr, y);
        glows.arc(x, y, 3.5 * dpr, 0, Math.PI * 2);
      });
      ctx.fillStyle = c.lightGlow;
      ctx.fill(glows);
      ctx.fillStyle = c.light;
      ctx.fill(lights);

      // terminador (linha do amanhecer/anoitecer): círculo a 90° do sol
      const s = this.sun;
      const sv = [s.cl * s.co, s.cl * s.so, s.sl];
      const hl = Math.hypot(sv[0], sv[1]) || 1;
      const u = [-sv[1] / hl, sv[0] / hl, 0];
      const v2 = [sv[1] * u[2] - sv[2] * u[1], sv[2] * u[0] - sv[0] * u[2], sv[0] * u[1] - sv[1] * u[0]];
      const term = Array.from({ length: 73 }, (_, i) => {
        const a = (i / 72) * Math.PI * 2;
        const p = u.map((x, j) => Math.cos(a) * x + Math.sin(a) * v2[j]);
        return point(Math.asin(Math.max(-1, Math.min(1, p[2]))), Math.atan2(p[1], p[0]));
      });
      ctx.save();
      ctx.setLineDash([4 * dpr, 4 * dpr]);
      ctx.beginPath();
      polyline(term, 0);
      ctx.strokeStyle = c.term;
      ctx.stroke();
      ctx.restore();
      // o sol, se estiver do lado da frente
      const [sx, sy, sz] = proj(s);
      if (sz > 0) {
        ctx.beginPath();
        ctx.arc(sx, sy, 4 * dpr, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${c.hud},0.9)`;
        ctx.fill();
        ctx.beginPath();
        ctx.arc(sx, sy, 8 * dpr, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${c.hud},0.35)`;
        ctx.stroke();
      }

      // arcos de você até as cidades
      ctx.beginPath();
      for (const arc of this.arcs) polyline(arc, -0.05);
      ctx.strokeStyle = c.arc;
      ctx.stroke();

      // cidades (fixadas e sob o mouse em destaque, com o nome); guarda as posições para o mouse
      this.projected = [];
      ctx.font = `${10 * dpr}px "Share Tech Mono", monospace`;
      for (const city of this.cities) {
        if (city.name === this.home.city) continue; // a cidade do seu fuso é desenhada como "você"
        const [x, y, z] = proj(city);
        if (z < 0.05) continue;
        this.projected.push({ x, y, ref: city });
        const on = this.pins.includes(city.name) || this.hover === city;
        ctx.fillStyle = on ? `rgb(${c.acc})` : `rgba(${c.rgb},0.75)`;
        const r0 = (on ? 3 : 2) * dpr;
        ctx.fillRect(x - r0 / 2, y - r0 / 2, r0, r0);
        if (on) {
          ctx.beginPath();
          ctx.arc(x, y, 6 * dpr, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(${c.acc},${this.hover === city ? 0.9 : 0.5})`;
          ctx.stroke();
          ctx.fillStyle = `rgba(${c.rgb},0.85)`;
          ctx.fillText(city.name, x + 8 * dpr, y - 6 * dpr);
        }
      }
      // você: piscando
      const [hx, hy, hz] = proj(this.home);
      if (hz > 0) {
        this.projected.push({ x: hx, y: hy, ref: this.home });
        const pulse = (Math.sin(time * 2.4) + 1) / 2;
        ctx.beginPath();
        ctx.arc(hx, hy, (3 + pulse * 7) * dpr, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${c.acc},${(0.9 - pulse * 0.7).toFixed(2)})`;
        ctx.stroke();
        ctx.fillStyle = `rgb(${c.acc})`;
        ctx.fillRect(hx - 2 * dpr, hy - 2 * dpr, 4 * dpr, 4 * dpr);
      }
    }
  }

  window.NexusGlobe = Globe;
})();
