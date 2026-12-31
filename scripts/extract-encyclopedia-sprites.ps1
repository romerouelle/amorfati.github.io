param(
    [string]$PackZip = 'C:\Users\ASUS\.gemini\antigravity\scratch\amorfati.github.io\public\wiki\downloads\AMORFATI-Java-Full.zip',
    [string]$ClientJar = 'C:\Users\ASUS\AppData\Roaming\PrismLauncher\libraries\com\mojang\minecraft\26.3\minecraft-26.3-client.jar',
    [string]$OutRoot = 'C:\Users\ASUS\.gemini\antigravity\scratch\amorfati.github.io\public\wiki\assets'
)

$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.IO.Compression.FileSystem
Add-Type -AssemblyName System.Drawing

if (-not (Test-Path $PackZip)) {
    throw "Missing Resource Pack ZIP: $PackZip"
}
if (-not (Test-Path $ClientJar)) {
    throw "Missing MC 26.3 client JAR: $ClientJar"
}

function Reset-Dir([string]$DirPath) {
    if (Test-Path $DirPath) { Remove-Item $DirPath -Recurse -Force }
    New-Item -ItemType Directory -Force -Path $DirPath | Out-Null
}

function Get-EntryBitmap([System.IO.Compression.ZipArchive]$Archive, [string]$EntryPath) {
    $entry = $Archive.GetEntry($EntryPath)
    if (-not $entry) { throw "Missing entry in archive: $EntryPath" }
    $ms = New-Object System.IO.MemoryStream
    $es = $entry.Open()
    $es.CopyTo($ms)
    $es.Close()
    $ms.Position = 0
    $raw = [System.Drawing.Bitmap]::FromStream($ms)
    $copy = New-Object System.Drawing.Bitmap($raw.Width, $raw.Height, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
    $g = [System.Drawing.Graphics]::FromImage($copy)
    $g.DrawImage($raw, 0, 0, $raw.Width, $raw.Height)
    $g.Dispose()
    $raw.Dispose()
    $ms.Dispose()
    return $copy
}

function Crop-Square([System.Drawing.Bitmap]$Src, [int]$X, [int]$Y, [int]$Size) {
    $dst = New-Object System.Drawing.Bitmap($Size, $Size, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
    for ($py = 0; $py -lt $Size; $py++) {
        for ($px = 0; $px -lt $Size; $px++) {
            $dst.SetPixel($px, $py, $Src.GetPixel($X + $px, $Y + $py))
        }
    }
    return $dst
}

function Save-FirstFramePng([System.IO.Compression.ZipArchive]$Archive, [string]$EntryPath, [string]$OutPath) {
    $src = Get-EntryBitmap $Archive $EntryPath
    $isStrip = ($src.Height -gt $src.Width) -and ($src.Width -gt 0) -and (($src.Height % $src.Width) -eq 0)
    $frame = if ($isStrip) { Crop-Square $src 0 0 $src.Width } else { $src }
    $frame.Save($OutPath, [System.Drawing.Imaging.ImageFormat]::Png)
    if ($frame -ne $src) { $frame.Dispose() }
    $src.Dispose()
}

function Shade-Color([System.Drawing.Color]$C, [double]$Factor) {
    $r = [Math]::Min(255, [Math]::Max(0, [int][Math]::Round($C.R * $Factor)))
    $g = [Math]::Min(255, [Math]::Max(0, [int][Math]::Round($C.G * $Factor)))
    $b = [Math]::Min(255, [Math]::Max(0, [int][Math]::Round($C.B * $Factor)))
    return [System.Drawing.Color]::FromArgb($C.A, $r, $g, $b)
}

function Render-IsoCube(
    [System.Drawing.Bitmap]$TopTex,
    [System.Drawing.Bitmap]$LeftTex,
    [System.Drawing.Bitmap]$RightTex,
    [int]$Size = 32,
    [double]$LeftShade = 0.80,
    [double]$RightShade = 0.62,
    [double]$HalfW = 14.0,
    [double]$HalfH = 7.0,
    [double]$BodyH = 15.0,
    [double]$TopY = 1.5
) {
    $out = New-Object System.Drawing.Bitmap($Size, $Size, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
    $cx = $Size / 2.0
    $tw = $TopTex.Width; $th = $TopTex.Height
    $lw = $LeftTex.Width; $lh = $LeftTex.Height
    $rw = $RightTex.Width; $rh = $RightTex.Height
    $x0 = $cx
    $yTop = $TopY
    $yMid = $yTop + $HalfH * 2.0

    for ($py = 0; $py -lt $Size; $py++) {
        for ($px = 0; $px -lt $Size; $px++) {
            $sx = ($px + 0.5) - $x0
            $sy = ($py + 0.5) - $yTop

            $uTop = 0.5 * (($sy / $HalfH) + ($sx / $HalfW))
            $vTop = 0.5 * (($sy / $HalfH) - ($sx / $HalfW))
            if ($uTop -ge 0.0 -and $uTop -lt 1.0 -and $vTop -ge 0.0 -and $vTop -lt 1.0) {
                $tx = [Math]::Min($tw - 1, [int][Math]::Floor($uTop * $tw))
                $ty = [Math]::Min($th - 1, [int][Math]::Floor($vTop * $th))
                $c = $TopTex.GetPixel($tx, $ty)
                if ($c.A -gt 10) {
                    $out.SetPixel($px, $py, (Shade-Color $c 1.0))
                }
                continue
            }

            if ($sx -ge -$HalfW -and $sx -lt 0.0) {
                $uL = ($sx + $HalfW) / $HalfW
                $yEdge = $yTop + $HalfH + $uL * $HalfH
                $vL = (($py + 0.5) - $yEdge) / $BodyH
                if ($vL -ge 0.0 -and $vL -lt 1.0) {
                    $tx = [Math]::Min($lw - 1, [int][Math]::Floor($uL * $lw))
                    $ty = [Math]::Min($lh - 1, [int][Math]::Floor($vL * $lh))
                    $c = $LeftTex.GetPixel($tx, $ty)
                    if ($c.A -gt 10) {
                        $out.SetPixel($px, $py, (Shade-Color $c $LeftShade))
                    }
                }
                continue
            }

            if ($sx -ge 0.0 -and $sx -lt $HalfW) {
                $uR = $sx / $HalfW
                $yEdge = $yMid - $uR * $HalfH
                $vR = (($py + 0.5) - $yEdge) / $BodyH
                if ($vR -ge 0.0 -and $vR -lt 1.0) {
                    $tx = [Math]::Min($rw - 1, [int][Math]::Floor($uR * $rw))
                    $ty = [Math]::Min($rh - 1, [int][Math]::Floor($vR * $rh))
                    $c = $RightTex.GetPixel($tx, $ty)
                    if ($c.A -gt 10) {
                        $out.SetPixel($px, $py, (Shade-Color $c $RightShade))
                    }
                }
            }
        }
    }
    return $out
}

# Prepare destination directories without touching armors/ or gui-icons/
$DirTemplates = Join-Path $OutRoot 'tool-trims\templates'
$DirBases     = Join-Path $OutRoot 'tool-trims\bases'
$DirOverlays  = Join-Path $OutRoot 'tool-trims\overlays'
$DirPalettes  = Join-Path $OutRoot 'tool-trims\palettes'

$DirTrinkets  = Join-Path $OutRoot 'items\trinkets'
$DirBoss      = Join-Path $OutRoot 'items\boss-exclusives'
$DirRelics    = Join-Path $OutRoot 'items\relics'
$DirSwords    = Join-Path $OutRoot 'items\moreswords'
$DirIncendium = Join-Path $OutRoot 'items\incendium'
$DirStellar   = Join-Path $OutRoot 'items\stellarity'
$DirKeys      = Join-Path $OutRoot 'items\keys'
$DirVanilla   = Join-Path $OutRoot 'items\vanilla'

foreach ($d in @($DirTemplates, $DirBases, $DirOverlays, $DirPalettes, $DirTrinkets, $DirBoss, $DirRelics, $DirSwords, $DirIncendium, $DirStellar, $DirKeys, $DirVanilla)) {
    Reset-Dir $d
}

$Counts = [ordered]@{}

# --- 1. Extract from AMORFATI-Java-Full.zip ---
$Pack = [System.IO.Compression.ZipFile]::OpenRead($PackZip)
try {
    $allPngs = $Pack.Entries | Where-Object { $_.FullName -like '*.png' } | Select-Object -ExpandProperty FullName

    # Tool Trims templates (4)
    $tplNames = @('linear_template.png', 'tracks_template.png', 'charge_template.png', 'frost_template.png')
    $c = 0
    foreach ($t in $tplNames) {
        Save-FirstFramePng $Pack "assets/tooltrims/textures/item/$t" (Join-Path $DirTemplates $t)
        $c++
    }
    $Counts['tool_trims_templates'] = $c

    # Tool Trims bases (exclude pulling and trident_entity)
    $baseEntries = $allPngs | Where-Object {
        $_ -match '^assets/tooltrims/textures/item/trim_bases/.*\.png$' -and
        $_ -notmatch '(pulling|trident_entity)'
    } | Sort-Object
    foreach ($ep in $baseEntries) {
        $name = [System.IO.Path]::GetFileName($ep)
        Save-FirstFramePng $Pack $ep (Join-Path $DirBases $name)
    }
    $Counts['tool_trims_bases'] = $baseEntries.Count

    # Tool Trims overlays (exclude pulling, trident_entity, and *_in_hand)
    $overlayEntries = $allPngs | Where-Object {
        $_ -match '^assets/tooltrims/textures/trims/items/.*\.png$' -and
        $_ -notmatch '(pulling|trident_entity|_in_hand)'
    } | Sort-Object
    foreach ($ep in $overlayEntries) {
        $name = [System.IO.Path]::GetFileName($ep)
        Save-FirstFramePng $Pack $ep (Join-Path $DirOverlays $name)
    }
    $Counts['tool_trims_overlays'] = $overlayEntries.Count

    # Tool Trims color palettes (key + 11 materials)
    $paletteEntries = $allPngs | Where-Object { $_ -match '^assets/tooltrims/textures/trims/color_palettes/.*\.png$' } | Sort-Object
    foreach ($ep in $paletteEntries) {
        $name = [System.IO.Path]::GetFileName($ep)
        Save-FirstFramePng $Pack $ep (Join-Path $DirPalettes $name)
    }
    $Counts['tool_trims_palettes'] = $paletteEntries.Count

    # AMORFATI custom trinkets (16) + ValhallaTrinkets default textures (37 covering 21 active)
    $customTrinkets = $allPngs | Where-Object { $_ -match '^assets/amorfati/textures/item/trinkets/.*\.png$' } | Sort-Object
    foreach ($ep in $customTrinkets) {
        $name = [System.IO.Path]::GetFileName($ep)
        Save-FirstFramePng $Pack $ep (Join-Path $DirTrinkets $name)
    }
    $defaultTrinkets = $allPngs | Where-Object { $_ -match '^assets/minecraft/textures/item/trinkets/trinket_(armband|necklace|ring)_.*\.png$' } | Sort-Object
    foreach ($ep in $defaultTrinkets) {
        $name = [System.IO.Path]::GetFileName($ep)
        Save-FirstFramePng $Pack $ep (Join-Path $DirTrinkets $name)
    }
    $Counts['trinkets_custom'] = $customTrinkets.Count
    $Counts['trinkets_minecraft_default'] = $defaultTrinkets.Count

    # Boss exclusives (16)
    $bossEntries = $allPngs | Where-Object { $_ -match '^assets/amorfati/textures/item/boss_.*\.png$' } | Sort-Object
    foreach ($ep in $bossEntries) {
        $name = [System.IO.Path]::GetFileName($ep)
        Save-FirstFramePng $Pack $ep (Join-Path $DirBoss $name)
    }
    $Counts['boss_exclusives'] = $bossEntries.Count

    # Relics (2)
    $relicEntries = @(
        'assets/amorfati/textures/item/sword_of_godness.png',
        'assets/amorfati/textures/item/sword_of_abyssal.png'
    )
    foreach ($ep in $relicEntries) {
        $name = [System.IO.Path]::GetFileName($ep)
        Save-FirstFramePng $Pack $ep (Join-Path $DirRelics $name)
    }
    $Counts['relics'] = $relicEntries.Count

    # MoreSwords (64)
    $swordEntries = $allPngs | Where-Object { $_ -match '^assets/moreswords/textures/item/.*\.png$' } | Sort-Object
    foreach ($ep in $swordEntries) {
        $name = [System.IO.Path]::GetFileName($ep)
        Save-FirstFramePng $Pack $ep (Join-Path $DirSwords $name)
    }
    $Counts['moreswords'] = $swordEntries.Count

    # Incendium base item sprites (top-level minus _3d/_broken, plus holy_wrath and 3 shields)
    $incSeen = @{}
    $incEntries = $allPngs | Where-Object { $_ -match '^assets/incendium/textures/item/.*\.png$' } | Sort-Object
    $incCount = 0
    foreach ($ep in $incEntries) {
        $rel = $ep.Substring('assets/incendium/textures/item/'.Length)
        $outName = $null
        if ($rel -notmatch '/') {
            if ($rel -match '(_3d\.png|_broken\.png)$') { continue }
            $outName = $rel
        } elseif ($rel -eq 'holy_wrath/holy_wrath.png') {
            $outName = 'holy_wrath.png'
        } elseif ($rel -match '^(necrotic|prismatic|radiation)/shield\.png$') {
            $outName = "$($Matches[1])_shield.png"
        } else {
            continue
        }
        if ($incSeen.ContainsKey($outName)) { throw "Incendium filename collision: $outName ($ep)" }
        $incSeen[$outName] = $true
        Save-FirstFramePng $Pack $ep (Join-Path $DirIncendium $outName)
        $incCount++
    }
    $Counts['incendium'] = $incCount

    # Stellarity base item sprites (exclude pulling/held/arrow/firework/cast/in_hand/broken/technical/dragonblade_3d)
    $stSeen = @{}
    $stEntries = $allPngs | Where-Object { $_ -match '^assets/stellarity/textures/item/.*\.png$' } | Sort-Object
    $stCount = 0
    foreach ($ep in $stEntries) {
        $rel = $ep.Substring('assets/stellarity/textures/item/'.Length)
        if ($rel -match '^technical/') { continue }
        if ($rel -match '(_pulling_\d+|_held|_arrow|_firework|_cast|_in_hand|_broken)\.png$') { continue }
        if ($rel -eq 'dragonblade_3d.png') { continue }
        $parts = $rel.Split('/')
        if ($parts.Length -eq 1) {
            $outName = $parts[0]
        } elseif ($parts[0] -eq 'harvester' -or $parts[0] -eq 'void_pendant') {
            $outName = "$($parts[0])_$($parts[-1])"
        } else {
            $outName = $parts[-1]
        }
        if ($stSeen.ContainsKey($outName)) { throw "Stellarity filename collision: $outName ($ep)" }
        $stSeen[$outName] = $true
        Save-FirstFramePng $Pack $ep (Join-Path $DirStellar $outName)
        $stCount++
    }
    $Counts['stellarity'] = $stCount

    # Keys: 21 DnT + 5 AMORFATI crate keys
    $dntKeyEntries = $allPngs | Where-Object { $_ -match '^assets/dnt/textures/item/keys/.*\.png$' } | Sort-Object
    foreach ($ep in $dntKeyEntries) {
        $name = [System.IO.Path]::GetFileName($ep)
        Save-FirstFramePng $Pack $ep (Join-Path $DirKeys $name)
    }
    $crateKeyEntries = $allPngs | Where-Object { $_ -match '^assets/amorfati/textures/item/key_.*\.png$' } | Sort-Object
    foreach ($ep in $crateKeyEntries) {
        $name = [System.IO.Path]::GetFileName($ep)
        Save-FirstFramePng $Pack $ep (Join-Path $DirKeys $name)
    }
    $Counts['keys_dnt'] = $dntKeyEntries.Count
    $Counts['keys_crate'] = $crateKeyEntries.Count
} finally {
    $Pack.Dispose()
}

# --- 2. Extract missing vanilla items & blocks from MC 26.3 client JAR ---
$Jar = [System.IO.Compression.ZipFile]::OpenRead($ClientJar)
try {
    $vanillaItems = @(
        'wooden_sword','wooden_pickaxe','wooden_axe','wooden_shovel','wooden_hoe','wooden_spear',
        'stone_sword','stone_pickaxe','stone_axe','stone_shovel','stone_hoe','stone_spear',
        'copper_sword','copper_pickaxe','copper_axe','copper_shovel','copper_hoe','copper_spear',
        'iron_sword','iron_pickaxe','iron_axe','iron_shovel','iron_hoe','iron_spear',
        'golden_sword','golden_pickaxe','golden_axe','golden_shovel','golden_hoe','golden_spear',
        'diamond_sword','diamond_pickaxe','diamond_axe','diamond_shovel','diamond_hoe','diamond_spear',
        'netherite_sword','netherite_pickaxe','netherite_axe','netherite_shovel','netherite_hoe','netherite_spear',
        'bow','crossbow_standby','crossbow_arrow','crossbow_firework','trident','mace',
        'iron_ingot','copper_ingot','gold_ingot','lapis_lazuli','emerald','diamond',
        'netherite_ingot','redstone','amethyst_shard','quartz','resin_brick',
        'clay_ball','trial_key','ominous_trial_key'
    )
    $vItemCount = 0
    foreach ($id in $vanillaItems) {
        $entryPath = "assets/minecraft/textures/item/$id.png"
        if (-not $Jar.GetEntry($entryPath)) { throw "Missing vanilla item texture in MC 26.3 JAR: $entryPath" }
        Save-FirstFramePng $Jar $entryPath (Join-Path $DirVanilla "$id.png")
        $vItemCount++
    }

    $vanillaIsoBlocks = [ordered]@{
        'terracotta'        = 'assets/minecraft/textures/block/terracotta.png'
        'cobblestone'       = 'assets/minecraft/textures/block/cobblestone.png'
        'cobbled_deepslate' = 'assets/minecraft/textures/block/cobbled_deepslate.png'
        'snow_block'        = 'assets/minecraft/textures/block/snow.png'
        'diorite'           = 'assets/minecraft/textures/block/diorite.png'
        'andesite'          = 'assets/minecraft/textures/block/andesite.png'
        'granite'           = 'assets/minecraft/textures/block/granite.png'
        'gravel'            = 'assets/minecraft/textures/block/gravel.png'
        'red_sand'          = 'assets/minecraft/textures/block/red_sand.png'
        'stone'             = 'assets/minecraft/textures/block/stone.png'
        'polished_diorite'  = 'assets/minecraft/textures/block/polished_diorite.png'
        'polished_andesite' = 'assets/minecraft/textures/block/polished_andesite.png'
        'polished_granite'  = 'assets/minecraft/textures/block/polished_granite.png'
    }
    $vBlockCount = 0
    foreach ($kv in $vanillaIsoBlocks.GetEnumerator()) {
        $raw = Get-EntryBitmap $Jar $kv.Value
        $isStrip = ($raw.Height -gt $raw.Width) -and ($raw.Width -gt 0) -and (($raw.Height % $raw.Width) -eq 0)
        $tex = if ($isStrip) { Crop-Square $raw 0 0 $raw.Width } else { $raw }
        $iso = Render-IsoCube -TopTex $tex -LeftTex $tex -RightTex $tex
        $iso.Save((Join-Path $DirVanilla "$($kv.Key).png"), [System.Drawing.Imaging.ImageFormat]::Png)
        $iso.Dispose()
        if ($tex -ne $raw) { $tex.Dispose() }
        $raw.Dispose()
        $vBlockCount++
    }
    $Counts['vanilla_items'] = $vItemCount
    $Counts['vanilla_blocks_iso'] = $vBlockCount
} finally {
    $Jar.Dispose()
}

Write-Host '=== Encyclopedia Sprite Extraction Summary ==='
foreach ($kv in $Counts.GetEnumerator()) {
    Write-Host ("  {0,-28} : {1}" -f $kv.Key, $kv.Value)
}
Write-Host "Output root: $OutRoot"
