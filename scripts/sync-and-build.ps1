<#
  Flame & Field Lab — Clean NAS-to-Local-SSD Build Helper
  Keeps \\10.101.8.6\牛志田老师\小组主页\site 100% clean (no node_modules on SMB)
  while building at full local SSD speed in %LOCALAPPDATA%\ff-lab-site-build.
#>
param(
  [ValidateSet('global', 'cn')]
  [string]$Edition = 'global',
  [switch]$SkipInstall
)

$ErrorActionPreference = 'Stop'
$src = Split-Path -Parent $PSScriptRoot
$buildDir = Join-Path $env:LOCALAPPDATA 'ff-lab-site-build'
New-Item -ItemType Directory -Path $buildDir -Force | Out-Null

Write-Host "[1/3] Mirroring clean source from $src -> $buildDir ..." -ForegroundColor Cyan
robocopy $src $buildDir /MIR /XD node_modules dist .astro .git .wrangler .taste-skill /NFL /NDL /NJH /NJS | Out-Null
if ($LASTEXITCODE -ge 8) { throw "Robocopy failed with exit code $LASTEXITCODE" }

Push-Location $buildDir
try {
  if (-not $SkipInstall -or -not (Test-Path 'node_modules')) {
    Write-Host "[2/3] Installing dependencies on local SSD with pnpm ..." -ForegroundColor Cyan
    pnpm install
    if ($LASTEXITCODE -ne 0) { throw "pnpm install failed" }
  }
  $env:PUBLIC_SITE_EDITION = $Edition
  Write-Host "[3/3] Running astro check & build (edition=$Edition) ..." -ForegroundColor Cyan
  pnpm build
  if ($LASTEXITCODE -ne 0) { throw "pnpm build failed" }
  Write-Host "Build succeeded! Static output ready at: $buildDir\dist" -ForegroundColor Green
} finally {
  Pop-Location
}
