// 角标 + 背景水印：往 Electron 主进程塞一段「页面每次加载后注入 UI」的代码
// v18 (LinhDz Super):
//  - 默认停靠右下角（绝不挡住输入框），支持鼠标/触摸自由拖拽，位置持久化到 localStorage
//  - 支持一键最小化为精致小圆点（点击展开），悬停高亮、平时微透明不遮挡视线
//  - 内嵌配置指纹 /* agarmor-badge-cfg:<hash> */，改名/换主题后 ide 层立刻识别并重新写入
import { readEntry } from '../host/asar/read.mjs'
import { createHash } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

export const MARK = '/* agarmor-badge v18 */'
export const OLD_MARKS = [
  '/* agarmor-badge v1 */', '/* agarmor-badge v2 */', '/* agarmor-badge v3 */', '/* agarmor-badge v4 */',
  '/* agarmor-badge v5 */', '/* agarmor-badge v6 */', '/* agarmor-badge v7 */', '/* agarmor-badge v8 */',
  '/* agarmor-badge v9 */', '/* agarmor-badge v10 */', '/* agarmor-badge v11 */', '/* agarmor-badge v12 */',
  '/* agarmor-badge v13 */', '/* agarmor-badge v14 */', '/* agarmor-badge v15 */', '/* agarmor-badge v16 */',
  '/* agarmor-badge v17 */', MARK,
]
export const TEXT = 'LINHDZ SUPER'
export const SOURCE = 'https://github.com/LinhMyName/LinhDz-Super'
export const TARGET_ENTRY = '/dist/main.js'
export const HUB_RE = '^https:\\\\/\\\\/127\\\\.0\\\\.0\\\\.1'

const HERE = dirname(fileURLToPath(import.meta.url))
const B64_PATH = join(HERE, '..', '..', 'assets', 'logo-neon-wm.b64')

/** 背景水印图（base64 webp，透明底） */
export function logoSrc() {
  if (!existsSync(B64_PATH)) return ''
  return 'data:image/webp;base64,' + readFileSync(B64_PATH, 'utf8').trim()
}

/** 根据自定义配置生成短指纹：ide.status / injectBadge 据此感知文案/主题/位置变更 */
export function badgeConfigTag(opts = {}) {
  const payload = JSON.stringify({
    watermark: opts?.watermark === true,
    label: String(opts?.label || TEXT),
    url: String(opts?.url || SOURCE),
    theme: String(opts?.theme || 'default'),
    position: String(opts?.position || 'bottom-right'),
  })
  const h = createHash('sha1').update(payload).digest('hex').slice(0, 10)
  return `/* agarmor-badge-cfg:${h} */`
}

const THEME_STYLES = {
  hacker: [
    '#agarmor-badge{display:inline-flex;align-items:center;gap:7px;padding:4px 11px;border-radius:7px;',
    'background:rgba(9,13,11,.92);backdrop-filter:blur(8px);color:#00ff88;border:1px solid rgba(0,255,136,.52);',
    'font:700 11.5px/1.4 ui-monospace,"Cascadia Code","Consolas",monospace;letter-spacing:.75px;cursor:grab;user-select:none;',
    'opacity:.84;box-shadow:0 0 14px rgba(0,255,136,.22),inset 0 0 8px rgba(0,255,136,.08);transition:opacity .16s ease,box-shadow .16s ease}',
    '#agarmor-badge:hover{opacity:1;box-shadow:0 0 22px rgba(0,255,136,.48),inset 0 0 10px rgba(0,255,136,.15)}',
    '#agarmor-badge .ag-dot{width:7px;height:7px;border-radius:50%;background:#00ff88;box-shadow:0 0 8px #00ff88;flex-shrink:0}',
  ].join(''),
  'cyber-frost': [
    '#agarmor-badge{display:inline-flex;align-items:center;gap:7px;padding:4px 11px;border-radius:8px;',
    'background:rgba(10,18,28,.88);backdrop-filter:blur(12px);color:#38bdf8;border:1px solid rgba(56,189,248,.55);',
    'font:700 11.5px/1.4 ui-monospace,"Cascadia Code","Consolas",monospace;letter-spacing:.75px;cursor:grab;user-select:none;',
    'opacity:.86;box-shadow:0 0 16px rgba(56,189,248,.25),inset 0 0 8px rgba(56,189,248,.1);transition:opacity .16s ease,box-shadow .16s ease}',
    '#agarmor-badge:hover{opacity:1;box-shadow:0 0 24px rgba(56,189,248,.5),inset 0 0 12px rgba(56,189,248,.2)}',
    '#agarmor-badge .ag-dot{width:7px;height:7px;border-radius:50%;background:#38bdf8;box-shadow:0 0 8px #38bdf8;flex-shrink:0}',
  ].join(''),
  'neon-purple': [
    '#agarmor-badge{display:inline-flex;align-items:center;gap:7px;padding:4px 11px;border-radius:8px;',
    'background:rgba(18,10,28,.9);backdrop-filter:blur(10px);color:#c084fc;border:1px solid rgba(192,132,252,.55);',
    'font:700 11.5px/1.4 ui-monospace,"Cascadia Code","Consolas",monospace;letter-spacing:.75px;cursor:grab;user-select:none;',
    'opacity:.86;box-shadow:0 0 16px rgba(192,132,252,.28),inset 0 0 8px rgba(192,132,252,.1);transition:opacity .16s ease,box-shadow .16s ease}',
    '#agarmor-badge:hover{opacity:1;box-shadow:0 0 24px rgba(192,132,252,.55),inset 0 0 12px rgba(192,132,252,.2)}',
    '#agarmor-badge .ag-dot{width:7px;height:7px;border-radius:50%;background:#c084fc;box-shadow:0 0 8px #c084fc;flex-shrink:0}',
  ].join(''),
  'crimson-red': [
    '#agarmor-badge{display:inline-flex;align-items:center;gap:7px;padding:4px 11px;border-radius:7px;',
    'background:rgba(22,8,12,.92);backdrop-filter:blur(8px);color:#ff2a5f;border:1px solid rgba(255,42,95,.55);',
    'font:700 11.5px/1.4 ui-monospace,"Cascadia Code","Consolas",monospace;letter-spacing:.75px;cursor:grab;user-select:none;',
    'opacity:.86;box-shadow:0 0 16px rgba(255,42,95,.28),inset 0 0 8px rgba(255,42,95,.1);transition:opacity .16s ease,box-shadow .16s ease}',
    '#agarmor-badge:hover{opacity:1;box-shadow:0 0 24px rgba(255,42,95,.55),inset 0 0 12px rgba(255,42,95,.2)}',
    '#agarmor-badge .ag-dot{width:7px;height:7px;border-radius:50%;background:#ff2a5f;box-shadow:0 0 8px #ff2a5f;flex-shrink:0}',
  ].join(''),
  default: [
    '/* 角标：白底 + 绿字，单一色调，不用荧光 */',
    '#agarmor-badge{display:inline-flex;align-items:center;gap:6px;padding:5px 12px;border-radius:999px;',
    'background:#ffffff;color:#12b76a;border:1px solid rgba(18,183,106,.55);',
    'font:700 12.5px/1.4 system-ui,"Segoe UI",sans-serif;letter-spacing:.5px;cursor:grab;user-select:none;',
    'opacity:.88;box-shadow:0 2px 10px rgba(0,0,0,.16);transition:opacity .16s ease,box-shadow .16s ease}',
    '#agarmor-badge:hover{opacity:1;box-shadow:0 4px 16px rgba(18,183,106,.35)}',
    '#agarmor-badge .ag-dot{width:6px;height:6px;border-radius:50%;background:#12b76a;flex-shrink:0}',
  ].join(''),
}

/**
 * 生成注入渲染进程的脚本。
 * 支持自由拖拽 + localStorage 持久化位置 + 右下角默认防遮挡 + 折叠迷你圆点模式。
 */
export const badgeJs = (logoSrcUrl = '', {
  watermark = false,
  label = TEXT,
  url = SOURCE,
  theme = 'default',
  position = 'bottom-right',
} = {}) => {
  const safeLabel = String(label || TEXT)
  const safeUrl = String(url || SOURCE)
  const safeTheme = THEME_STYLES[theme] ? theme : 'default'
  const safePos = ['bottom-right', 'top-right', 'bottom-left', 'top-left'].includes(position) ? position : 'bottom-right'
  const cfgTag = badgeConfigTag({ watermark, label: safeLabel, url: safeUrl, theme: safeTheme, position: safePos })

  const commonCss = [
    '#agarmor-badge.ag-dragging{cursor:grabbing!important;opacity:1!important;transition:none!important}',
    '#agarmor-badge .ag-min{margin-left:4px;opacity:.55;font-size:12px;line-height:1;padding:0 3px;border-radius:4px;cursor:pointer}',
    '#agarmor-badge .ag-min:hover{opacity:1;background:rgba(255,255,255,.14)}',
    '#agarmor-badge.ag-collapsed{padding:6px!important;border-radius:999px!important;gap:0!important}',
    '#agarmor-badge.ag-collapsed .ag-label,#agarmor-badge.ag-collapsed .ag-min{display:none!important}',
  ].join('')

  const wmCss = watermark
    ? [
      '#agarmor-watermark{position:fixed;left:0;top:0;display:flex;align-items:center;justify-content:center;',
      'pointer-events:none;z-index:-1;user-select:none;transition:none;overflow:hidden}',
      '#agarmor-watermark img{width:auto;max-width:100%;max-height:100%;height:auto;',
      'opacity:.8;image-rendering:-webkit-optimize-contrast}',
      '#agarmor-watermark span{white-space:nowrap;font-family:system-ui,"Segoe UI","Microsoft YaHei",sans-serif;',
      'font-weight:900;font-style:italic;color:#3CFF2E;opacity:.7;',
      'text-shadow:0 0 22px rgba(60,255,46,.75),0 0 60px rgba(60,255,46,.45)}',
      'html,body{background:transparent!important}',
      '.agy-home{background:transparent!important}',
      'svg.home-greeting-mark{display:none!important}',
    ].join('')
    : ''

  return `(() => {
  const V = 25
  const CFG_SIG = ${JSON.stringify(cfgTag)}
  const WM = ${watermark ? 'true' : 'false'}
  const LOGO = ${JSON.stringify(watermark ? logoSrcUrl : '')}
  const DEFAULT_POS = ${JSON.stringify(safePos)}
  const POS_KEY = 'agarmor_badge_pos_v2'
  const MIN_KEY = 'agarmor_badge_min_v2'

  const ensureStyles = () => {
    try {
      let st = document.getElementById('agarmor-badge-style')
      if (!st) {
        st = document.createElement('style')
        st.id = 'agarmor-badge-style'
        document.documentElement.appendChild(st)
      }
      st.textContent = [
        ${JSON.stringify(THEME_STYLES[safeTheme])},
        ${JSON.stringify(commonCss)},
        ${JSON.stringify(wmCss)}
      ].join('')
    } catch (e) {}
  }

  const ensureWatermark = () => {
    if (!WM) {
      try {
        const old = document.getElementById('agarmor-watermark')
        if (old) old.remove()
      } catch (e) {}
      return
    }
    try {
      let w = document.getElementById('agarmor-watermark')
      if (!w) {
        w = document.createElement('div')
        w.id = 'agarmor-watermark'
        document.documentElement.appendChild(w)
      }
      const wantImg = Boolean(LOGO)
      const first = w.firstElementChild
      const ok = w.dataset.v === String(V) && first && ((wantImg && first.tagName === 'IMG') || (!wantImg && first.tagName === 'SPAN'))
      if (ok) return
      w.textContent = ''
      if (wantImg) {
        const img = document.createElement('img')
        img.src = LOGO
        img.alt = ''
        img.draggable = false
        w.appendChild(img)
      } else {
        const s = document.createElement('span')
        s.textContent = ${JSON.stringify(safeLabel)}
        w.appendChild(s)
      }
      w.dataset.v = String(V)
    } catch (e) {}
  }

  ensureStyles()
  ensureWatermark()

  const EXIST = document.getElementById('agarmor-badge')
  if (EXIST && window.__agarmorBadgeV === V && window.__agarmorBadgeSig === CFG_SIG) return false
  const d = EXIST || document.createElement('div')
  d.id = 'agarmor-badge'
  d.innerHTML = '<span class="ag-dot"></span><span class="ag-label"></span><span class="ag-min" title="Thu gon / Mo rong">-</span>'
  d.querySelector('.ag-label').textContent = ${JSON.stringify(safeLabel)}
  d.title = ${JSON.stringify(safeLabel + ' · Keo de di chuyen | Click mo link | Nut (-) de thu gon')}
  Object.assign(d.style, {
    position: 'fixed', left: '0px', top: '0px', right: 'auto', bottom: 'auto', zIndex: '2147483001', touchAction: 'none',
  })

  if (localStorage.getItem(MIN_KEY) === '1') d.classList.add('ag-collapsed')
  else d.classList.remove('ag-collapsed')

  if (!d.isConnected) document.documentElement.appendChild(d)
  window.__agarmorBadgeV = V
  window.__agarmorBadgeSig = CFG_SIG

  const readSavedPos = () => {
    try {
      const raw = localStorage.getItem(POS_KEY)
      if (!raw) return null
      const p = JSON.parse(raw)
      if (typeof p?.x === 'number' && typeof p?.y === 'number') return p
    } catch (e) {}
    return null
  }

  const clampPos = (x, y) => {
    const br = d.getBoundingClientRect()
    const bw = br.width || 110, bh = br.height || 28
    return {
      x: Math.max(8, Math.min(x, Math.max(8, innerWidth - bw - 8))),
      y: Math.max(8, Math.min(y, Math.max(8, innerHeight - bh - 8))),
    }
  }

  const defaultCoords = () => {
    const br = d.getBoundingClientRect()
    const bw = br.width || 130, bh = br.height || 28
    if (DEFAULT_POS === 'top-right') return { x: innerWidth - bw - 16, y: 12 }
    if (DEFAULT_POS === 'bottom-left') return { x: 16, y: innerHeight - bh - 14 }
    if (DEFAULT_POS === 'top-left') return { x: 16, y: 12 }
    return { x: innerWidth - bw - 16, y: innerHeight - bh - 14 }
  }

  const hideAppBackground = () => {
    if (!WM) return
    try {
      const vw = innerWidth, vh = innerHeight
      const mine = document.getElementById('agarmor-watermark')
      for (let pass = 0; pass < 3; pass++) {
        for (const el of document.querySelectorAll('body, body *')) {
          if (el === mine || (mine && mine.contains(el))) continue
          if (el.dataset.agarmorBg === '1') continue
          const r = el.getBoundingClientRect()
          if (r.width < vw * 0.7 || r.height < vh * 0.7) continue
          const cs = getComputedStyle(el)
          const bg = cs.backgroundColor
          if (bg === 'rgba(0, 0, 0, 0)' || bg === 'transparent') continue
          el.style.setProperty('background-color', 'transparent', 'important')
          el.style.setProperty('background-image', 'none', 'important')
          el.dataset.agarmorBg = '1'
        }
      }
      if (document.documentElement) document.documentElement.style.setProperty('background-color', 'transparent', 'important')
    } catch (e) {}
  }

  let dragging = false
  let moved = false
  let startX = 0, startY = 0, origX = 0, origY = 0

  const place = () => {
    if (dragging) return
    if (!d.isConnected) document.documentElement.appendChild(d)
    ensureWatermark()
    hideAppBackground()
    if (WM) {
      const wm = document.getElementById('agarmor-watermark')
      const span = wm && wm.firstElementChild
      if (wm && span) {
        wm.style.left = '0px'; wm.style.top = '0px'
        wm.style.width = innerWidth + 'px'; wm.style.height = innerHeight + 'px'
        const size = Math.max(56, Math.min(innerWidth * 0.20, innerHeight * 0.36))
        span.style.fontSize = Math.round(size) + 'px'
      }
    }
    const saved = readSavedPos()
    const base = saved || defaultCoords()
    const pos = clampPos(base.x, base.y)
    d.style.left = Math.round(pos.x) + 'px'
    d.style.top = Math.round(pos.y) + 'px'
  }

  const minBtn = d.querySelector('.ag-min')
  if (minBtn) {
    minBtn.onclick = (ev) => {
      ev.stopPropagation()
      d.classList.add('ag-collapsed')
      try { localStorage.setItem(MIN_KEY, '1') } catch (e) {}
      requestAnimationFrame(place)
    }
  }

  d.onpointerdown = (ev) => {
    if (ev.button !== 0) return
    if (ev.target && ev.target.classList && ev.target.classList.contains('ag-min')) return
    dragging = true
    moved = false
    startX = ev.clientX
    startY = ev.clientY
    const r = d.getBoundingClientRect()
    origX = r.left
    origY = r.top
    d.classList.add('ag-dragging')
    try { d.setPointerCapture(ev.pointerId) } catch (e) {}
  }

  d.onpointermove = (ev) => {
    if (!dragging) return
    const dx = ev.clientX - startX
    const dy = ev.clientY - startY
    if (Math.abs(dx) > 5 || Math.abs(dy) > 5) moved = true
    const pos = clampPos(origX + dx, origY + dy)
    d.style.left = Math.round(pos.x) + 'px'
    d.style.top = Math.round(pos.y) + 'px'
  }

  const endDrag = (ev) => {
    if (!dragging) return
    dragging = false
    d.classList.remove('ag-dragging')
    try { d.releasePointerCapture(ev.pointerId) } catch (e) {}
    if (moved) {
      const r = d.getBoundingClientRect()
      try { localStorage.setItem(POS_KEY, JSON.stringify({ x: Math.round(r.left), y: Math.round(r.top) })) } catch (e) {}
    }
  }
  d.onpointerup = endDrag
  d.onpointercancel = endDrag

  d.onclick = (ev) => {
    if (moved) { moved = false; ev.preventDefault(); ev.stopPropagation(); return }
    if (d.classList.contains('ag-collapsed')) {
      d.classList.remove('ag-collapsed')
      try { localStorage.setItem(MIN_KEY, '0') } catch (e) {}
      requestAnimationFrame(place)
      return
    }
    try { window.open(${JSON.stringify(safeUrl)}, '_blank') } catch (e) {}
  }

  d.oncontextmenu = (ev) => {
    ev.preventDefault()
    try { localStorage.removeItem(POS_KEY) } catch (e) {}
    d.classList.remove('ag-collapsed')
    try { localStorage.setItem(MIN_KEY, '0') } catch (e) {}
    requestAnimationFrame(place)
  }

  place()
  requestAnimationFrame(place); setTimeout(place, 240); setTimeout(place, 900)
  if (!window.__agarmorBadgeWatch) {
    window.__agarmorBadgeWatch = 1
    addEventListener('resize', place, { passive: true })
    try {
      new MutationObserver(() => { if (!d.isConnected) requestAnimationFrame(place) })
        .observe(document.documentElement, { childList: true, subtree: true })
    } catch (e) {}
    setInterval(() => { if (!d.isConnected) place() }, 2000)
  }
})()`
}

/** 兼容旧调用（默认只留角标，不插背景水印） */
export const BADGE_JS = badgeJs('', { watermark: false })

/** 按配置生成：divert/badge 走同一份 config */
export const badgeJsFor = (cfg) => {
  const wm = cfg?.watermark?.enabled === true
  return badgeJs(wm ? logoSrc() : '', {
    watermark: wm,
    label: cfg?.badge?.label || TEXT,
    url: cfg?.badge?.url || SOURCE,
    theme: cfg?.badge?.theme || 'default',
    position: cfg?.badge?.position || 'bottom-right',
  })
}

/** 主进程侧：四重时机 + 轮询补插 + 处理已存在的窗口 */
export function badgeBlock(opts = {}) {
  const wm = opts?.watermark === true
  const norm = { ...opts, watermark: wm }
  const js = JSON.stringify(badgeJs(wm ? logoSrc() : '', norm))
  const cfgTag = badgeConfigTag(norm)
  const re = "/^https:\\/\\/127\\.0\\.0\\.1/"
  return [
    MARK,
    cfgTag,
    'try {',
    "  const { app: _agApp, webContents: _agWcApi } = require('electron')",
    '  const _agDbg = (m) => { try { require("fs").appendFileSync(process.env.AGARMOR_BADGE_DEBUG || require("path").join(require("os").tmpdir(), "agarmor-badge.log"), Date.now() + " " + m + "\\n") } catch (e) {} }',
    '  const _agPut = (_wc) => {',
    '    _agDbg("put called")',
    '    if (!_wc || (_wc.isDestroyed && _wc.isDestroyed())) { _agDbg("skip destroyed"); return }',
    '    const u = (_wc.getURL && _wc.getURL()) || ""',
    '    _agDbg("url=" + u.slice(0, 60))',
    '    if (!' + re + '.test(u)) { _agDbg("skip url"); return }',
    '    _agDbg("injecting")',
    '    const run = () => { try { _wc.executeJavaScript(' + js + ').then(() => _agDbg("resolved")).catch((e) => _agDbg("rejected " + (e && e.message))) } catch (e) { _agDbg("throw " + e.message) } }',
    '    run()',
    '    let n = 0',
    '    const t = setInterval(() => { n++; run(); if (n >= 5) clearInterval(t) }, 1500)',
    '    t.unref && t.unref()',
    '  }',
    '  _agApp.on("web-contents-created", (_e, _wc) => {',
    '    _agDbg("hook fired")',
    '    for (const ev of ["dom-ready", "did-finish-load", "did-navigate", "did-frame-finish-load"]) {',
    '      _wc.on(ev, () => _agPut(_wc))',
    '    }',
    '  })',
    '  _agApp.whenReady().then(() => {',
    '    for (const wc of _agWcApi.getAllWebContents()) _agPut(wc)',
    '  }).catch(() => {})',
    "} catch (e) { console.error('[agarmor-badge]', e && e.message) }",
    '',
  ].join('\n')
}

/** 幂等注入：版本与配置指纹完全一致才 noop；改了配置或旧版自动切尾巴重写 */
export function injectBadge(asar, mainPath = TARGET_ENTRY, opts = {}) {
  const src = readEntry(asar, mainPath)
  if (!src) return { ok: false, why: 'main-missing' }
  const text = src.toString('utf8')
  const cfgTag = badgeConfigTag(opts)
  if (text.includes(MARK) && text.includes(cfgTag)) return { ok: true, changed: false, path: mainPath }

  let base = text
  for (const old of OLD_MARKS) {
    const i = base.lastIndexOf(old)
    if (i >= 0) { base = base.slice(0, i).replace(/\s+$/, '') + '\n'; break }
  }
  return { ok: true, changed: true, path: mainPath, upgraded: base !== text, override: Buffer.from(base + badgeBlock(opts), 'utf8') }
}
