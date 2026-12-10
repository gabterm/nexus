'use strict';
// NEXUS — aba Git do hub: lê e mexe no repositório da pasta atual do shell com o `git` da máquina.
// Sempre execFile com argumentos separados (nada de shell); caminhos só valem dentro do repositório e vão depois
// de `--`; a mensagem de commit vai como argumento. Rede (fetch/pull/push) sem prompt de senha: se pedir, falha.
const { execFile } = require('node:child_process');
const fs = require('node:fs/promises');
const path = require('node:path');

const ENV = { ...process.env, GIT_TERMINAL_PROMPT: '0', GIT_OPTIONAL_LOCKS: '0', LC_ALL: 'C' };
const DIFF_MAX = 200 * 1024; // diff mostrado: até 200 KB

function git(cwd, args, { timeout = 15000 } = {}) {
  return new Promise((resolve) => {
    execFile('git', args, { cwd, env: ENV, timeout, maxBuffer: 8 * 1024 * 1024 }, (err, stdout, stderr) => {
      if (err && err.code === 'ENOENT') resolve({ code: -1, stdout: '', stderr: 'git is not installed' });
      else resolve({ code: err ? (typeof err.code === 'number' ? err.code : 1) : 0, stdout, stderr: String(stderr || '') });
    });
  });
}

const tail = (s) => String(s).trim().split('\n').filter(Boolean).slice(-2).join(' · ').slice(0, 300);
const lastLine = (s) => tail(s) || 'git failed'; // erro: sempre diz algo
const okLine = (s) => tail(s); // sucesso: pode não ter o que dizer

async function topLevel(cwd) {
  const r = await git(cwd, ['rev-parse', '--show-toplevel']);
  return r.code === 0 ? r.stdout.trim() : null;
}

// caminho relativo do repositório, sem sair dele
function safePath(top, p) {
  if (typeof p !== 'string' || !p || p.length > 4096 || p.includes('\0')) return null;
  const abs = path.resolve(top, p);
  return abs === top || !abs.startsWith(top + path.sep) ? null : path.relative(top, abs);
}

// git status --porcelain=v2 -z: cabeçalho da branch e uma entrada por arquivo
function parseStatus(out) {
  const res = { branch: null, upstream: null, ahead: 0, behind: 0, files: [] };
  const recs = out.split('\0');
  for (let i = 0; i < recs.length; i++) {
    const r = recs[i];
    if (!r) continue;
    if (r.startsWith('# branch.head ')) res.branch = r.slice(14);
    else if (r.startsWith('# branch.upstream ')) res.upstream = r.slice(18);
    else if (r.startsWith('# branch.ab ')) {
      const m = r.match(/\+(\d+) -(\d+)/);
      if (m) { res.ahead = Number(m[1]); res.behind = Number(m[2]); }
    } else if (r[0] === '1') {
      const f = r.split(' ');
      res.files.push({ x: f[1][0], y: f[1][1], path: f.slice(8).join(' ') });
    } else if (r[0] === '2') {
      const f = r.split(' ');
      res.files.push({ x: f[1][0], y: f[1][1], path: f.slice(9).join(' '), orig: recs[++i] });
    } else if (r[0] === 'u') {
      const f = r.split(' ');
      res.files.push({ x: 'U', y: 'U', path: f.slice(10).join(' '), conflict: true });
    } else if (r[0] === '?') {
      res.files.push({ x: '?', y: '?', path: r.slice(2), untracked: true });
    }
  }
  return res;
}

function setupGit(ipcMain, getCwd) {
  const repo = async () => {
    const top = await topLevel(getCwd());
    if (!top) throw Object.assign(new Error('not a git repository'), { soft: true });
    return top;
  };
  // cada handler devolve dados ou { error }
  const handle = (ch, fn) => ipcMain.handle(ch, async (_e, arg) => {
    try {
      return await fn(arg);
    } catch (err) {
      return { error: err.soft ? err.message : `git: ${err.message}` };
    }
  });

  handle('git:status', async () => {
    const cwd = getCwd();
    const top = await topLevel(cwd);
    if (!top) return { repo: false, cwd };
    const r = await git(top, ['status', '--porcelain=v2', '--branch', '-z', '--untracked-files=all']);
    if (r.code !== 0) return { error: lastLine(r.stderr) };
    const head = await git(top, ['rev-parse', '--short', 'HEAD']);
    return { repo: true, top, cwd, head: head.code === 0 ? head.stdout.trim() : null, ...parseStatus(r.stdout) };
  });

  handle('git:log', async () => {
    const top = await repo();
    const r = await git(top, ['log', '-n', '40', '--format=%h%x1f%s%x1f%an%x1f%ct%x1f%D%x1e']);
    if (r.code !== 0) return { commits: [] }; // repositório sem commits
    return {
      commits: r.stdout.split('\x1e').map((s) => s.trim()).filter(Boolean).map((s) => {
        const [hash, subject, author, ct, refs] = s.split('\x1f');
        return { hash, subject, author, time: Number(ct) * 1000, refs };
      }),
    };
  });

  handle('git:diff', async (a) => {
    const top = await repo();
    const p = safePath(top, a?.path);
    if (!p) return { error: 'invalid path' };
    if (a.untracked) { // arquivo novo: o conteúdo inteiro como adições
      const buf = await fs.readFile(path.join(top, p)).catch(() => null);
      if (!buf) return { error: 'could not read the file' };
      if (buf.subarray(0, 8000).includes(0)) return { binary: true, text: '' };
      const text = buf.subarray(0, DIFF_MAX).toString('utf8');
      return { text: `@@ new file @@\n${text.split('\n').map((l) => `+${l}`).join('\n')}`, truncated: buf.length > DIFF_MAX };
    }
    const args = ['diff', '--no-color', '--no-ext-diff', '--no-renames'];
    if (a.staged) args.push('--cached');
    const r = await git(top, [...args, '--', p]);
    if (r.code !== 0) return { error: lastLine(r.stderr) };
    const binary = /^Binary files /m.test(r.stdout);
    return { text: r.stdout.slice(0, DIFF_MAX), truncated: r.stdout.length > DIFF_MAX, binary };
  });

  handle('git:stage', async (a) => {
    const top = await repo();
    const p = safePath(top, a?.path);
    if (!p) return { error: 'invalid path' };
    const r = a.unstage
      ? await git(top, ['restore', '--staged', '--', p])
      : await git(top, ['add', '--', p]);
    return r.code === 0 ? { ok: true } : { error: lastLine(r.stderr) };
  });

  handle('git:commit', async (a) => {
    const top = await repo();
    const msg = typeof a?.message === 'string' ? a.message.trim() : '';
    if (!msg) return { error: 'empty commit message' };
    if (msg.length > 5000) return { error: 'commit message too long' };
    const r = await git(top, ['commit', '-m', msg], { timeout: 60000 });
    return r.code === 0 ? { ok: true, out: okLine(r.stdout) } : { error: lastLine(r.stderr || r.stdout) };
  });

  // rede: fetch, pull só fast-forward, push para o upstream já configurado
  const REMOTE = { fetch: ['fetch', '--prune'], pull: ['pull', '--ff-only'], push: ['push'] };
  handle('git:remote', async (a) => {
    const args = REMOTE[a?.op];
    if (!args) return { error: 'invalid operation' };
    const top = await repo();
    const r = await git(top, args, { timeout: 120000 });
    return r.code === 0 ? { ok: true, out: okLine(r.stderr || r.stdout) } : { error: lastLine(r.stderr) };
  });
}

module.exports = { setupGit, parseStatus, safePath };
