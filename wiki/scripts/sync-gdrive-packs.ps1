$ErrorActionPreference = 'Stop'

$DownloadsDir = Join-Path (Split-Path -Parent (Split-Path -Parent $PSScriptRoot)) 'public\wiki\downloads'
if (-not (Test-Path $DownloadsDir)) {
    $DownloadsDir = Join-Path (Split-Path -Parent $PSScriptRoot) 'downloads'
}
$Targets = @(
    @{
        Platform = 'Java ZIP'
        Local    = Join-Path $DownloadsDir 'AMORFATI-Java-ResourcePack.zip'
        DriveId  = '1hlsJB9OzJjV9EtrRHo-oqT-Owj3fH97R'
    },
    @{
        Platform = 'Bedrock MCPACK'
        Local    = Join-Path $DownloadsDir 'AMORFATI-Bedrock-ResourcePack.mcpack'
        DriveId  = '1zRHJPj6cDhvZ3MdmFEUyQLl4GhrH6-CD'
    },
    @{
        Platform = 'Bedrock ZIP'
        Local    = Join-Path $DownloadsDir 'AMORFATI-Bedrock-ResourcePack.zip'
        DriveId  = '1YXgWZzKBh-mwS_AOga4v2ylbMOB3BP3-'
    }
)

Write-Host "=== VALIDATING LOCAL RESOURCE PACKS ($DownloadsDir) ==="
foreach ($t in $Targets) {
    if (-not (Test-Path $t.Local)) {
        throw "Missing local Resource Pack file: $($t.Local)"
    }
    $fi = Get-Item $t.Local
    $sha = (Get-FileHash $t.Local -Algorithm SHA256).Hash.ToLowerInvariant()
    $t.ExpectedBytes = $fi.Length
    $t.Sha256 = $sha
    Write-Host ("  [{0}] {1} | {2} B | SHA256={3}" -f $t.Platform, $fi.Name, $fi.Length, $sha)
}

Write-Host "=== SYNCING IN-PLACE TO GOOGLE DRIVE ==="
for ($i = 0; $i -lt $Targets.Count; $i++) {
    $t = $Targets[$i]
    if ($i -gt 0) {
        Start-Sleep -Seconds 3
    }
    Write-Host "Updating $($t.Platform) -> $($t.DriveId)..."
    & gdrive mutate update $t.DriveId $t.Local
    if ($LASTEXITCODE -ne 0) {
        throw "gdrive mutate update failed for $($t.Platform) ($($t.DriveId)) with exit code $LASTEXITCODE"
    }

    $rawJson = & gdrive readonly info $t.DriveId --json
    if ($LASTEXITCODE -ne 0) {
        throw "gdrive readonly info failed for $($t.Platform) ($($t.DriveId)) with exit code $LASTEXITCODE"
    }
    $info = $rawJson | ConvertFrom-Json
    $remoteSize = [int64]$info.size
    if ($remoteSize -ne [int64]$t.ExpectedBytes) {
        throw "Size mismatch for $($t.Platform) ($($t.DriveId)): local=$($t.ExpectedBytes) B, remote=$remoteSize B"
    }
    $anyonePerm = $info.permissions | Where-Object { $_.type -eq 'anyone' -and $_.role -eq 'reader' }
    $hasPublicLink = ($null -ne $anyonePerm)
    Write-Host ("  VERIFIED: name={0} | id={1} | size={2} B | modifiedTime={3} | anyoneReader={4} | url={5}" -f `
        $info.name, $info.id, $remoteSize, $info.modifiedTime, $hasPublicLink, $info.webViewLink)
}

Write-Host "ALL 3 GOOGLE DRIVE RESOURCE PACKS SYNCED & VERIFIED!"
