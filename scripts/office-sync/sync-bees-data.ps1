#Requires -Version 5.1
<#
.SYNOPSIS
  Pull bees-data.json from MonstermanTux/bees-data onto the OFFICE PC.

.DESCRIPTION
  Uses a GitHub fine-grained PAT stored with Windows DPAPI under
  %LOCALAPPDATA%\PimpamaBees\github-token.dpapi. The token is never written
  in plaintext and is never saved into Dropbox.

  The script checks the remote file SHA and only writes when the content changed.
#>
[CmdletBinding()]
param(
  [string]$Owner = 'MonstermanTux',
  [string]$Repo = 'bees-data',
  [string]$Branch = 'main',
  [string]$Path = 'bees-data.json',
  [string]$TargetDir = 'D:\Users\Dropbox\geoff\Bees',
  [switch]$SaveToken
)

$ErrorActionPreference = 'Stop'
$storeDir = Join-Path $env:LOCALAPPDATA 'PimpamaBees'
$tokenFile = Join-Path $storeDir 'github-token.dpapi'
$shaFile = Join-Path $storeDir 'last-sha.txt'

function Ensure-StoreDir {
  if (-not (Test-Path -LiteralPath $storeDir)) {
    New-Item -ItemType Directory -Path $storeDir | Out-Null
  }
}

function Save-GitHubToken {
  Ensure-StoreDir
  $secure = Read-Host 'Paste the GitHub fine-grained PAT (input is hidden)' -AsSecureString
  if (-not $secure -or $secure.Length -eq 0) {
    throw 'No token entered.'
  }
  $secure | ConvertFrom-SecureString | Set-Content -LiteralPath $tokenFile -Encoding ASCII
  Write-Host "Saved DPAPI token to $tokenFile"
}

function Get-GitHubToken {
  if (-not (Test-Path -LiteralPath $tokenFile)) {
    throw "No token found. Run: .\sync-bees-data.ps1 -SaveToken"
  }
  $secure = Get-Content -LiteralPath $tokenFile | ConvertTo-SecureString
  $bstr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
  try {
    return [Runtime.InteropServices.Marshal]::PtrToStringBSTR($bstr)
  }
  finally {
    [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr)
  }
}

function Get-GitHubHeaders([string]$Token) {
  return @{
    Authorization          = "Bearer $Token"
    Accept                 = 'application/vnd.github+json'
    'X-GitHub-Api-Version' = '2022-11-28'
    'User-Agent'           = 'PimpamaBees-OfficeSync'
  }
}

function ConvertFrom-GitHubBase64([string]$Content) {
  $clean = ($Content -replace '\s', '')
  $bytes = [Convert]::FromBase64String($clean)
  return [Text.Encoding]::UTF8.GetString($bytes)
}

function Write-CsvSummary([string]$JsonPath, [string]$CsvPath) {
  $data = Get-Content -LiteralPath $JsonPath -Raw -Encoding UTF8 | ConvertFrom-Json
  $hiveNames = @{}
  foreach ($hive in @($data.hives)) {
    $hiveNames[$hive.id] = $hive.name
  }

  $rows = New-Object System.Collections.Generic.List[object]
  foreach ($hive in @($data.hives)) {
    $rows.Add([pscustomobject]@{
        record    = 'hive'
        id        = $hive.id
        hive      = $hive.name
        date      = $hive.createdAt
        detail    = "$($hive.type); $($hive.status); queenRight=$($hive.queenRight); flowSuper=$($hive.flowSuperOn)"
        notes     = $hive.notes
        updatedAt = $hive.updatedAt
      })
  }
  foreach ($log in @($data.logs)) {
    $hiveName = $hiveNames[$log.hiveId]
    if (-not $hiveName) { $hiveName = $log.hiveId }
    $detail = switch ($log.kind) {
      'inspection' { "queenSeen=$($log.queenSeen); eggs=$($log.eggs); brood=$($log.broodPattern); stores=$($log.stores)" }
      'mite' { "$($log.method): $($log.miteCount)/$($log.beesSampled)" }
      'treatment' { $log.productId }
      'harvest' { "$($log.framesHarvested) frames; $($log.estimatedKg) kg" }
      default { $log.kind }
    }
    $rows.Add([pscustomobject]@{
        record    = $log.kind
        id        = $log.id
        hive      = $hiveName
        date      = $log.date
        detail    = $detail
        notes     = $log.notes
        updatedAt = $log.updatedAt
      })
  }
  foreach ($task in @($data.tasks)) {
    $rows.Add([pscustomobject]@{
        record    = 'task'
        id        = $task.id
        hive      = $task.hiveId
        date      = $task.dueDate
        detail    = "$($task.title); done=$($task.done)"
        notes     = ''
        updatedAt = $task.updatedAt
      })
  }

  $rows | Export-Csv -LiteralPath $CsvPath -NoTypeInformation -Encoding UTF8
}

if ($SaveToken) {
  Save-GitHubToken
  return
}

$token = Get-GitHubToken
$encodedPath = ($Path -split '/' | Where-Object { $_ } | ForEach-Object { [uri]::EscapeDataString($_) }) -join '/'
$uri = "https://api.github.com/repos/$([uri]::EscapeDataString($Owner))/$([uri]::EscapeDataString($Repo))/contents/${encodedPath}?ref=$([uri]::EscapeDataString($Branch))"

try {
  $response = Invoke-WebRequest -Uri $uri -Headers (Get-GitHubHeaders $token) -UseBasicParsing
}
catch {
  $status = $_.Exception.Response.StatusCode.value__
  if ($status -eq 404) {
    throw "GitHub returned 404. Create $Path by syncing once from the iPhone app, or check the token scope."
  }
  throw
}

$payload = $response.Content | ConvertFrom-Json
$sha = [string]$payload.sha
$etag = [string]$response.Headers['ETag']
$previousSha = ''
if (Test-Path -LiteralPath $shaFile) {
  $previousSha = (Get-Content -LiteralPath $shaFile -Raw).Trim()
}

if (-not (Test-Path -LiteralPath $TargetDir)) {
  New-Item -ItemType Directory -Path $TargetDir | Out-Null
}

$jsonTarget = Join-Path $TargetDir 'bees-data.json'
$csvTarget = Join-Path $TargetDir 'bees-data-summary.csv'

if ($previousSha -and $previousSha -eq $sha -and (Test-Path -LiteralPath $jsonTarget)) {
  Write-Host "Unchanged (SHA $sha$(if ($etag) { ", ETag $etag" })). No write needed."
  return
}

$jsonText = ConvertFrom-GitHubBase64 ([string]$payload.content)
# Re-serialize for a stable, readable Dropbox copy.
$parsed = $jsonText | ConvertFrom-Json
$pretty = $parsed | ConvertTo-Json -Depth 20
[IO.File]::WriteAllText($jsonTarget, $pretty, [Text.UTF8Encoding]::new($false))

Ensure-StoreDir
Set-Content -LiteralPath $shaFile -Value $sha -Encoding ASCII

Write-CsvSummary -JsonPath $jsonTarget -CsvPath $csvTarget

Write-Host "Wrote $jsonTarget"
Write-Host "Wrote $csvTarget"
Write-Host "SHA $sha"
