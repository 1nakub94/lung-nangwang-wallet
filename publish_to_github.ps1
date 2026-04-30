$ErrorActionPreference = "Stop"

$repoName = "lung-nangwang-wallet"
$repoDescription = "บัญชีรายรับจ่าย ลุง-นั๊งวัง"
$gitPath = "C:\Program Files\Git\cmd"
$ghPath = "C:\Program Files\GitHub CLI"
$env:Path = "$gitPath;$ghPath;$env:Path"

Write-Host "Checking Git and GitHub CLI..." -ForegroundColor Cyan
git --version
gh --version | Select-Object -First 1

try {
  gh auth status | Out-Null
} catch {
  Write-Host "GitHub login is required. A browser login flow will open." -ForegroundColor Yellow
  gh auth login --hostname github.com --git-protocol https --web
}

try {
  gh auth status | Out-Null
} catch {
  Write-Host ""
  Write-Host "GitHub login did not finish yet." -ForegroundColor Red
  Write-Host "Run this command first, complete the browser login, then run this script again:" -ForegroundColor Yellow
  Write-Host "gh auth login --hostname github.com --git-protocol https --web" -ForegroundColor Cyan
  exit 1
}

$owner = gh api user --jq ".login"
Write-Host "GitHub user: $owner" -ForegroundColor Cyan

if (-not (Test-Path ".git")) {
  git init
  git branch -M main
}

git config user.name "Codex Setup"
git config user.email "codex-setup@example.com"

git add .
$changes = git status --porcelain
if ($changes) {
  git commit -m "Initial online wallet app"
} else {
  Write-Host "No local changes to commit." -ForegroundColor Yellow
}

$repoExists = $true
try {
  gh repo view "$owner/$repoName" | Out-Null
} catch {
  $repoExists = $false
}

if (-not $repoExists) {
  gh repo create "$repoName" --public --description "$repoDescription" --source "." --remote "origin" --push
} else {
  Write-Host "Repository already exists: $owner/$repoName" -ForegroundColor Yellow
  $remote = ""
  try {
    $remote = git remote get-url origin
  } catch {
    $remote = ""
  }
  if ([string]::IsNullOrWhiteSpace($remote)) {
    git remote add origin "https://github.com/$owner/$repoName.git"
  }
  git push -u origin main
}

$pagesPayload = @{
  source = @{
    branch = "main"
    path = "/"
  }
} | ConvertTo-Json -Depth 5

$payloadFile = Join-Path $env:TEMP "github-pages-source.json"
$pagesPayload | Set-Content -Path $payloadFile -Encoding UTF8

try {
  gh api -X POST "repos/$owner/$repoName/pages" --input "$payloadFile" | Out-Null
  Write-Host "GitHub Pages has been enabled." -ForegroundColor Green
} catch {
  gh api -X PUT "repos/$owner/$repoName/pages" --input "$payloadFile" | Out-Null
  Write-Host "GitHub Pages settings updated." -ForegroundColor Green
}

Write-Host ""
Write-Host "Done." -ForegroundColor Green
Write-Host "Repository: https://github.com/$owner/$repoName"
Write-Host "Website:    https://$owner.github.io/$repoName/"
Write-Host ""
Write-Host "After this, edit files on GitHub and click Commit changes. GitHub Pages will update automatically."
