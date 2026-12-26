param(
    [string]$ServerBedrockZip = "C:\Users\ASUS\Downloads\ResourcePackManager_Bedrock.zip"
)

$ErrorActionPreference = 'Stop'

if (-not (Test-Path $ServerBedrockZip)) {
    throw "File belum ditemukan: $ServerBedrockZip`nUnduh dulu /plugins/ResourcePackManager/output/ResourcePackManager_Bedrock.zip dari panel server ke C:\Users\ASUS\Downloads\."
}

$BuildScript = "C:\Users\ASUS\.gemini\antigravity\brain\cdf83cb3-74d7-4b96-b30f-54481d469d37\scratch\v380_build\build_v380_bedrock.mjs"
$WikiDownloads = Join-Path (Split-Path -Parent $PSScriptRoot) 'downloads'

Write-Host "=== MERGING BEDROCK v3.8.0 ($ServerBedrockZip) ==="
& node $BuildScript $ServerBedrockZip
if ($LASTEXITCODE -ne 0) {
    throw "build_v380_bedrock.mjs failed with exit code $LASTEXITCODE"
}

$Targets = @(
    @{
        Platform = 'Bedrock MCPACK'
        Local    = Join-Path $WikiDownloads 'AMORFATI-Bedrock-ResourcePack.mcpack'
        DriveId  = '1zRHJPj6cDhvZ3MdmFEUyQLl4GhrH6-CD'
    },
    @{
        Platform = 'Bedrock ZIP'
        Local    = Join-Path $WikiDownloads 'AMORFATI-Bedrock-ResourcePack.zip'
        DriveId  = '1YXgWZzKBh-mwS_AOga4v2ylbMOB3BP3-'
    }
)

Write-Host "=== SYNCING BEDROCK PACKS IN-PLACE TO GOOGLE DRIVE ==="
for ($i = 0; $i -lt $Targets.Count; $i++) {
    $t = $Targets[$i]
    if ($i -gt 0) { Start-Sleep -Seconds 3 }
    $fi = Get-Item $t.Local
    Write-Host ("Updating {0} ({1} B) -> {2}..." -f $t.Platform, $fi.Length, $t.DriveId)
    & gdrive mutate update $t.DriveId $t.Local
    if ($LASTEXITCODE -ne 0) {
        throw "gdrive mutate update failed for $($t.Platform) ($($t.DriveId))"
    }
    $info = (& gdrive readonly info $t.DriveId --json) | ConvertFrom-Json
    if ([int64]$info.size -ne [int64]$fi.Length) {
        throw "Size mismatch for $($t.Platform): local=$($fi.Length) remote=$($info.size)"
    }
    $anyone = $info.permissions | Where-Object { $_.type -eq 'anyone' -and $_.role -eq 'reader' }
    Write-Host ("  VERIFIED: name={0} | size={1} B | modifiedTime={2} | anyoneReader={3}" -f `
        $info.name, $info.size, $info.modifiedTime, ($null -ne $anyone))
}

Write-Host "BEDROCK v3.8.0 MCPACK & ZIP SYNCED & VERIFIED!"
