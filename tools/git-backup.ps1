param(
  [string]$RemoteUrl = 'https://github.com/alfaopenai/HLL-KING.git',
  [string]$Name = $null,
  [string]$Email = $null
)

$ErrorActionPreference = 'Stop'

function Test-GitInstalled {
  try { git --version | Out-Null; return $true } catch { return $false }
}

if (-not (Test-GitInstalled)) {
  Write-Host 'Git is not installed or not on PATH.' -ForegroundColor Yellow
  Write-Host 'Install on Windows:  winget install --id Git.Git -e' -ForegroundColor Yellow
  exit 1
}

if (-not (Test-Path '.git')) {
  Write-Host 'Initializing git repository...'
  git init | Out-Null
}

if ($Name) { git config user.name $Name | Out-Null }
if ($Email) { git config user.email $Email | Out-Null }

Write-Host 'Staging files...'
git add -A

# Commit if needed
$needsCommit = $true
try { git diff --cached --quiet; $needsCommit = $false } catch { $needsCommit = $true }
if ($needsCommit) {
  Write-Host 'Creating initial commit...'
  git commit -m "Initial import: project + UI/RTL fixes" | Out-Null
} else {
  Write-Host 'No changes to commit.'
}

Write-Host 'Setting main branch...'
try { git branch -M main | Out-Null } catch { }

Write-Host 'Configuring remote origin...'
$existing = git remote | Select-String -SimpleMatch 'origin'
if ($existing) {
  git remote set-url origin $RemoteUrl | Out-Null
} else {
  git remote add origin $RemoteUrl | Out-Null
}

Write-Host "Pushing to $RemoteUrl ..."
try {
  git push -u origin main
} catch {
  Write-Host 'Push failed. If prompted, sign in with GitHub or use a Personal Access Token (repo scope).' -ForegroundColor Yellow
  throw
}

Write-Host 'Done.' -ForegroundColor Green

