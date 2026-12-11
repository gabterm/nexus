'use strict';
// NEXUS — aba Docker do hub: containers da máquina com CPU/memória, logs do selecionado (seguindo ao vivo) e
// iniciar / parar / reiniciar (parar e reiniciar pedem confirmação). Só atualiza com a aba à vista.
// Todo texto vindo do docker entra por textContent.
(function () {
  const $ = (id) => document.getElementById(id);
  const api = window.nexus.docker;
  const hub = window.NexusHub;
  const sound = window.NexusSound;
  const toast = (...a) => window.NexusToast?.(...a);
  const box = $('docker');
  const rows = $('dk-rows');
  const logsEl = $('dk-logs');

  let data = null;
  let stats = {};
  let selId = null;
  let onlyRunning = false;
  let project = '';
  let follow = true;
  const timers = [];
  let busy = false;

  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }
  // portas e status mais curtos para caber na tabela (o texto inteiro fica na dica do mouse)
  const shortPorts = (p) => [...new Set(String(p || '').split(',').map((x) => x.trim()
    .replace(/^(0\.0\.0\.0|127\.0\.0\.1|\[::\]|::):/, '').replace(/\/tcp$/, '').replace('->', '→')).filter(Boolean))].join(', ');
  const shortStatus = (s) => String(s || '').replace(/^Up /, 'up ').replace(/ (\(healthy\))$/, ' ✓').replace(/ \(unhealthy\)$/, ' ✗')
    .replace(/ minutes?/, ' min').replace(/ hours?/, ' h').replace(/ seconds?/, ' s').replace(/ days?/, ' d').replace(/ weeks?/, ' w')
    .replace(/About an? /, '1 ').replace(/ ago$/, '');
  function blocks(pct) {
    const b = el('span', 'blk');
    const on = Math.round(Math.min(pct, 100) / 20);
    for (let i = 0; i < 5; i++) b.append(el('i', i < on ? 'on' : ''));
    return b;
  }

  // ---------- Lista ----------
  async function refresh() {
    const d = await api.list().catch(() => ({ error: 'could not reach Docker' }));
    if (d.error) {
      data = null;
      $('dk-main').hidden = true;
      $('dk-empty').hidden = false;
      $('dk-empty').textContent = d.error;
      $('dk-count').textContent = '—';
      hub.refresh();
      return;
    }
    data = d;
    $('dk-main').hidden = false;
    $('dk-empty').hidden = true;
    const running = d.containers.filter((c) => c.state === 'running').length;
    $('dk-version').textContent = d.version ? `Docker ${d.version}` : 'Docker';
    $('dk-count').textContent = `${running} running · ${d.containers.length - running} stopped`;
    $('dk-images').textContent = d.images ? `${d.images.count} images · ${d.images.size}` : '';
    paintProjects();
    paintRows();
    hub.refresh();
  }

  function paintProjects() {
    const sel = $('dk-project');
    const names = [...new Set(data.containers.map((c) => c.project).filter(Boolean))].sort();
    const have = [...sel.options].slice(1).map((o) => o.value);
    if (names.join('\n') === have.join('\n')) return;
    sel.replaceChildren(el('option', '', 'All projects'), ...names.map((n) => {
      const o = el('option', '', n);
      o.value = n;
      return o;
    }));
    sel.options[0].value = '';
    sel.value = names.includes(project) ? project : '';
    project = sel.value;
  }

  function paintRows() {
    if (!data) return;
    const list = data.containers.filter((c) => (!onlyRunning || c.state === 'running') && (!project || c.project === project));
    if (selId && !data.containers.some((c) => c.id === selId)) selId = null;
    if (!selId && list.length) select(list.find((c) => c.state === 'running') || list[0], false);
    rows.replaceChildren(...list.map((c) => {
      const tr = el('tr');
      const up = c.state === 'running';
      tr.classList.toggle('sel', c.id === selId);
      tr.classList.toggle('stopped', !up);
      const s = stats[c.id];
      const led = el('span', up ? 'led' : 'led off');
      const td = (child, cls) => {
        const t = el('td', cls);
        if (child instanceof Node) t.append(child); else t.textContent = child;
        return t;
      };
      const cpu = el('span');
      if (up && s) cpu.append(blocks(s.cpu), document.createTextNode(`${s.cpu.toFixed(1)}%`));
      else cpu.textContent = up ? '…' : '—';
      const acts = el('span', 'dk-acts');
      const btn = (label, aria, fn) => {
        const b = el('button', '', label);
        b.type = 'button';
        b.setAttribute('aria-label', `${aria} ${c.name}`);
        b.title = aria;
        b.addEventListener('click', (e) => { e.stopPropagation(); fn(); });
        acts.append(b);
      };
      if (up) {
        btn('■', 'Stop', () => action(c, 'stop'));
        btn('↻', 'Restart', () => action(c, 'restart'));
      } else {
        btn('▶', 'Start', () => action(c, 'start'));
      }
      tr.append(td(led), td(c.name, 'dk-name'), td(c.image, 'dk-image'), td(shortPorts(c.ports) || '—', 'dk-ports'), td(cpu),
        td(up && s ? s.mem : '—'), td(shortStatus(c.status), 'dk-status'), td(acts));
      tr.title = `${c.name} · ${c.image}${c.project ? ` · compose: ${c.project}` : ''}\n${c.ports || 'no ports'}\n${c.status}`;
      tr.addEventListener('click', () => select(c, true));
      return tr;
    }));
    if (!list.length) {
      const tr = el('tr');
      const t = el('td', 'app-dim', data.containers.length ? 'No container matches the filter' : 'No containers');
      t.colSpan = 8;
      tr.append(t);
      rows.replaceChildren(tr);
    }
  }

  async function refreshStats() {
    if (!data || !data.containers.some((c) => c.state === 'running')) return;
    const r = await api.stats().catch(() => null);
    if (r?.stats) {
      stats = r.stats;
      paintRows();
    }
  }

  // ---------- Logs ----------
  function select(c, user) {
    selId = c.id;
    $('dk-logs-name').textContent = `Logs · ${c.name}`;
    if (user) {
      logsEl.replaceChildren();
      paintRows();
    }
    loadLogs();
  }
  async function loadLogs() {
    if (!selId) return;
    const id = selId;
    const r = await api.logs(id).catch(() => ({ error: 'could not read the logs' }));
    if (id !== selId) return;
    if (r.error) {
      logsEl.replaceChildren(el('span', 'lw', r.error));
      return;
    }
    const atEnd = logsEl.scrollTop + logsEl.clientHeight >= logsEl.scrollHeight - 8;
    logsEl.replaceChildren(...r.lines.map((l) => {
      const m = l.match(/^(\d{4}-\d\d-\d\dT(\d\d:\d\d:\d\d)\S*)\s?(.*)$/);
      const line = el('span', /\b(error|fatal|panic|exception)\b/i.test(l) ? 'le' : /\bwarn(ing)?\b/i.test(l) ? 'lw' : '');
      if (m) line.append(el('span', 'lt', `${m[2]}  `), document.createTextNode(`${m[3]}\n`));
      else line.textContent = `${l}\n`;
      return line;
    }));
    if (follow && (atEnd || !logsEl.dataset.seen)) logsEl.scrollTop = logsEl.scrollHeight;
    logsEl.dataset.seen = '1';
  }
  $('dk-follow').addEventListener('click', () => {
    follow = !follow;
    $('dk-follow').setAttribute('aria-pressed', String(follow));
    $('dk-follow').textContent = follow ? 'follow ●' : 'follow ○';
    if (follow) logsEl.scrollTop = logsEl.scrollHeight;
  });

  // ---------- Ações ----------
  async function action(c, act) {
    if (busy) return;
    if (act !== 'start') {
      const ok = await window.NexusConfirm(act === 'stop' ? 'Stop container' : 'Restart container',
        `${act === 'stop' ? 'Stop' : 'Restart'} "${c.name}" (${c.image})?`, act === 'stop' ? 'Stop' : 'Restart');
      if (!ok) return;
    }
    busy = true;
    box.classList.add('busy');
    $('dk-count').textContent = `${act === 'start' ? 'Starting' : act === 'stop' ? 'Stopping' : 'Restarting'} ${c.name}…`;
    const r = await api.action(c.id, act).catch(() => ({ error: 'Docker did not answer' }));
    busy = false;
    box.classList.remove('busy');
    if (r.error) {
      toast('warn', 'Docker', r.error);
      sound.play('error');
    } else {
      toast('ok', 'Docker', `${c.name}: ${act === 'start' ? 'started' : act === 'stop' ? 'stopped' : 'restarted'}`);
      sound.play('toggle');
    }
    refresh();
  }

  // ---------- Filtros ----------
  function paintFilter() {
    $('dk-all').setAttribute('aria-pressed', String(!onlyRunning));
    $('dk-running').setAttribute('aria-pressed', String(onlyRunning));
  }
  $('dk-all').addEventListener('click', () => { onlyRunning = false; paintFilter(); paintRows(); });
  $('dk-running').addEventListener('click', () => { onlyRunning = true; paintFilter(); paintRows(); });
  $('dk-project').addEventListener('change', (e) => { project = e.target.value; paintRows(); });

  // ---------- Aba no hub ----------
  const every = (fn, ms) => timers.push(setInterval(() => { if (!document.hidden && !busy) fn(); }, ms));
  function start() {
    stop();
    refresh().then(refreshStats);
    every(refresh, 3000);
    every(refreshStats, 5000);
    every(() => { if (follow) loadLogs(); }, 2000);
  }
  function stop() {
    while (timers.length) clearInterval(timers.pop());
  }
  hub.register('docker', {
    label: () => ['Docker', data ? `${data.containers.filter((c) => c.state === 'running').length} running` : ''],
    title: 'Docker',
    show(on) {
      box.hidden = !on;
      if (on) start();
      else stop();
    },
    focus: () => box.querySelector('.dk-table-col')?.focus(),
    close() {
      stop();
      box.hidden = true;
      hub.remove('docker');
    },
  });
})();
