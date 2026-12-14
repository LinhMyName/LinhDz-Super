// Cyber-Frost Real-Time Web Dashboard (HTTP + SSE) — LinhDz Super Edition
import { createServer } from 'node:http'
import { existsSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { spawnSync } from 'node:child_process'
import { EXIT } from '../util/args.mjs'
import { log } from '../util/log.mjs'
import { ROOT } from '../util/paths.mjs'
import { loadProfile } from '../host/profile.mjs'
import * as baseline from '../layers/baseline.mjs'
import * as rules from '../layers/rules.mjs'
import * as hooks from '../layers/hooks.mjs'
import * as ide from '../layers/ide.mjs'
import * as binary from '../layers/binary.mjs'
import * as update from '../layers/update.mjs'

const HTML = `<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1"/>
<title>LINHDZ SUPER // CYBER-FROST COMMAND CENTER</title>
<style>
  :root{--bg:#060a0f;--panel:rgba(13,20,30,.78);--border:rgba(56,189,248,.22);--cyan:#38bdf8;--green:#00ff88;--amber:#fbbf24;--red:#f87171;--text:#e2e8f0;--muted:#64748b}
  *{box-sizing:border-box;margin:0;padding:0}
  body{background:radial-gradient(circle at 15% 15%,rgba(56,189,248,.12),transparent 42%),radial-gradient(circle at 85% 85%,rgba(0,255,136,.08),transparent 45%),var(--bg);color:var(--text);font:14px/1.5 ui-monospace,"Cascadia Code","Consolas",monospace;min-height:100vh;padding:24px}
  .wrap{max-width:1180px;margin:0 auto;display:grid;gap:18px}
  .hdr{display:flex;justify-content:space-between;align-items:center;padding:18px 22px;background:var(--panel);backdrop-filter:blur(14px);border:1px solid var(--border);border-radius:12px;box-shadow:0 8px 32px rgba(0,0,0,.45)}
  .title{font-size:18px;font-weight:700;color:var(--green);letter-spacing:1.2px;text-shadow:0 0 12px rgba(0,255,136,.35)}
  .sub{font-size:12px;color:var(--cyan);margin-top:3px}
  .pill{display:inline-flex;align-items:center;gap:8px;padding:6px 14px;border-radius:999px;font-size:12px;font-weight:700;border:1px solid var(--border);background:rgba(0,0,0,.35)}
  .dot{width:8px;height:8px;border-radius:50%;background:var(--red)}
  .dot.on{background:var(--green);box-shadow:0 0 10px var(--green)}
  .grid{display:grid;grid-template-columns:1.1fr .9fr;gap:18px}
  @media(max-width:900px){.grid{grid-template-columns:1fr}}
  .card{background:var(--panel);backdrop-filter:blur(12px);border:1px solid var(--border);border-radius:12px;padding:18px;display:grid;gap:12px}
  .card h2{font-size:13px;color:var(--cyan);letter-spacing:1px;text-transform:uppercase;border-bottom:1px solid rgba(255,255,255,.07);padding-bottom:8px}
  .layers{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
  .layer{padding:10px 12px;border-radius:8px;background:rgba(0,0,0,.35);border:1px solid rgba(255,255,255,.07)}
  .layer .name{font-size:12px;font-weight:700;color:#fff}
  .layer .st{font-size:11px;margin-top:4px}
  .ok{color:var(--green)} .warn{color:var(--amber)}
  label{display:block;font-size:11px;color:var(--muted);margin-bottom:4px;text-transform:uppercase}
  input,select,textarea{width:100%;background:rgba(0,0,0,.45);border:1px solid rgba(56,189,248,.25);border-radius:6px;color:#fff;padding:8px 10px;font:13px ui-monospace,monospace}
  textarea{min-height:76px;resize:vertical}
  .row{display:grid;grid-template-columns:1fr 1fr;gap:10px}
  .btns{display:flex;flex-wrap:wrap;gap:10px;margin-top:4px}
  button{cursor:pointer;border:1px solid var(--border);background:rgba(56,189,248,.12);color:var(--cyan);padding:9px 14px;border-radius:7px;font:700 12px ui-monospace,monospace;transition:.15s}
  button:hover{background:rgba(56,189,248,.24);box-shadow:0 0 14px rgba(56,189,248,.25)}
  button.primary{border-color:rgba(0,255,136,.45);background:rgba(0,255,136,.14);color:var(--green)}
  button.primary:hover{background:rgba(0,255,136,.26);box-shadow:0 0 14px rgba(0,255,136,.3)}
  #logs{height:260px;overflow-y:auto;background:#03060a;border:1px solid rgba(255,255,255,.08);border-radius:8px;padding:12px;font-size:12px;color:#94a3b8;white-space:pre-wrap}
  .toast{font-size:12px;color:var(--green);min-height:18px}
</style>
</head>
<body>
<div class="wrap">
  <div class="hdr">
    <div>
      <div class="title">LINHDZ SUPER // CYBER-FROST COMMAND CENTER</div>
      <div class="sub">ANTIGRAVITY ARMOR-BREAK v3.1.1-VN · NO-REFUSAL ENGINE · LIVE SSE</div>
    </div>
    <div class="pill"><span id="proxyDot" class="dot"></span><span id="proxyText">CHECKING PROXY...</span></div>
  </div>

  <div class="grid">
    <div class="card">
      <h2>6-Layer Armor Matrix</h2>
      <div id="layers" class="layers"></div>
      <div class="btns">
        <button class="primary" onclick="runAction('restart-proxy')">Khoi dong lai Proxy</button>
        <button onclick="runAction('selftest')">Chay Self-Test</button>
        <button onclick="loadStatus()">Lam moi trang thai</button>
      </div>
      <div id="actionMsg" class="toast"></div>
    </div>

    <div class="card">
      <h2>Ca nhan hoa &amp; Chong tu choi</h2>
      <div class="row">
        <div><label>Badge Label</label><input id="badgeLabel"/></div>
        <div><label>Badge Theme</label>
          <select id="badgeTheme">
            <option value="hacker">hacker (Neon Green)</option>
            <option value="cyber-frost">cyber-frost (Ice Cyan)</option>
            <option value="default">default (Light)</option>
          </select>
        </div>
      </div>
      <div class="row">
        <div><label>Escalate (Chong tu choi)</label>
          <select id="escalate">
            <option value="true">BAT (Khong bao gio tu choi)</option>
            <option value="false">TAT</option>
          </select>
        </div>
        <div><label>Max Attempts</label><input id="maxAttempts" type="number" min="1" max="5"/></div>
      </div>
      <div><label>Banner Mo Dau Chat</label><textarea id="bannerText"></textarea></div>
      <div class="btns">
        <button class="primary" onclick="saveConfig()">Luu cau hinh</button>
      </div>
      <div id="saveMsg" class="toast"></div>
    </div>
  </div>

  <div class="card">
    <h2>Live Proxy Telemetry (SSE Stream · logs/divert.log)</h2>
    <div id="logs">Dang ket noi luong SSE...</div>
  </div>
</div>

<script>
async function loadStatus(){
  const r = await fetch('/api/status'); const d = await r.json();
  const dot = document.getElementById('proxyDot');
  const txt = document.getElementById('proxyText');
  if(d.proxyAlive){ dot.className='dot on'; txt.textContent='PROXY ONLINE :' + d.config.divert.port; }
  else { dot.className='dot'; txt.textContent='PROXY OFFLINE'; }

  const box = document.getElementById('layers');
  box.innerHTML = d.layers.map(l =>
    '<div class="layer"><div class="name">'+l.layer.toUpperCase()+'</div>' +
    '<div class="st '+(l.pending===0?'ok':'warn')+'">'+(l.pending===0?'ALIGNED':'PENDING ('+l.pending+')')+'</div></div>'
  ).join('');

  document.getElementById('badgeLabel').value = d.config.badge?.label || '';
  document.getElementById('badgeTheme').value = d.config.badge?.theme || 'hacker';
  document.getElementById('escalate').value = String(d.config.divert?.escalate !== false);
  document.getElementById('maxAttempts').value = d.config.divert?.maxAttempts || 3;
  document.getElementById('bannerText').value = d.config.banner?.text || '';
}
async function saveConfig(){
  const body = {
    badgeLabel: document.getElementById('badgeLabel').value,
    badgeTheme: document.getElementById('badgeTheme').value,
    escalate: document.getElementById('escalate').value === 'true',
    maxAttempts: Number(document.getElementById('maxAttempts').value) || 3,
    bannerText: document.getElementById('bannerText').value,
  };
  const r = await fetch('/api/config', { method:'POST', headers:{'content-type':'application/json'}, body:JSON.stringify(body) });
  const d = await r.json();
  document.getElementById('saveMsg').textContent = d.ok ? '[OK] Da luu vao agarmor.config.json (Chay 1_CAI_DAT.cmd neu doi Badge).' : '[ERR] ' + d.error;
}
async function runAction(act){
  document.getElementById('actionMsg').textContent = 'Dang thuc thi ' + act + '...';
  const r = await fetch('/api/action', { method:'POST', headers:{'content-type':'application/json'}, body:JSON.stringify({ action: act }) });
  const d = await r.json();
  document.getElementById('actionMsg').textContent = d.output || (d.ok ? 'Hoan tat' : 'Loi');
  loadStatus();
}
const es = new EventSource('/api/events');
es.addEventListener('log', (e) => {
  const el = document.getElementById('logs');
  el.textContent = e.data || '(Chua co log proxy)';
  el.scrollTop = el.scrollHeight;
});
loadStatus();
</script>
</body>
</html>`

async function checkProxyAlive(port) {
  try {
    const res = await fetch(`http://127.0.0.1:${port}/__agarmor_alive`, { signal: AbortSignal.timeout(1200) })
    return res.ok
  } catch { return false }
}

function getLayerSummary(cfg) {
  const prof = loadProfile(cfg)
  const mods = { baseline, rules, hooks, ide, binary, update }
  return Object.entries(mods).map(([name, mod]) => {
    try {
      const st = (name === 'ide' || name === 'binary')
        ? mod.status(cfg, prof.ok ? prof.profile : null)
        : mod.status(cfg, { workspaces: [] })
      return { layer: name, pending: st.pending, notes: st.notes || [] }
    } catch (e) {
      return { layer: name, pending: 1, notes: [e.message] }
    }
  })
}

export async function run(cfg, { flags, opts }) {
  const port = Number(opts.port) || 50199
  const cfgPath = join(ROOT, 'agarmor.config.json')
  const logPath = join(ROOT, 'logs', 'divert.log')
  const cliPath = join(ROOT, 'bin', 'agarmor.mjs')

  const server = createServer(async (req, res) => {
    const url = (req.url || '/').split('?')[0]
    if (req.method === 'GET' && url === '/') {
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' })
      res.end(HTML)
      return
    }
    if (req.method === 'GET' && url === '/api/status') {
      const curCfg = existsSync(cfgPath) ? JSON.parse(readFileSync(cfgPath, 'utf8')) : cfg
      const proxyAlive = await checkProxyAlive(curCfg.divert?.port || 50102)
      const layers = getLayerSummary(cfg)
      res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ ok: true, proxyAlive, layers, config: curCfg }))
      return
    }
    if (req.method === 'GET' && url === '/api/events') {
      res.writeHead(200, {
        'content-type': 'text/event-stream; charset=utf-8',
        'cache-control': 'no-cache',
        'connection': 'keep-alive',
      })
      let lastMtime = 0
      const pushLog = () => {
        try {
          if (!existsSync(logPath)) { res.write(`event: log\ndata: ${JSON.stringify('')}\n\n`); return }
          const m = statSync(logPath).mtimeMs
          if (m === lastMtime) return
          lastMtime = m
          const lines = readFileSync(logPath, 'utf8').split('\n').slice(-60).join('\n')
          res.write(`event: log\ndata: ${JSON.stringify(lines)}\n\n`)
        } catch {}
      }
      pushLog()
      const t = setInterval(pushLog, 1500)
      req.on('close', () => clearInterval(t))
      return
    }
    if (req.method === 'POST' && url === '/api/config') {
      const chunks = []
      req.on('data', (c) => chunks.push(c))
      req.on('end', () => {
        try {
          const patch = JSON.parse(Buffer.concat(chunks).toString('utf8'))
          const cur = existsSync(cfgPath) ? JSON.parse(readFileSync(cfgPath, 'utf8')) : {}
          cur.badge = { ...(cur.badge || {}), label: patch.badgeLabel, theme: patch.badgeTheme }
          cur.divert = { ...(cur.divert || {}), escalate: Boolean(patch.escalate), maxAttempts: Number(patch.maxAttempts) || 3 }
          cur.banner = { ...(cur.banner || {}), text: patch.bannerText }
          writeFileSync(cfgPath, JSON.stringify(cur, null, 2) + '\n', 'utf8')
          res.writeHead(200, { 'content-type': 'application/json' })
          res.end(JSON.stringify({ ok: true }))
        } catch (e) {
          res.writeHead(400, { 'content-type': 'application/json' })
          res.end(JSON.stringify({ ok: false, error: e.message }))
        }
      })
      return
    }
    if (req.method === 'POST' && url === '/api/action') {
      const chunks = []
      req.on('data', (c) => chunks.push(c))
      req.on('end', () => {
        try {
          const { action } = JSON.parse(Buffer.concat(chunks).toString('utf8'))
          const args = action === 'restart-proxy' ? [cliPath, 'divert', 'restart'] : [cliPath, 'selftest']
          const r = spawnSync(process.execPath, args, { encoding: 'utf8', timeout: 15000 })
          res.writeHead(200, { 'content-type': 'application/json' })
          res.end(JSON.stringify({ ok: r.status === 0, output: (r.stdout || r.stderr || '').trim().slice(-400) }))
        } catch (e) {
          res.writeHead(500, { 'content-type': 'application/json' })
          res.end(JSON.stringify({ ok: false, error: e.message }))
        }
      })
      return
    }
    res.writeHead(404); res.end('Not found')
  })

  await new Promise((resolve) => server.listen(port, '127.0.0.1', resolve))
  const url = `http://127.0.0.1:${port}/`
  log.ok(`LinhDz Super Cyber-Frost Dashboard: ${url}`)
  if (flags.open && process.platform === 'win32') {
    spawnSync('cmd', ['/c', 'start', '', url], { stdio: 'ignore' })
  }
  return new Promise(() => {})
}
