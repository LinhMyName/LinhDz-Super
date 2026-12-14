# ANTIGRAVITY ARMOR-BREAK // VN HACKER EDITION - VERIFY

$ErrorActionPreference = 'Continue'
try { [Console]::OutputEncoding = New-Object System.Text.UTF8Encoding($false) } catch {}
chcp 65001 > $null 2>&1

$Kit = if ($PSScriptRoot) { $PSScriptRoot } else { Split-Path -Parent $MyInvocation.MyCommand.Path }
$Cli = Join-Path $Kit 'bin\agarmor.mjs'

Write-Host '================================================================' -ForegroundColor Cyan
Write-Host '  [LINHDZ SUPER] :: KIỂM TRA TRẠNG THÁI HỆ THỐNG' -ForegroundColor Cyan
Write-Host '================================================================' -ForegroundColor Cyan
Write-Host ''

& node $Cli status
$s1 = $LASTEXITCODE
Write-Host ''
& node $Cli verify
$s2 = $LASTEXITCODE
Write-Host ''
& node $Cli divert status
$s3 = $LASTEXITCODE
Write-Host ''
& node $Cli badge check
$s4 = $LASTEXITCODE

Write-Host ''
if ($s2 -eq 0 -and $s3 -eq 0 -and $s4 -eq 0) {
  Write-Host '[OK] TẤT CẢ ĐỀU HOẠT ĐỘNG: Patch, Proxy và Badge đều sẵn sàng.' -ForegroundColor Green
} else {
  Write-Host '[!] Kiểm tra chưa đạt toàn bộ. Hãy tắt Antigravity và chạy lại 1_CAI_DAT.cmd để tự sửa.' -ForegroundColor Yellow
}
Write-Host ''
try { if (-not [Console]::IsInputRedirected) { Read-Host '[Nhấn Enter để thoát]' } } catch {}
