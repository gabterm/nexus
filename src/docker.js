'use strict';
// NEXUS — aba Docker do hub: lista containers, uso de CPU/memória, logs, e inicia/para/reinicia com o `docker` da
// máquina (o usuário precisa poder falar com o socket, ex.: grupo docker). Sempre execFile sem shell; o container
// é validado como nome ou ID antes de ir para a linha de comando.
const { execFile } = require('node:child_process');

const ID = /^[a-zA-Z0-9][a-zA-Z0-9_.-]{0,127}$/;
const ACTIONS = new Set(['start', 'stop', 'restart']);

function docker(args, timeout = 20000) {
  return new Promise((resolve) => {
    execFile('docker', args, { timeout, maxBuffer: 8 * 1024 * 1024, env: { ...process.env, LC_ALL: 'C' } }, (err, stdout, stderr) => {
      if (err && err.code === 'ENOENT') resolve({ code: -1, stdout: '', stderr: 'docker is not installed' });
      else resolve({ code: err ? 1 : 0, stdout: String(stdout || ''), stderr: String(stderr || '') });
    });
  });
}

const errText = (s) => {
  const t = String(s).trim().split('\n').filter(Boolean).pop() || 'docker failed';
  return /permission denied/i.test(t) ? 'no permission to talk to Docker (add your user to the docker group)' : t.slice(0, 300);
};
const jsonLines = (out) => out.split('\n').map((l) => l.trim()).filter(Boolean).map((l) => {
  try { return JSON.parse(l); } catch { return null; }
}).filter(Boolean);

function labels(s) {
  const out = {};
  for (const kv of String(s || '').split(',')) {
    const i = kv.indexOf('=');
    if (i > 0) out[kv.slice(0, i)] = kv.slice(i + 1);
  }
  return out;
}

function setupDocker(ipcMain) {
  ipcMain.handle('docker:list', async () => {
    const [ps, ver, df] = await Promise.all([
      docker(['ps', '-a', '--no-trunc', '--format', '{{json .}}']),
      docker(['version', '--format', '{{.Server.Version}}']),
      docker(['system', 'df', '--format', '{{json .}}']),
    ]);
    if (ps.code !== 0) return { error: errText(ps.stderr) };
    const images = jsonLines(df.stdout).find((d) => d.Type === 'Images');
    return {
      version: ver.code === 0 ? ver.stdout.trim() : null,
      images: images ? { count: Number(images.TotalCount) || 0, size: images.Size } : null,
      containers: jsonLines(ps.stdout).map((c) => ({
        id: String(c.ID).slice(0, 12),
        name: String(c.Names).split(',')[0],
        image: c.Image,
        ports: c.Ports,
        state: c.State,
        status: c.Status,
        project: labels(c.Labels)['com.docker.compose.project'] || null,
      })),
    };
  });

  // uso de CPU/memória dos que estão rodando (o docker leva ~1-2 s para medir)
  ipcMain.handle('docker:stats', async () => {
    const r = await docker(['stats', '--no-stream', '--format', '{{json .}}'], 30000);
    if (r.code !== 0) return { error: errText(r.stderr) };
    const out = {};
    for (const s of jsonLines(r.stdout)) {
      out[String(s.ID).slice(0, 12)] = { cpu: parseFloat(s.CPUPerc) || 0, mem: String(s.MemUsage).split('/')[0].trim() };
    }
    return { stats: out };
  });

  ipcMain.handle('docker:action', async (_e, a) => {
    if (!a || !ACTIONS.has(a.action) || typeof a.id !== 'string' || !ID.test(a.id)) return { error: 'invalid request' };
    const r = await docker([a.action, a.id], 60000);
    return r.code === 0 ? { ok: true } : { error: errText(r.stderr) };
  });

  // últimas linhas do log (stdout e stderr do container), em ordem pelo horário
  ipcMain.handle('docker:logs', async (_e, a) => {
    if (!a || typeof a.id !== 'string' || !ID.test(a.id)) return { error: 'invalid container' };
    const r = await docker(['logs', '--tail', '300', '--timestamps', a.id]);
    if (r.code !== 0 && !r.stdout) return { error: errText(r.stderr) };
    const lines = `${r.stdout}\n${r.stderr}`.split('\n').filter(Boolean).sort();
    return { lines: lines.slice(-300) };
  });
}

module.exports = { setupDocker, labels, ID };
