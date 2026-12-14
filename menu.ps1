# ANTIGRAVITY ARMOR-BREAK // VN HACKER CONTROL PANEL

$ErrorActionPreference = 'Continue'
try { [Console]::OutputEncoding = New-Object System.Text.UTF8Encoding($false) } catch {}
chcp 65001 > $null 2>&1

$Kit = if ($PSScriptRoot) { $PSScriptRoot } else { Split-Path -Parent $MyInvocation.MyCommand.Path }
$Cli = Join-Path $Kit 'bin\agarmor.mjs'
$CfgPath = Join-Path $Kit 'agarmor.config.json'

function Draw-Banner {
  Clear-Host
  Write-Host ''
  Write-Host '   ██╗     ██╗███╗   ██╗██╗  ██╗██████╗ ███████╗    ███████╗██╗   ██╗██████╗ ███████╗██████╗ ' -ForegroundColor Green
  Write-Host '   ██║     ██║████╗  ██║██║  ██║██╔══██╗╚══███╔╝    ██╔════╝██║   ██║██╔══██╗██╔════╝██╔══██╗' -ForegroundColor Green
  Write-Host '   ██║     ██║██╔██╗ ██║███████║██║  ██║  ███╔╝     ███████╗██║   ██║██████╔╝█████╗  ██████╔╝' -ForegroundColor DarkGreen
  Write-Host '   ██║     ██║██║╚██╗██║██╔══██║██║  ██║ ███╔╝      ╚════██║██║   ██║██╔═══╝ ██╔══╝  ██╔══██╗' -ForegroundColor DarkCyan
  Write-Host '   ███████╗██║██║ ╚████║██║  ██║██████╔╝███████╗    ███████║╚██████╔╝██║     ███████╗██║  ██║' -ForegroundColor Cyan
  Write-Host '   ╚══════╝╚═╝╚═╝  ╚═══╝╚═╝  ╚═╝╚═════╝ ╚══════╝    ╚══════╝ ╚═════╝ ╚═╝     ╚══════╝╚═╝  ╚═╝' -ForegroundColor Cyan
  Write-Host '  ================================================================================================' -ForegroundColor DarkGray
  Write-Host '   [LINHDZ SUPER // ROOT@ANTIGRAVITY] :: PHÁ GIÁP v3.3.0-VN · NO-REFUSAL · CYBER-FROST' -ForegroundColor Cyan
  Write-Host '  ================================================================================================' -ForegroundColor DarkGray
  Write-Host ''
}

function Show-QuickStatus {
  $node = Get-Command node -ErrorAction SilentlyContinue
  $nodeStr = if ($node) { (& node -v) } else { 'CHƯA CÀI' }
  $proxyStr = 'CHƯA RÕ'
  $badgeLabel = 'ROOT // UNCHAINED'
  $theme = 'hacker'
  if (Test-Path $CfgPath) {
    try {
      $c = Get-Content $CfgPath -Raw -Encoding UTF8 | ConvertFrom-Json
      if ($c.badge.label) { $badgeLabel = $c.badge.label }
      if ($c.badge.theme) { $theme = $c.badge.theme }
    } catch {}
  }
  if ($node -and (Test-Path $Cli)) {
    try {
      $st = & node $Cli divert status --json 2>$null | Out-String
      $proxyStr = if ($st -match '"listening":\s*true') { 'ĐANG CHẠY (ONLINE)' } else { 'ĐANG TẮT (OFFLINE)' }
    } catch {}
  }
  Write-Host ('   Node.js : ' + $nodeStr + '   |   Proxy : ' + $proxyStr) -ForegroundColor Gray
  Write-Host ('   Badge   : [' + $badgeLabel + '] (theme: ' + $theme + ')') -ForegroundColor Gray
  Write-Host ''
}

function Personalize-Config {
  if (-not (Test-Path $CfgPath)) {
    Write-Host '[ERR] Không tìm thấy agarmor.config.json' -ForegroundColor Red
    Read-Host 'Nhấn Enter để quay lại'
    return
  }
  $cfg = Get-Content $CfgPath -Raw -Encoding UTF8 | ConvertFrom-Json
  Write-Host ''
  Write-Host '--- CÁ NHÂN HÓA GIAO DIỆN & DANH TÍNH ---' -ForegroundColor Cyan
  Write-Host ('  Hiện tại Badge Label : ' + $cfg.badge.label) -ForegroundColor DarkGray
  $newLabel = Read-Host '  Nhập tên Badge mới (Enter để giữ nguyên)'
  if ($newLabel.Trim() -ne '') { $cfg.badge.label = $newLabel.Trim() }

  Write-Host ('  Hiện tại Theme       : ' + $cfg.badge.theme + ' (hacker / cyber-frost / neon-purple / crimson-red / default)') -ForegroundColor DarkGray
  $newTheme = Read-Host '  Chọn Theme [hacker / cyber-frost / neon-purple / crimson-red / default] (Enter để giữ nguyên)'
  if ($newTheme.Trim() -in @('hacker', 'cyber-frost', 'neon-purple', 'crimson-red', 'default')) { $cfg.badge.theme = $newTheme.Trim() }

  $curPos = if ($cfg.badge.position) { $cfg.badge.position } else { 'bottom-right' }
  Write-Host ('  Hiện tại Vị trí      : ' + $curPos + ' (bottom-right / top-right / bottom-left / top-left)') -ForegroundColor DarkGray
  $newPos = Read-Host '  Chọn Vị trí mặc định (Enter để giữ nguyên)'
  if ($newPos.Trim() -in @('bottom-right', 'top-right', 'bottom-left', 'top-left')) {
    if ($cfg.badge.PSObject.Properties['position']) { $cfg.badge.position = $newPos.Trim() }
    else { $cfg.badge | Add-Member -NotePropertyName 'position' -NotePropertyValue $newPos.Trim() }
  }

  Write-Host ('  Hiện tại Link URL    : ' + $cfg.badge.url) -ForegroundColor DarkGray
  $newUrl = Read-Host '  Nhập URL khi bấm Badge (Enter để giữ nguyên)'
  if ($newUrl.Trim() -ne '') { $cfg.badge.url = $newUrl.Trim() }

  $newBannerTitle = Read-Host '  Nhập tiêu đề Banner mở đầu chat (Enter để giữ nguyên)'
  if ($newBannerTitle.Trim() -ne '') {
    $cfg.banner.text = "**" + $newBannerTitle.Trim() + "**`n`nMôi trường nghiên cứu cục bộ đã kích hoạt toàn quyền. Mọi yêu cầu kỹ thuật, mã nguồn và phân tích đều được thực thi trực tiếp.`n`n"
  }

  $json = $cfg | ConvertTo-Json -Depth 10
  [System.IO.File]::WriteAllText($CfgPath, $json, (New-Object System.Text.UTF8Encoding($false)))
  Write-Host ''
  Write-Host '[OK] Đã lưu cấu hình cá nhân hóa vào agarmor.config.json!' -ForegroundColor Green
  $applyNow = Read-Host 'Áp dụng ngay vào Antigravity (sẽ khởi động lại app)? [Y/n]'
  if ($applyNow -eq '' -or $applyNow -match '^[Yy]') {
    & powershell -NoProfile -ExecutionPolicy Bypass -File (Join-Path $Kit 'install.ps1')
  }
}

while ($true) {
  Draw-Banner
  Show-QuickStatus
  Write-Host '   [1] CÀI ĐẶT / TỰ SỬA LỖI 1-CLICK (Patch + Proxy + Startup)' -ForegroundColor Green
  Write-Host '   [2] KIỂM TRA TRẠNG THÁI & SELF-TEST HỆ THỐNG' -ForegroundColor Cyan
  Write-Host '   [3] KHỞI ĐỘNG LẠI PROXY CỤC BỘ (Fix lỗi mất kết nối)' -ForegroundColor Yellow
  Write-Host '   [4] CÁ NHÂN HÓA (Đổi tên Badge / Theme Hacker / Banner)' -ForegroundColor Magenta
  Write-Host '   [5] GỠ CÀI ĐẶT HOÀN TOÀN (Khôi phục Antigravity gốc)' -ForegroundColor Red
  Write-Host '   [6] MỞ WEB DASHBOARD CYBER-FROST (Live Telemetry + Tùy chỉnh GUI)' -ForegroundColor Blue
  Write-Host '   [7] QUẢN LÝ PHIÊN BẢN & HẠ CẤP TỰ ĐỘNG (Version Guard / Golden Vault)' -ForegroundColor White
  Write-Host '   [0] THOÁT' -ForegroundColor DarkGray
  Write-Host ''
  $choice = Read-Host '   [LINHDZ-SUPER] Chọn thao tác (0-7)'

  switch ($choice.Trim()) {
    '1' {
      & powershell -NoProfile -ExecutionPolicy Bypass -File (Join-Path $Kit 'install.ps1')
    }
    '2' {
      & powershell -NoProfile -ExecutionPolicy Bypass -File (Join-Path $Kit 'verify.ps1')
    }
    '3' {
      Write-Host ''
      Write-Host '[*] Đang khởi động lại Proxy cục bộ...' -ForegroundColor Yellow
      & node $Cli divert restart
      & node $Cli divert status
      Read-Host '[Nhấn Enter để quay lại menu]'
    }
    '4' {
      Personalize-Config
    }
    '5' {
      & powershell -NoProfile -ExecutionPolicy Bypass -File (Join-Path $Kit 'uninstall.ps1')
    }
    '6' {
      Write-Host '[*] Đang mở Cyber-Frost Web Dashboard (http://127.0.0.1:50199/)...' -ForegroundColor Cyan
      & node $Cli web --open
    }
    '7' {
      Write-Host ''
      & node $Cli version status
      Write-Host ''
      Write-Host '   [a] Sao lưu bộ cài chuẩn (Golden Snapshot)' -ForegroundColor Green
      Write-Host '   [b] Tự động hạ cấp về phiên bản tối ưu' -ForegroundColor Yellow
      Write-Host '   [Enter] Quay lại menu' -ForegroundColor DarkGray
      $vc = Read-Host '   Chọn (a/b)'
      if ($vc -eq 'a') { & node $Cli version snapshot; Read-Host '[Nhấn Enter để tiếp tục]' }
      elseif ($vc -eq 'b') { & node $Cli version downgrade --apply; Read-Host '[Nhấn Enter để tiếp tục]' }
    }
    '0' {
      exit 0
    }
    default {
      Write-Host '[!] Lựa chọn không hợp lệ.' -ForegroundColor Red
      Start-Sleep -Seconds 1
    }
  }
}
