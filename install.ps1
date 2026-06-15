$ErrorActionPreference = "Stop"

$repoRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$source = Join-Path $repoRoot "wechat-miniapp-crawler"
$targetRoot = Join-Path $env:USERPROFILE ".codex\skills"
$target = Join-Path $targetRoot "wechat-miniapp-crawler"

if (!(Test-Path $source)) {
  throw "Skill folder not found: $source"
}

New-Item -ItemType Directory -Force $targetRoot | Out-Null
Copy-Item $source $target -Recurse -Force

Write-Host "Installed wechat-miniapp-crawler to $target"
