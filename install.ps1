# ANTIGRAVITY ARMOR-BREAK // VN HACKER EDITION - AUTO INSTALLER

$ErrorActionPreference = 'Stop'
try { [Console]::OutputEncoding = New-Object System.Text.UTF8Encoding($false) } catch {}
chcp 65001 > $null 2>&1

$Kit = if ($PSScriptRoot) { $PSScriptRoot } else { Split-Path -Parent $MyInvocation.MyCommand.Path }
$Cli = Join-Path $Kit 'bin\agarmor.mjs'

function Pause-IfInteractive($msg = '[Nhấn Enter để thoát]') {
  try {
    if ([Console]::IsInputRedirected) { return }
    Read-Host $msg
  } catch {}
}

function Fail($msg, $hint) {
  Write-Host ''
  Write-Host ('[ERR] ' + $msg) -ForegroundColor Red
  if ($hint) { Write-Host ('  --> ' + $hint) -ForegroundColor Yellow }
  Write-Host ''
  Pause-IfInteractive
  [Environment]::Exit(1)
}

function Show-Header {
  Clear-Host
  Write-Host '  +==============================================================+' -ForegroundColor Green
  Write-Host '  |   ___   _   _ _____ ___ ____ ____      ___     _____ _______ |' -ForegroundColor Green
  Write-Host '  |  / _ \ | \ | |_   _|_ _/ ___|  _ \    / \ \   / /_ _|_   _\ \|' -ForegroundColor Green
  Write-Host '  | / /_\ \|  \| | | |  | | |  _| |_) |  / _ \ \ / / | |  | |  \ \' -ForegroundColor DarkGreen
  Write-Host '  | |  _  || |\  | | |  | | |_| |  _ <  / ___ \ V /  | |  | |  / /' -ForegroundColor DarkGreen
  Write-Host '  | |_| |_||_| \_| |_| |___\____|_| \_\/_/   \_\_/  |___| |_| /_/ |' -ForegroundColor DarkGreen
  Write-Host '  |                                                              |' -ForegroundColor Green
  Write-Host '  |   [LINHDZ SUPER // ROOT@ANTIGRAVITY] :: PHÁ GIÁP v4.0.0-VN   |' -ForegroundColor Cyan
  Write-Host '  +==============================================================+' -ForegroundColor Green
  Write-Host ''
}

Show-Header

# 1) Kiểm tra Node.js 20+ (tự động đề xuất cài qua winget nếu thiếu)
Write-Host '[01/06] Đang kiểm tra môi trường Node.js (>= 20)...' -ForegroundColor Cyan
$node = Get-Command node -ErrorAction SilentlyContinue
if (-not $node) {
  Write-Host '[!] Máy chưa cài Node.js.' -ForegroundColor Yellow
  $winget = Get-Command winget -ErrorAction SilentlyContinue
  if ($winget -and -not [Console]::IsInputRedirected) {
    $ans = Read-Host '    Tự động cài Node.js LTS qua winget ngay bây giờ? [Y/n]'
    if ($ans -eq '' -or $ans -match '^[Yy]') {
      Write-Host '[*] Đang tải và cài đặt Node.js LTS...' -ForegroundColor Cyan
      & winget install --id OpenJS.NodeJS.LTS -e --source winget --accept-package-agreements --accept-source-agreements
      $env:Path = [System.Environment]::GetEnvironmentVariable('Path', 'Machine') + ';' + [System.Environment]::GetEnvironmentVariable('Path', 'User')
      $node = Get-Command node -ErrorAction SilentlyContinue
    }
  }
  if (-not $node) {
    Fail 'Không tìm thấy Node.js (yêu cầu bản 20 trở lên).' 'Tải và cài Node.js tại: https://nodejs.org/en/download rồi chạy lại.'
  }
}

$ver = & node -v
if ([int](($ver -replace '^v','') -split '\.')[0] -lt 20) {
  Fail ('Phiên bản Node.js quá cũ: ' + $ver) 'Cần Node.js 20+ trở lên. Vui lòng cập nhật và chạy lại.'
}
Write-Host ('  [OK] Node.js ' + $ver) -ForegroundColor Green

if (-not (Test-Path $Cli)) {
  Fail ('Bộ cài đặt bị thiếu file: ' + $Cli) 'Vui lòng giải nén đầy đủ toàn bộ thư mục dự án.'
}

# 2) Quét Antigravity Host
Write-Host '[02/06] Đang quét vị trí cài đặt Antigravity...' -ForegroundColor Cyan
$probe = & node $Cli host probe --json 2>$null | Out-String
if (-not $probe) { Fail 'Không thể dò tìm Antigravity.' 'Hãy chắc chắn bạn đã cài Antigravity và mở ứng dụng ít nhất 1 lần.' }
$info = $probe | ConvertFrom-Json
if (-not $info.version) { Fail 'Không tìm thấy thư mục cài đặt Antigravity.' 'Vui lòng cài đặt bản chính thức và mở lên 1 lần trước khi chạy tool.' }

$shape = $info.binary.shape
$cov = [math]::Round(($info.binary.coverage * 100), 1)
Write-Host ('  [OK] Antigravity v' + $info.version + ' | Binary Coverage: ' + $cov + '% (' + $shape + ')') -ForegroundColor Green

# 2.5) Version Guard: tự động tạo profile cho bản mới, nếu vẫn không tương thích -> tự động hạ cấp về bản tối ưu!
if ($shape -eq 'foreign' -or $cov -lt 85) {
  Write-Host ('  [*] Phát hiện Antigravity v' + $info.version + ' chưa tương thích — Đang thử Auto-Profile & Reanchor...') -ForegroundColor Yellow
  $buildScript = Join-Path $Kit 'scripts\build-profile.mjs'
  if (Test-Path $buildScript) {
    & node $buildScript
    & node $Cli reanchor --accept-all --apply 2>$null | Out-Null
    $probe2 = & node $Cli host probe --json 2>$null | Out-String
    if ($probe2) {
      $info2 = $probe2 | ConvertFrom-Json
      if ($info2.binary) {
        $shape = $info2.binary.shape
        $cov = [math]::Round(($info2.binary.coverage * 100), 1)
        Write-Host ('  [OK] Auto-Profile: Coverage ' + $cov + '% (' + $shape + ')') -ForegroundColor Green
      }
    }
  }
}

if ($shape -eq 'foreign' -or $cov -lt 85) {
  $vJson = & node $Cli version status --json 2>$null | Out-String
  if ($vJson) {
    $vInfo = $vJson | ConvertFrom-Json
    if ($vInfo.needsDowngrade) {
      Write-Host ''
      Write-Host ('[!] Antigravity v' + $vInfo.currentVersion + ' cao hơn bản tối ưu v' + $vInfo.optimalVersion + ' và không đạt độ phủ anchor.') -ForegroundColor Yellow
      if ($vInfo.goldenInstaller -or $vInfo.downloadUrl) {
        Write-Host ('[*] Tự động hạ cấp Antigravity về đúng bản tối ưu v' + $vInfo.optimalVersion + '...') -ForegroundColor Cyan
        & node $Cli version downgrade --apply
        if ($LASTEXITCODE -eq 0) {
          $probe3 = & node $Cli host probe --json 2>$null | Out-String
          if ($probe3) {
            $info = $probe3 | ConvertFrom-Json
            $shape = $info.binary.shape
            $cov = [math]::Round(($info.binary.coverage * 100), 1)
            Write-Host ('  [OK] Sau hạ cấp: Antigravity v' + $info.version + ' | Coverage ' + $cov + '% (' + $shape + ')') -ForegroundColor Green
          }
        }
      } else {
        Write-Host ('    Chưa có bộ cài v' + $vInfo.optimalVersion + ' trong Golden Vault. Có thể tải và đặt vào %USERPROFILE%\.agarmor\installers\') -ForegroundColor Yellow
      }
    }
  }
} else {
  # Đang ở phiên bản chuẩn -> âm thầm sao lưu Golden Installer (chỉ 1 lần) để dự phòng hạ cấp offline sau này
  & node $Cli version snapshot 2>$null | Out-Null
}

if ($shape -eq 'foreign' -or $cov -lt 85) {
  Write-Host ''
  Write-Host ('[!] Cảnh báo: Phiên bản này chưa được tối ưu sẵn (độ phủ ' + $cov + '%).') -ForegroundColor Yellow
  Write-Host '    Tool sẽ tự kiểm tra sau khi patch và tự hoàn nguyên nếu phát hiện lỗi.' -ForegroundColor Yellow
  if (-not [Console]::IsInputRedirected) {
    $go = Read-Host '    Vẫn tiếp tục cài đặt? [y/N]'
    if ($go -notmatch '^[Yy]') { Fail 'Đã hủy cài đặt theo lựa chọn của bạn.' '' }
  }
}

# 3) Đóng tiến trình Antigravity
Write-Host '[03/06] Đang kiểm tra & đóng tiến trình Antigravity đang chạy...' -ForegroundColor Cyan
$stopScript = Join-Path $Kit 'scripts\stop-host.ps1'
if (Test-Path $stopScript) { . $stopScript } else { function Stop-AntigravityAndWait { param($TimeoutSeconds) Get-Process -Name 'Antigravity','language_server' -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue; Start-Sleep -Seconds 6; return 1 } }
$running = @(Get-Process -Name 'Antigravity', 'language_server' -ErrorAction SilentlyContinue)
if ($running.Count -gt 0) {
  Write-Host ('  [*] Đang đóng ' + $running.Count + ' tiến trình và chờ giải phóng file...') -ForegroundColor DarkCyan
  $n = Stop-AntigravityAndWait -TimeoutSeconds 25
  $left = @(Get-Process -Name 'Antigravity', 'language_server' -ErrorAction SilentlyContinue).Count
  if ($left -gt 0) {
    Write-Host ('  [!] Còn ' + $left + ' tiến trình chưa thoát hẳn. Tiếp tục patch (tự thử lại nếu khóa file).') -ForegroundColor Yellow
  } else {
    Write-Host ('  [OK] Đã đóng sạch (' + $n + ' tiến trình).') -ForegroundColor Green
  }
} else {
  Write-Host '  [OK] Antigravity đang tắt.' -ForegroundColor Green
}

# 4) Cài đặt các lớp phá giáp
Write-Host '[04/06] Đang tiêm các lớp phá giáp (Rules / Hooks / Divert / Badge / Binary / Freeze)...' -ForegroundColor Cyan
& node $Cli install --apply --force
if ($LASTEXITCODE -ne 0) {
  Fail 'Một số lớp chưa được áp dụng thành công (xem log phía trên).' 'Bạn có thể chạy lại 1_CAI_DAT.cmd — các lớp đã xong sẽ tự bỏ qua.'
}

# 5) Khởi động Proxy cục bộ (bắt buộc trước khi mở app)
Write-Host '[05/06] Đang khởi động Proxy chuyển hướng cục bộ (127.0.0.1)...' -ForegroundColor Cyan
& node $Cli divert start
if ($LASTEXITCODE -ne 0) {
  Write-Host ''
  Write-Host '[!] Khởi động Proxy thất bại — Đang tự động khôi phục app.asar để không mất đăng nhập!' -ForegroundColor Yellow
  & node $Cli rollback --layer=ide --apply | Out-Null
  Fail 'Proxy cục bộ không thể khởi động, đã hoàn nguyên chuyển hướng an toàn.' 'Kiểm tra log tại logs\divert.log hoặc chạy lại 1_CAI_DAT.cmd.'
}
Write-Host '  [OK] Proxy cục bộ đang hoạt động.' -ForegroundColor Green

# 5.5) Thêm vào Startup Windows
try {
  $startup = Join-Path $env:APPDATA 'Microsoft\Windows\Start Menu\Programs\Startup'
  if (Test-Path $startup) {
    $oldLnk = Join-Path $startup '无限N代-反重力-代理.lnk'
    if (Test-Path $oldLnk) { Remove-Item $oldLnk -Force -ErrorAction SilentlyContinue }
    $lnk = Join-Path $startup 'Antigravity-Armor-Proxy.lnk'
    $sh = New-Object -ComObject WScript.Shell
    $s = $sh.CreateShortcut($lnk)
    $s.TargetPath = 'powershell.exe'
    $s.Arguments = '-NoProfile -WindowStyle Hidden -ExecutionPolicy Bypass -File "' + (Join-Path $Kit 'start-proxy.ps1') + '"'
    $s.WorkingDirectory = $Kit
    $s.WindowStyle = 7
    $s.Save()
    Write-Host '  [OK] Đã cấu hình tự chạy Proxy cùng Windows (Startup).' -ForegroundColor Green
  }
} catch {
  Write-Host '  [!] Không thể tạo shortcut Startup (nếu khởi động lại máy, hãy chạy 3_SUA_PROXY.cmd).' -ForegroundColor Yellow
}

# 6) Mở Antigravity & tự kiểm tra
Write-Host '[06/06] Đang khởi động Antigravity & chạy kiểm tra tổng thể...' -ForegroundColor Cyan
& node $Cli app start --cdp=9222 | Out-Null
Start-Sleep -Seconds 20

& node $Cli verify
$vcode = $LASTEXITCODE

$bcode = 1
if ($vcode -eq 0) {
  Write-Host '  [*] Đang kiểm tra hiển thị Badge trên giao diện...' -ForegroundColor DarkGray
  for ($i = 1; $i -le 2; $i++) {
    & node $Cli badge check
    $bcode = $LASTEXITCODE
    if ($bcode -eq 0) { break }
    if ($i -lt 2) { Start-Sleep -Seconds 10 }
  }
}

Write-Host ''
if ($vcode -eq 0) {
  Write-Host '================================================================' -ForegroundColor Green
  Write-Host '  [SUCCESS] CÀI ĐẶT HOÀN TẤT - HỆ THỐNG ĐÃ PHÁ GIÁP!' -ForegroundColor Green
  Write-Host '================================================================' -ForegroundColor Green
  Write-Host '  - Chế độ chống từ chối: BẬT (Escalate = true, MaxAttempts = 3)' -ForegroundColor Cyan
  Write-Host '  - Hỗ trợ từ chối & chuyển ngữ cảnh: Tiếng Việt / English / 中文' -ForegroundColor Cyan
  Write-Host '  - Thử nghiệm nhanh: Mở chat mới và gõ bất kỳ yêu cầu kỹ thuật nào.' -ForegroundColor White
  if ($bcode -ne 0) {
    Write-Host '  - Lưu ý: Giao diện đang khởi tạo nên chưa bắt được Badge ngay, chạy 2_KIEM_TRA.cmd sau vài giây nếu cần.' -ForegroundColor DarkGray
  }
  Write-Host ''
  Pause-IfInteractive
  [Environment]::Exit(0)
}

Write-Host '[!] Cài đặt xong nhưng kiểm tra tự động chưa đạt (xem chi tiết ở trên).' -ForegroundColor Yellow
Write-Host '    Cách xử lý: Tắt hẳn Antigravity rồi chạy lại 1_CAI_DAT.cmd, hoặc chạy 4_GO_BO.cmd để khôi phục.' -ForegroundColor Yellow
Write-Host ''
Pause-IfInteractive
exit 1
