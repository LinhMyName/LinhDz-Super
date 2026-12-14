// Version Guard & Auto-Downgrade — LinhDz Super v3.3.0-VN
// Tự động phát hiện phiên bản Antigravity cao hơn bản tối ưu, lưu trữ bản cài chuẩn (Golden Vault)
// và tự động hạ cấp về đúng phiên bản hoạt động ổn định 100% khi cần.
import { copyFileSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { execFileSync, spawnSync } from 'node:child_process'
import { EXIT } from '../util/args.mjs'
import { log } from '../util/log.mjs'
import { ROOT, hostVersion } from '../util/paths.mjs'
import { HOME, IS_WIN } from '../util/platform.mjs'
import * as updateLayer from '../layers/update.mjs'

export function compareSemver(a, b) {
  const pa = String(a || '0').replace(/^v/i, '').split('.').map((n) => parseInt(n, 10) || 0)
  const pb = String(b || '0').replace(/^v/i, '').split('.').map((n) => parseInt(n, 10) || 0)
  for (let i = 0; i < Math.max(pa.length, pb.length, 3); i++) {
    const d = (pa[i] || 0) - (pb[i] || 0)
    if (d !== 0) return d > 0 ? 1 : -1
  }
  return 0
}

export function listSupportedVersions(rootDir = ROOT) {
  const dir = join(rootDir, 'profiles', 'hosts')
  if (!existsSync(dir)) return []
  return readdirSync(dir, { withFileTypes: true })
    .filter((d) => d.isDirectory() && /^\d+\.\d+/.test(d.name) && existsSync(join(dir, d.name, 'profile.json')))
    .map((d) => d.name)
    .sort(compareSemver)
}

export function vaultDir() {
  return join(HOME, '.agarmor', 'installers')
}

export function readExeVersion(exePath) {
  if (!IS_WIN || !existsSync(exePath)) return null
  const m = exePath.match(/Antigravity[-_]?(\d+\.\d+\.\d+)/i)
  if (m) return m[1]
  try {
    const out = execFileSync('powershell.exe', [
      '-NoProfile', '-Command',
      `(Get-Item -LiteralPath ${JSON.stringify(exePath)}).VersionInfo.ProductVersion`,
    ], { encoding: 'utf8', timeout: 5000 }).trim()
    const mv = out.match(/(\d+\.\d+\.\d+)/)
    return mv ? mv[1] : null
  } catch { return null }
}

export function findInstallers(targetVer = null) {
  const found = []
  const candidates = []
  const vd = vaultDir()
  if (existsSync(vd)) {
    for (const f of readdirSync(vd)) {
      if (f.toLowerCase().endsWith('.exe')) candidates.push(join(vd, f))
    }
  }
  if (IS_WIN) {
    const upd = join(process.env.LOCALAPPDATA || '', 'antigravity-updater', 'installer.exe')
    if (existsSync(upd)) candidates.push(upd)
    const dl = join(HOME, 'Downloads')
    if (existsSync(dl)) {
      for (const f of readdirSync(dl)) {
        if (/antigravity.*\.exe$/i.test(f)) candidates.push(join(dl, f))
      }
    }
  }
  const seen = new Set()
  for (const p of candidates) {
    const key = p.toLowerCase()
    if (seen.has(key)) continue
    seen.add(key)
    const ver = readExeVersion(p)
    if (ver) found.push({ path: p, version: ver, inVault: p.toLowerCase().startsWith(vd.toLowerCase()) })
  }
  if (targetVer) return found.filter((x) => compareSemver(x.version, targetVer) === 0)
  return found
}

export function inspectVersionGuard(cfg, rootDir = ROOT) {
  const supported = listSupportedVersions(rootDir)
  const highestSupported = supported[supported.length - 1] || '2.40.0'
  const optimalVersion = cfg.versionGuard?.optimalVersion || highestSupported
  const currentVersion = cfg.hostRoot ? hostVersion(cfg.hostRoot) : null
  const cmp = currentVersion ? compareSemver(currentVersion, optimalVersion) : 0
  const isHigher = Boolean(currentVersion && cmp > 0)
  const isSupported = Boolean(currentVersion && supported.includes(currentVersion))
  const cached = findInstallers(optimalVersion)
  return {
    currentVersion,
    optimalVersion,
    supportedVersions: supported,
    isHigher,
    isSupported,
    needsDowngrade: isHigher && !isSupported,
    goldenInstaller: cached[0]?.path || null,
    inVault: Boolean(cached.some((x) => x.inVault)),
    downloadUrl: cfg.versionGuard?.downloadUrl || '',
  }
}

export function snapshotGoldenInstaller(cfg) {
  const info = inspectVersionGuard(cfg)
  if (!info.goldenInstaller) {
    return { ok: false, reason: 'no-installer-found', optimalVersion: info.optimalVersion }
  }
  const vd = vaultDir()
  mkdirSync(vd, { recursive: true })
  const dst = join(vd, `Antigravity-${info.optimalVersion}-x64.exe`)
  if (existsSync(dst)) {
    return { ok: true, already: true, path: dst, version: info.optimalVersion }
  }
  copyFileSync(info.goldenInstaller, dst)
  return { ok: true, copied: true, path: dst, version: info.optimalVersion }
}

async function downloadInstaller(url, dstPath) {
  const res = await fetch(url, { signal: AbortSignal.timeout(180000) })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const buf = Buffer.from(await res.arrayBuffer())
  mkdirSync(vaultDir(), { recursive: true })
  writeFileSync(dstPath, buf)
  return dstPath
}

export async function run(cfg, { flags, opts, rest }) {
  const sub = rest[0] || 'status'
  const info = inspectVersionGuard(cfg)

  if (sub === 'status' || sub === 'check') {
    if (flags.json) {
      console.log(JSON.stringify(info, null, 2))
      return info.needsDowngrade ? EXIT.ACTION : EXIT.OK
    }
    log.raw(`Antigravity hiện tại : v${info.currentVersion || 'không rõ'}`)
    log.raw(`Phiên bản tối ưu     : v${info.optimalVersion} (hỗ trợ: ${info.supportedVersions.join(', ')})`)
    log.raw(`Trạng thái           : ${info.needsDowngrade ? 'CAO HƠN BẢN TỐI ƯU (khuyến nghị hạ cấp)' : 'TƯƠNG THÍCH TỐT'}`)
    log.raw(`Bản cài Golden Vault : ${info.goldenInstaller || 'Chưa có (tự động lưu khi cài bản tối ưu)'}`)
    return info.needsDowngrade ? EXIT.ACTION : EXIT.OK
  }

  if (sub === 'snapshot') {
    const r = snapshotGoldenInstaller(cfg)
    if (!r.ok) {
      log.warn(`version snapshot: chưa tìm thấy bộ cài Antigravity v${info.optimalVersion} trên máy để sao lưu.`)
      return EXIT.ACTION
    }
    log.ok(`version snapshot: đã lưu bộ cài chuẩn v${r.version} tại ${r.path}`)
    return EXIT.OK
  }

  if (sub === 'downgrade') {
    if (!info.needsDowngrade && !flags.force) {
      log.ok(`Antigravity v${info.currentVersion} đã tương thích tốt (tối ưu v${info.optimalVersion}), không cần hạ cấp.`)
      return EXIT.OK
    }
    let installer = info.goldenInstaller
    if (!installer && info.downloadUrl) {
      const dst = join(vaultDir(), `Antigravity-${info.optimalVersion}-x64.exe`)
      log.info(`Đang tải bộ cài chuẩn v${info.optimalVersion} từ ${info.downloadUrl}...`)
      try {
        installer = await downloadInstaller(info.downloadUrl, dst)
        log.ok('Đã tải xong bộ cài chuẩn: ' + installer)
      } catch (e) {
        log.error('Tải bộ cài thất bại: ' + e.message)
        return EXIT.FATAL
      }
    }
    if (!installer) {
      log.error(`Không tìm thấy bộ cài Antigravity v${info.optimalVersion} để hạ cấp tự động.`)
      log.info(`Hãy đặt file Antigravity-${info.optimalVersion}-x64.exe vào: ${vaultDir()} hoặc cấu hình versionGuard.downloadUrl trong agarmor.config.json.`)
      return EXIT.ACTION
    }
    if (!flags.apply) {
      log.info(`[DRY-RUN] Sẽ hạ cấp Antigravity v${info.currentVersion} -> v${info.optimalVersion} bằng: ${installer}`)
      log.info('Thêm --apply để thực thi hạ cấp tự động.')
      return EXIT.ACTION
    }
    if (!IS_WIN) {
      log.error('Hạ cấp tự động hiện chỉ hỗ trợ Windows installer (.exe).')
      return EXIT.FATAL
    }
    log.info(`Đang đóng Antigravity và hạ cấp về v${info.optimalVersion}...`)
    const stopPs = join(ROOT, 'scripts', 'stop-host.ps1')
    if (existsSync(stopPs)) {
      spawnSync('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-Command', `. "${stopPs}"; Stop-AntigravityAndWait -TimeoutSeconds 25`], { stdio: 'inherit' })
    }
    const inst = spawnSync(installer, ['/S'], { stdio: 'inherit', timeout: 180000 })
    if (inst.status !== 0) {
      log.error('Bộ cài hạ cấp trả mã lỗi: ' + inst.status)
      return EXIT.FATAL
    }
    const afterVer = cfg.hostRoot ? hostVersion(cfg.hostRoot) : null
    log.ok(`Đã hạ cấp xong! Phiên bản hiện tại: v${afterVer || 'unknown'}`)
    updateLayer.freeze(cfg, { apply: true })
    return EXIT.OK
  }

  log.error('version <status|snapshot|downgrade>')
  return EXIT.FATAL
}
