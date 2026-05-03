$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $PSScriptRoot
$project = Join-Path $root "miniprogram-user"

function Fail($message) {
  Write-Error $message
  exit 1
}

function Assert-Path($path) {
  if (-not (Test-Path $path)) {
    Fail "Missing required path: $path"
  }
}

function U($codes) {
  return -join ($codes | ForEach-Object { [char]$_ })
}

Assert-Path $project

$requiredRootFiles = @(
  "project.config.json",
  "sitemap.json",
  "app.json",
  "app.js",
  "app.wxss",
  "utils/mock.js"
)

foreach ($file in $requiredRootFiles) {
  Assert-Path (Join-Path $project $file)
}

$appJsonPath = Join-Path $project "app.json"
$appJson = Get-Content -Raw -Encoding UTF8 $appJsonPath | ConvertFrom-Json

$expectedPages = @(
  "pages/home/index",
  "pages/services/index",
  "pages/service-detail/index",
  "pages/guide-detail/index",
  "pages/booking/index",
  "pages/orders/index",
  "pages/order-detail/index",
  "pages/emergency/index",
  "pages/messages/index",
  "pages/profile/index",
  "pages/settings/index",
  "pages/review/index"
)

foreach ($page in $expectedPages) {
  if ($appJson.pages -notcontains $page) {
    Fail "app.json is missing page: $page"
  }

  $pageDir = Join-Path $project $page
  foreach ($ext in @(".wxml", ".wxss", ".js", ".json")) {
    Assert-Path "$pageDir$ext"
  }
}

if (-not $appJson.tabBar -or $appJson.tabBar.list.Count -ne 4) {
  Fail "app.json tabBar must define exactly 4 tabs"
}

$allText = ""
Get-ChildItem $project -Recurse -File -Include *.wxml,*.js,*.json,*.wxss |
  ForEach-Object { $allText += "`n" + (Get-Content -Raw -Encoding UTF8 $_.FullName) }

$requiredTerms = @(
  (U @(0x5fae,0x4fe1,0x6388,0x6743)),
  (U @(0x624b,0x673a,0x9a8c,0x8bc1,0x7801)),
  (U @(0x5b9e,0x540d,0x8ba4,0x8bc1)),
  (U @(0x7d27,0x6025,0x8054,0x7cfb,0x4eba)),
  (U @(0x5b57,0x4f53,0x5927,0x5c0f)),
  (U @(0x4f4d,0x7f6e,0x6743,0x9650)),
  (U @(0x901a,0x77e5,0x6743,0x9650)),
  (U @(0x7ecf,0x5178,0x57fa,0x7840,0x578b)),
  (U @(0x5174,0x8da3,0x4e3b,0x9898,0x578b)),
  (U @(0x5ba2,0x7fa4,0x4e13,0x5c5e,0x578b)),
  (U @(0x5e94,0x6025,0x4e0e,0x7279,0x8272,0x578b)),
  (U @(0x5f85,0x652f,0x4ed8)),
  (U @(0x5f85,0x63a5,0x5355)),
  (U @(0x5f85,0x670d,0x52a1)),
  (U @(0x670d,0x52a1,0x4e2d)),
  (U @(0x5df2,0x5b8c,0x6210)),
  (U @(0x5df2,0x53d6,0x6d88)),
  (U @(0x9000,0x6b3e,0x4e2d)),
  (U @(0x5fae,0x4fe1,0x652f,0x4ed8)),
  (U @(0x8d85,0x65f6,0x8ba1,0x8d39)),
  (U @(0x7d27,0x6025,0x547c,0x53eb)),
  (U @(0x4f4d,0x7f6e,0x5171,0x4eab)),
  (U @(0x5e94,0x6025,0x53cd,0x9988)),
  (U @(0x670d,0x52a1,0x8bc4,0x4ef7)),
  (U @(0x6295,0x8bc9,0x53cd,0x9988)),
  "VIP",
  (U @(0x6536,0x85cf)),
  (U @(0x670d,0x52a1,0x63a8,0x8350))
)

foreach ($term in $requiredTerms) {
  if ($allText -notmatch [Regex]::Escape($term)) {
    Fail "Missing requirement term: $term"
  }
}

$mojibakeTerms = @(
  (U @(0x9366)),
  (U @(0x68e3)),
  (U @(0x9422)),
  (U @(0x7481)),
  (U @(0x93b4)),
  (U @(0xfffd))
)

foreach ($term in $mojibakeTerms) {
  if ($allText -match [Regex]::Escape($term)) {
    Fail "Detected mojibake text marker: $term"
  }
}

Write-Host "miniprogram-user verification passed"
