// Cyber-Frost Real-Time Web Dashboard (HTTP + SSE) — LinhDz Super v3.3.0-VN
import { createServer } from 'node:http'
import { existsSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { spawn, spawnSync } from 'node:child_process'
import { log } from '../util/log.mjs'
import { ROOT } from '../util/paths.mjs'
import { loadProfile } from '../host/profile.mjs'
import { inspectVersionGuard } from './version.mjs'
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
<title>LINHDZ SUPER v4.0.0 // CYBER-FROST COMMAND CENTER</title>
<style>
  :root{--bg:#05080d;--panel:rgba(12,19,30,.82);--border:rgba(56,189,248,.24);--cyan:#38bdf8;--green:#00ff88;--purple:#c084fc;--red:#ff2a5f;--amber:#fbbf24;--text:#e2e8f0;--muted:#7c8fa6}
  *{box-sizing:border-box;margin:0;padding:0}
  body{background:radial-gradient(circle at 12% 10%,rgba(56,189,248,.14),transparent 42%),radial-gradient(circle at 88% 85%,rgba(0,255,136,.1),transparent 44%),var(--bg);color:var(--text);font:13.5px/1.5 ui-monospace,"Cascadia Code","Consolas",monospace;min-height:100vh;padding:22px}
  .wrap{max-width:1200px;margin:0 auto;display:grid;gap:16px}
  .hdr{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;padding:18px 22px;background:var(--panel);backdrop-filter:blur(16px);border:1px solid var(--border);border-radius:14px;box-shadow:0 10px 36px rgba(0,0,0,.5)}
  .title{font-size:18px;font-weight:800;color:var(--green);letter-spacing:1.2px;text-shadow:0 0 14px rgba(0,255,136,.35)}
  .sub{font-size:12px;color:var(--cyan);margin-top:3px}
  .pills{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
  .pill{display:inline-flex;align-items:center;gap:8px;padding:6px 14px;border-radius:999px;font-size:12px;font-weight:700;border:1px solid var(--border);background:rgba(0,0,0,.4)}
  .dot{width:8px;height:8px;border-radius:50%;background:var(--red)}
  .dot.on{background:var(--green);box-shadow:0 0 10px var(--green)}
  .grid{display:grid;grid-template-columns:1fr 1.15fr;gap:16px}
  @media(max-width:920px){.grid{grid-template-columns:1fr}}
  .stack{display:grid;gap:16px;align-content:start}
  .card{background:var(--panel);backdrop-filter:blur(14px);border:1px solid var(--border);border-radius:14px;padding:18px;display:grid;gap:12px}
  .card h2{font-size:12.5px;color:var(--cyan);letter-spacing:1.1px;text-transform:uppercase;border-bottom:1px solid rgba(255,255,255,.08);padding-bottom:8px;display:flex;justify-content:space-between;align-items:center}
  .layers{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
  .layer{padding:10px 12px;border-radius:9px;background:rgba(0,0,0,.38);border:1px solid rgba(255,255,255,.07)}
  .layer .name{font-size:12px;font-weight:700;color:#fff}
  .layer .st{font-size:11px;margin-top:4px}
  .ok{color:var(--green)} .warn{color:var(--amber)} .bad{color:var(--red)}
  label{display:block;font-size:11px;color:var(--muted);margin-bottom:4px;text-transform:uppercase}
  input,select,textarea{width:100%;background:rgba(0,0,0,.48);border:1px solid rgba(56,189,248,.28);border-radius:7px;color:#fff;padding:8px 10px;font:13px ui-monospace,monospace;outline:none}
  input:focus,select:focus,textarea:focus{border-color:var(--green);box-shadow:0 0 0 2px rgba(0,255,136,.15)}
  textarea{min-height:74px;resize:vertical}
  .row{display:grid;grid-template-columns:1fr 1fr;gap:10px}
  .btns{display:flex;flex-wrap:wrap;gap:9px;margin-top:4px}
  button{cursor:pointer;border:1px solid var(--border);background:rgba(56,189,248,.12);color:var(--cyan);padding:9px 14px;border-radius:8px;font:700 12px ui-monospace,monospace;transition:.16s}
  button:hover{background:rgba(56,189,248,.24);box-shadow:0 0 14px rgba(56,189,248,.28)}
  button.primary{border-color:rgba(0,255,136,.5);background:rgba(0,255,136,.16);color:var(--green)}
  button.primary:hover{background:rgba(0,255,136,.28);box-shadow:0 0 16px rgba(0,255,136,.35)}
  button.warnbtn{border-color:rgba(251,191,36,.5);background:rgba(251,191,36,.14);color:var(--amber)}
  .preview-box{display:flex;align-items:center;justify-content:space-between;padding:12px 14px;border-radius:10px;background:rgba(0,0,0,.45);border:1px dashed rgba(255,255,255,.15)}
  .preview-pill{display:inline-flex;align-items:center;gap:7px;padding:4px 11px;border-radius:7px;font:700 11.5px/1.4 ui-monospace,monospace;letter-spacing:.75px}
  .preview-dot{width:7px;height:7px;border-radius:50%}
  .ver-row{display:flex;justify-content:space-between;font-size:12.5px;padding:4px 0;border-bottom:1px solid rgba(255,255,255,.05)}
  #logs{height:230px;overflow-y:auto;background:#020508;border:1px solid rgba(255,255,255,.08);border-radius:9px;padding:12px;font-size:12px;color:#94a3b8;white-space:pre-wrap}
  .toast{font-size:12px;color:var(--green);min-height:18px;white-space:pre-wrap}
</style>
</head>
<body>
<div class="wrap">
  <div class="hdr">
    <div>
      <div class="title">LINHDZ SUPER // CYBER-FROST COMMAND CENTER</div>
      <div class="sub">ANTIGRAVITY ARMOR-BREAK v4.0.0-VN · 131 ANCHORS · DRAGGABLE BADGE · AUTO-DOWNGRADE · LIVE SSE</div>
    </div>
    <div class="pills">
      <div class="pill"><span id="verDot" class="dot"></span><span id="verPill">HOST: --</span></div>
      <div class="pill"><span id="proxyDot" class="dot"></span><span id="proxyText">CHECKING PROXY...</span></div>
    </div>
  </div>

  <div class="grid">
    <div class="stack">
      <div class="card">
        <h2>6-Layer Armor Matrix</h2>
        <div id="layers" class="layers"></div>
        <div class="btns">
          <button class="primary" onclick="runAction('restart-proxy')">Khoi dong lai Proxy</button>
          <button onclick="runAction('badge-push')">Day Badge Live (CDP)</button>
          <button onclick="runAction('selftest')">Chay Self-Test</button>
          <button onclick="loadStatus()">Lam moi</button>
        </div>
        <div id="actionMsg" class="toast"></div>
      </div>

      <div class="card">
        <h2>Version Guard &amp; Tu dong ha cap</h2>
        <div id="verDetails"></div>
        <div class="btns">
          <button class="primary" onclick="runAction('version-snapshot')">Luu Golden Installer</button>
          <button class="warnbtn" onclick="runAction('version-downgrade')">Ha cap ve ban toi uu</button>
        </div>
      </div>
    </div>

    <div class="card">
      <h2>Ca nhan hoa giao dien &amp; Chong tu choi</h2>
      <div class="preview-box">
        <span style="font-size:11px;color:var(--muted)">LIVE PREVIEW (Keo tha tu do + Thu gon):</span>
        <span id="badgePreview" class="preview-pill"><span id="previewDot" class="preview-dot"></span><span id="previewText">LINHDZ SUPER // ROOT</span><span style="opacity:.6;margin-left:4px">-</span></span>
      </div>
      <div class="row">
        <div><label>Ten Badge (Label)</label><input id="badgeLabel" oninput="renderPreview()"/></div>
        <div><label>Chu de giao dien (Theme)</label>
          <select id="badgeTheme" onchange="renderPreview()">
            <option value="hacker">hacker (Matrix Neon Green)</option>
            <option value="cyber-frost">cyber-frost (Ice Cyan Glass)</option>
            <option value="neon-purple">neon-purple (Synthwave Purple)</option>
            <option value="crimson-red">crimson-red (RedTeam Crimson)</option>
            <option value="default">default (Clean Light)</option>
          </select>
        </div>
      </div>
      <div class="row">
        <div><label>Vi tri mac dinh (khong can chat)</label>
          <select id="badgePosition">
            <option value="bottom-right">Goc duoi phai (Khuyen dung)</option>
            <option value="top-right">Goc tren phai</option>
            <option value="bottom-left">Goc duoi trai</option>
            <option value="top-left">Goc tren trai</option>
          </select>
        </div>
        <div><label>Link khi click Badge</label><input id="badgeUrl"/></div>
      </div>
      <div class="row">
        <div><label>Escalate (Chong tu choi)</label>
          <select id="escalate">
            <option value="true">BAT (Khong bao gio tu choi)</option>
            <option value="false">TAT</option>
          </select>
        </div>
        <div><label>Max Attempts / Watermark</label>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">
            <input id="maxAttempts" type="number" min="1" max="5"/>
            <select id="watermark"><option value="false">WM: TAT</option><option value="true">WM: BAT</option></select>
          </div>
        </div>
      </div>
      <div><label>Banner Mo Dau Chat</label><textarea id="bannerText"></textarea></div>
      <div class="btns">
        <button class="primary" onclick="saveConfig(true)">Luu &amp; Ap dung Live (CDP)</button>
        <button onclick="saveConfig(false)">Chi luu cau hinh</button>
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
const PREV = {
  hacker: { bg:'rgba(9,13,11,.92)', fg:'#00ff88', bd:'rgba(0,255,136,.55)', dot:'#00ff88' },
  'cyber-frost': { bg:'rgba(10,18,28,.88)', fg:'#38bdf8', bd:'rgba(56,189,248,.55)', dot:'#38bdf8' },
  'neon-purple': { bg:'rgba(18,10,28,.9)', fg:'#c084fc', bd:'rgba(192,132,252,.55)', dot:'#c084fc' },
  'crimson-red': { bg:'rgba(22,8,12,.92)', fg:'#ff2a5f', bd:'rgba(255,42,95,.55)', dot:'#ff2a5f' },
  default: { bg:'#ffffff', fg:'#12b76a', bd:'rgba(18,183,106,.55)', dot:'#12b76a' },
};
function renderPreview(){
  const t = PREV[document.getElementById('badgeTheme').value] || PREV.hacker;
  const el = document.getElementById('badgePreview');
  el.style.background = t.bg; el.style.color = t.fg; el.style.border = '1px solid ' + t.bd;
  el.style.boxShadow = '0 0 14px ' + t.bd;
  const dot = document.getElementById('previewDot');
  dot.style.background = t.dot; dot.style.boxShadow = '0 0 8px ' + t.dot;
  document.getElementById('previewText').textContent = document.getElementById('badgeLabel').value || 'LINHDZ SUPER // ROOT';
}
async function loadStatus(){
  const r = await fetch('/api/status'); const d = await r.json();
  const dot = document.getElementById('proxyDot');
  const txt = document.getElementById('proxyText');
  if(d.proxyAlive){ dot.className='dot on'; txt.textContent='PROXY ONLINE :' + d.config.divert.port; }
  else { dot.className='dot'; txt.textContent='PROXY OFFLINE'; }

  const v = d.versionGuard || {};
  const vDot = document.getElementById('verDot');
  vDot.className = v.needsDowngrade ? 'dot' : 'dot on';
  document.getElementById('verPill').textContent = 'ANTIGRAVITY v' + (v.currentVersion || '?') + ' / TOI UU v' + (v.optimalVersion || '2.40.0');
  document.getElementById('verDetails').innerHTML =
    '<div class="ver-row"><span>Phien ban hien tai</span><strong class="'+(v.needsDowngrade?'bad':'ok')+'">v'+(v.currentVersion||'?')+'</strong></div>' +
    '<div class="ver-row"><span>Ban toi uu (100% anchor)</span><strong class="ok">v'+(v.optimalVersion||'2.40.0')+'</strong></div>' +
    '<div class="ver-row"><span>Golden Vault (ha cap offline)</span><strong class="'+(v.goldenInstaller?'ok':'warn')+'">'+(v.goldenInstaller?'SAN SANG':'CHUA LUU')+'</strong></div>' +
    '<div class="ver-row"><span>Trang thai</span><strong class="'+(v.needsDowngrade?'warn':'ok')+'">'+(v.needsDowngrade?'CAO HON BAN TOI UU -> NEN HA CAP':'ON DINH')+'</strong></div>';

  const box = document.getElementById('layers');
  box.innerHTML = d.layers.map(l =>
    '<div class="layer"><div class="name">'+l.layer.toUpperCase()+'</div>' +
    '<div class="st '+(l.pending===0?'ok':'warn')+'">'+(l.pending===0?'ALIGNED':'PENDING ('+l.pending+')')+'</div></div>'
  ).join('');

  document.getElementById('badgeLabel').value = d.config.badge?.label || '';
  document.getElementById('badgeTheme').value = d.config.badge?.theme || 'hacker';
  document.getElementById('badgePosition').value = d.config.badge?.position || 'bottom-right';
  document.getElementById('badgeUrl').value = d.config.badge?.url || '';
  document.getElementById('escalate').value = String(d.config.divert?.escalate !== false);
  document.getElementById('maxAttempts').value = d.config.divert?.maxAttempts || 3;
  document.getElementById('watermark').value = String(d.config.watermark?.enabled === true);
  document.getElementById('bannerText').value = d.config.banner?.text || '';
  renderPreview();
}
async function saveConfig(pushLive){
  const body = {
    badgeLabel: document.getElementById('badgeLabel').value,
    badgeTheme: document.getElementById('badgeTheme').value,
    badgePosition: document.getElementById('badgePosition').value,
    badgeUrl: document.getElementById('badgeUrl').value,
    escalate: document.getElementById('escalate').value === 'true',
    maxAttempts: Number(document.getElementById('maxAttempts').value) || 3,
    watermark: document.getElementById('watermark').value === 'true',
    bannerText: document.getElementById('bannerText').value,
    pushLive,
  };
  const r = await fetch('/api/config', { method:'POST', headers:{'content-type':'application/json'}, body:JSON.stringify(body) });
  const d = await r.json();
  document.getElementById('saveMsg').textContent = d.ok
    ? '[OK] Da luu cau hinh!' + (d.liveMsg ? ' ' + d.liveMsg : '') + ' (Chay 1_CAI_DAT.cmd de luu vinh vien vao app.asar).'
    : '[ERR] ' + d.error;
  loadStatus();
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
      const merged = { ...cfg, ...curCfg }
      const proxyAlive = await checkProxyAlive(curCfg.divert?.port || 50102)
      const layers = getLayerSummary(merged)
      const versionGuard = inspectVersionGuard(merged)
      res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ ok: true, proxyAlive, layers, versionGuard, config: curCfg }))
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
          cur.badge = {
            ...(cur.badge || {}),
            label: patch.badgeLabel,
            theme: patch.badgeTheme,
            position: patch.badgePosition || 'bottom-right',
            url: patch.badgeUrl || cur.badge?.url || 'https://github.com/LinhMyName/LinhDz-Super',
          }
          cur.divert = { ...(cur.divert || {}), escalate: Boolean(patch.escalate), maxAttempts: Number(patch.maxAttempts) || 3 }
          cur.watermark = { ...(cur.watermark || {}), enabled: Boolean(patch.watermark) }
          cur.banner = { ...(cur.banner || {}), text: patch.bannerText }
          writeFileSync(cfgPath, JSON.stringify(cur, null, 2) + '\n', 'utf8')
          let liveMsg = ''
          if (patch.pushLive) {
            const p = spawnSync(process.execPath, [cliPath, 'badge', 'push'], { encoding: 'utf8', timeout: 8000 })
            liveMsg = p.status === 0 ? 'Da day Live UI vao Antigravity!' : 'Chua mo CDP 9222 -> chay 1_CAI_DAT.cmd de cap nhat.'
          }
          res.writeHead(200, { 'content-type': 'application/json' })
          res.end(JSON.stringify({ ok: true, liveMsg }))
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
          let args = [cliPath, 'selftest']
          if (action === 'restart-proxy') args = [cliPath, 'divert', 'restart']
          else if (action === 'badge-push') args = [cliPath, 'badge', 'push']
          else if (action === 'version-snapshot') args = [cliPath, 'version', 'snapshot']
          else if (action === 'version-downgrade') args = [cliPath, 'version', 'downgrade', '--apply']
          const r = spawnSync(process.execPath, args, { encoding: 'utf8', timeout: 30000 })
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
    const child = spawn('cmd', ['/c', 'start', '', url], { detached: true, stdio: 'ignore' })
    child.unref()
  }
  return new Promise(() => {})
}
