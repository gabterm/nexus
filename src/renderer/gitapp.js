'use strict';
// NEXUS — aba Git do hub: repositório da pasta atual do shell. Status (staged / changes / untracked), diff do arquivo
// selecionado, log, stage/unstage, commit e fetch/pull/push (push pede confirmação). Só atualiza com a aba à vista.
// Todo texto vindo do git entra por textContent.
(function () {
  const $ = (id) => document.getElementById(id);
  const api = window.nexus.git;
  const hub = window.NexusHub;
  const sound = window.NexusSound;
  const toast = (...a) => window.NexusToast?.(...a);
  const box = $('git');
  const list = $('git-list');
  const diffEl = $('git-diff');
  const POLL_MS = 3000;

  let timer = null;
  let st = null; // último status
  let lastHead = null;
  let sel = null; // { path, staged, untracked }
  let diffSig = '';
  let busy = false;
  let seq = 0; // cada leitura de status ganha um número: só a mais nova pinta (uma antiga que chega depois é ignorada)

  const rel = (ms) => {
    const s = Math.max(0, (Date.now() - ms) / 1000);
    if (s < 60) return 'now';
    if (s < 3600) return `${Math.floor(s / 60)} min`;
    if (s < 86400) return `${Math.floor(s / 3600)} h`;
    return `${Math.floor(s / 86400)} d`;
  };
  const home = (p) => p.replace(/^\/home\/[^/]+/, '~');

  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }

  // ---------- Status ----------
  async function refresh() {
    const my = ++seq;
    const s = await api.status().catch(() => ({ error: 'could not read the repository' }));
    if (my !== seq) return;
    if (s.error) return showEmpty(s.error);
    if (!s.repo) return showEmpty(`${home(s.cwd || '')} is not a git repository. cd into a project in the terminal.`);
    $('git-empty').hidden = true;
    $('git-main').hidden = false;
    box.classList.remove('no-repo');
    st = s;
    paintBar();
    paintList();
    if (s.head !== lastHead) {
      lastHead = s.head;
      loadLog();
    }
    // o arquivo selecionado mudou (ou saiu da lista): refaz o diff
    const f = sel && findSel();
    if (sel && !f) select(null);
    else if (f) {
      const sig = `${f.x}${f.y}${s.head}`;
      if (sig !== diffSig) loadDiff();
    }
    hub.refresh();
  }

  function showEmpty(text) {
    st = null;
    box.classList.add('no-repo');
    $('git-main').hidden = true;
    $('git-empty').hidden = false;
    $('git-empty').textContent = text;
    $('git-branch').textContent = '—';
    $('git-ab').hidden = true;
    $('git-where').textContent = '';
    hub.refresh();
  }

  function paintBar() {
    $('git-branch').textContent = `⎇ ${st.branch === '(detached)' ? `detached ${st.head || ''}` : st.branch || '—'}`;
    $('git-ab').hidden = !st.upstream;
    $('git-ab').textContent = st.upstream ? `↑${st.ahead} ↓${st.behind} ${st.upstream}` : '';
    $('git-where').textContent = home(st.top);
    // sem upstream não há para onde enviar nem de onde puxar; sem commits à frente, nada para enviar
    $('git-push').disabled = !st.upstream || st.ahead === 0;
    $('git-pull').disabled = !st.upstream;
    $('git-push').title = !st.upstream ? 'No upstream branch' : st.ahead === 0 ? 'Nothing to push' : '';
    $('git-pull').title = st.upstream ? '' : 'No upstream branch';
    $('git-log-branch').textContent = st.branch || '';
  }

  // grupos: staged (x), changes (y), untracked
  function groups() {
    const staged = [];
    const changes = [];
    const untracked = [];
    for (const f of st.files) {
      if (f.untracked) untracked.push({ ...f, staged: false, code: '?' });
      else {
        if (f.x !== '.') staged.push({ ...f, staged: true, code: f.conflict ? 'U' : f.x });
        if (f.y !== '.') changes.push({ ...f, staged: false, code: f.conflict ? 'U' : f.y });
      }
    }
    return [['Staged', staged], ['Changes', changes], ['Untracked', untracked]];
  }

  function findSel() {
    return groups().flatMap(([, g]) => g).find((f) => f.path === sel.path && f.staged === sel.staged);
  }

  function paintList() {
    const nodes = [];
    let total = 0;
    for (const [name, files] of groups()) {
      if (!files.length) continue;
      total += files.length;
      const h = el('div', 'app-h');
      h.append(el('span', '', name), el('span', '', String(files.length)));
      nodes.push(h);
      for (const f of files) {
        const row = el('div', 'git-row');
        row.setAttribute('role', 'option');
        const isSel = sel && sel.path === f.path && sel.staged === f.staged;
        row.classList.toggle('sel', Boolean(isSel));
        row.setAttribute('aria-selected', String(Boolean(isSel)));
        row.append(el('span', `st st-${f.code.toLowerCase()}`, f.code === '?' ? '?' : f.code), el('span', 'git-path', f.path));
        const tog = el('button', 'git-tog', f.staged ? '−' : '+');
        tog.type = 'button';
        tog.title = f.staged ? 'Unstage' : 'Stage';
        tog.setAttribute('aria-label', `${f.staged ? 'Unstage' : 'Stage'} ${f.path}`);
        tog.addEventListener('click', (e) => { e.stopPropagation(); toggle(f); });
        row.append(tog);
        row.addEventListener('click', () => select(f));
        row.addEventListener('dblclick', () => toggle(f));
        nodes.push(row);
      }
    }
    if (!total) nodes.push(el('div', 'app-dim git-clean', 'Working tree clean'));
    list.replaceChildren(...nodes);
    $('git-compose-info').textContent = `${groups()[0][1].length} staged`;
  }

  function select(f) {
    sel = f ? { path: f.path, staged: f.staged, untracked: Boolean(f.untracked) } : null;
    diffSig = '';
    if (st) paintList();
    if (!f) {
      $('git-diff-name').textContent = 'no file selected';
      $('git-diff-stat').textContent = '';
      diffEl.replaceChildren();
      return;
    }
    loadDiff();
  }

  async function loadDiff() {
    const want = sel;
    const f = findSel();
    if (!f) return;
    diffSig = `${f.x}${f.y}${st.head}`;
    const d = await api.diff(want.path, want.staged, want.untracked).catch(() => ({ error: 'could not read the diff' }));
    if (sel !== want) return; // trocou de arquivo enquanto carregava
    $('git-diff-name').textContent = want.path + (want.staged ? ' (staged)' : '');
    if (d.error || d.binary) {
      $('git-diff-stat').textContent = '';
      diffEl.replaceChildren(el('span', 'dm', d.error || 'binary file'));
      return;
    }
    let add = 0;
    let del = 0;
    const lines = d.text.split('\n').map((l) => {
      let cls = 'dc';
      if (l.startsWith('@@')) cls = 'dh';
      else if (/^(diff --git|index |--- |\+\+\+ |new file|deleted file|similarity|rename )/.test(l)) cls = 'dm';
      else if (l[0] === '+') { cls = 'dp'; add++; } else if (l[0] === '-') { cls = 'dn'; del++; }
      return el('span', cls, `${l}\n`);
    });
    if (d.truncated) lines.push(el('span', 'dm', '… diff truncated'));
    $('git-diff-stat').textContent = `+${add} −${del}`;
    diffEl.replaceChildren(...lines);
  }

  async function loadLog() {
    const r = await api.log().catch(() => ({ commits: [] }));
    const rows = (r.commits || []).map((c, i) => {
      const row = el('div', 'git-log-row');
      row.append(el('span', i === 0 ? 'dot head' : 'dot'), el('span', 'hash', c.hash), el('span', 'git-subj', c.subject), el('span', 'app-dim', rel(c.time)));
      row.title = `${c.hash} · ${c.author}${c.refs ? ` · ${c.refs}` : ''}\n${c.subject}`;
      return row;
    });
    $('git-log').replaceChildren(...(rows.length ? rows : [el('div', 'app-dim', 'No commits yet')]));
  }

  // ---------- Ações ----------
  async function run(label, fn) {
    if (busy) return null;
    busy = true;
    box.classList.add('busy');
    $('git-where').textContent = `${label}…`;
    try {
      return await fn();
    } finally {
      busy = false;
      box.classList.remove('busy');
      refresh();
    }
  }

  async function toggle(f) {
    const r = await run(f.staged ? 'Unstaging' : 'Staging', () => api.stage(f.path, f.staged));
    if (r?.error) toast('warn', 'Git', r.error);
    else sound.play('select');
  }

  function compose(on) {
    $('git-compose').hidden = !on;
    $('git-commit').setAttribute('aria-expanded', String(on));
    if (on) $('git-msg').focus();
  }
  $('git-commit').addEventListener('click', () => compose($('git-compose').hidden));
  async function commit() {
    const msg = $('git-msg').value.trim();
    if (!msg) {
      $('git-msg').focus();
      return;
    }
    const r = await run('Committing', () => api.commit(msg));
    if (r?.error) {
      toast('warn', 'Commit failed', r.error);
      sound.play('error');
      return;
    }
    $('git-msg').value = '';
    compose(false);
    toast('ok', 'Committed', r?.out || msg.split('\n')[0]);
    sound.play('loaded');
  }
  $('git-do-commit').addEventListener('click', commit);
  $('git-msg').addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && e.ctrlKey) { e.preventDefault(); commit(); }
    if (e.key === 'Escape') compose(false);
  });

  async function remote(op, label) {
    const r = await run(label, () => api.remote(op));
    if (r?.error) {
      toast('warn', `${op[0].toUpperCase()}${op.slice(1)} failed`, r.error);
      sound.play('error');
    } else if (r) {
      toast('ok', `${op[0].toUpperCase()}${op.slice(1)} done`, r.out || '');
      sound.play('loaded');
      if (op !== 'push') lastHead = null; // log pode ter mudado
    }
  }
  $('git-fetch').addEventListener('click', () => remote('fetch', 'Fetching'));
  $('git-pull').addEventListener('click', () => remote('pull', 'Pulling'));
  $('git-push').addEventListener('click', async () => {
    if (!st) return;
    const n = st.ahead;
    if (!st.upstream || !n) return;
    const ok = await window.NexusConfirm('Push', `Push ${n} commit${n === 1 ? '' : 's'} from ${st.branch} to ${st.upstream}?`, 'Push');
    if (ok) remote('push', 'Pushing');
  });

  // teclado na lista: setas mudam a seleção, espaço faz stage/unstage
  list.addEventListener('keydown', (e) => {
    if (!st) return;
    const all = groups().flatMap(([, g]) => g);
    const i = sel ? all.findIndex((f) => f.path === sel.path && f.staged === sel.staged) : -1;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const j = Math.min(Math.max(i + (e.key === 'ArrowDown' ? 1 : -1), 0), all.length - 1);
      if (all[j]) select(all[j]);
    } else if (e.key === ' ' && i >= 0) {
      e.preventDefault();
      toggle(all[i]);
    }
  });

  // ---------- Aba no hub ----------
  function start() {
    clearInterval(timer);
    refresh();
    timer = setInterval(() => { if (!document.hidden && !busy) refresh(); }, POLL_MS);
  }
  function stop() {
    clearInterval(timer);
    timer = null;
  }
  hub.register('git', {
    label: () => ['Git', st ? `${st.top.split('/').pop()} · ${st.branch || ''}` : ''],
    title: 'GIT',
    show(on) {
      box.hidden = !on;
      if (on) start();
      else stop();
    },
    focus: () => list.focus(),
    close() {
      stop();
      box.hidden = true;
      hub.remove('git');
    },
  });
  // a pasta do shell mudou: a aba (se aberta) mostra o novo repositório na hora
  window.nexus.onFiles(() => { if (timer) { lastHead = null; select(null); refresh(); } });
})();
