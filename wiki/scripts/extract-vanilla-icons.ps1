param(
    [string]$ClientJar = 'C:\Users\ASUS\AppData\Roaming\PrismLauncher\libraries\com\mojang\minecraft\26.3\minecraft-26.3-client.jar',
    [string]$OutDir = 'C:\Users\ASUS\.gemini\antigravity\scratch\amorfati.github.io\public\wiki\assets\armors\vanilla',
    [string]$PreviewSheet = 'C:\Users\ASUS\.gemini\antigravity\brain\17a7bc0e-87bf-4c82-8f4c-bdd8cd041d7a\scratch\vanilla_icons_sheet.png'
)

$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.IO.Compression.FileSystem
Add-Type -AssemblyName System.Drawing

if (-not (Test-Path $ClientJar)) {
    throw "Missing MC 26.3 client JAR: $ClientJar"
}

if (Test-Path $OutDir) { Remove-Item $OutDir -Recurse -Force }
New-Item -ItemType Directory -Force -Path $OutDir | Out-Null
New-Item -ItemType Directory -Force -Path (Split-Path -Parent $PreviewSheet) | Out-Null

$Zip = [System.IO.Compression.ZipFile]::OpenRead($ClientJar)

function Get-EntryBitmap([string]$EntryPath) {
    $entry = $Zip.GetEntry($EntryPath)
    if (-not $entry) { throw "Missing entry in MC 26.3 JAR: $EntryPath" }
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

    # Supersample 2x then pick crisp nearest/dominant center sample for clean iso silhouette
    # Actually direct pixel-center inverse affine mapping keeps pixel-art razor sharp!
    $x0 = $cx
    $yTop = $TopY
    $yMid = $yTop + $HalfH * 2.0

    for ($py = 0; $py -lt $Size; $py++) {
        for ($px = 0; $px -lt $Size; $px++) {
            $sx = ($px + 0.5) - $x0
            $sy = ($py + 0.5) - $yTop

            # Top diamond: sx = (u - v) * HalfW, sy = (u + v) * HalfH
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

            # Left face: x goes from -HalfW to 0 (uL from 0 to 1), y goes down from (yTop + HalfH + uL * HalfH) by BodyH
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

            # Right face: x goes from 0 to +HalfW (uR from 0 to 1), y goes down from (yMid - uR * HalfH) by BodyH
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

$FlatItems = @(
    'AMETHYST_SHARD', 'BLAZE_POWDER', 'BLAZE_ROD', 'BREEZE_ROD', 'COPPER_INGOT',
    'DIAMOND', 'DIAMOND_BOOTS', 'DIAMOND_CHESTPLATE', 'DIAMOND_HELMET', 'DIAMOND_LEGGINGS',
    'DRAGON_BREATH', 'ECHO_SHARD', 'EMERALD', 'ENDER_PEARL', 'FEATHER',
    'GLISTERING_MELON_SLICE', 'GOAT_HORN', 'GOLDEN_APPLE', 'HEART_OF_THE_SEA', 'IRON_INGOT',
    'LEATHER', 'MAGMA_CREAM', 'NAUTILUS_SHELL', 'NETHERITE_BOOTS', 'NETHERITE_CHESTPLATE',
    'NETHERITE_HELMET', 'NETHERITE_LEGGINGS', 'NETHERITE_SCRAP', 'PHANTOM_MEMBRANE',
    'POPPED_CHORUS_FRUIT', 'POWDER_SNOW_BUCKET', 'PRISMARINE_CRYSTALS', 'PRISMARINE_SHARD',
    'SHULKER_SHELL', 'TURTLE_SCUTE'
)

$FlatBlocks = @{
    'GLASS_PANE'  = 'assets/minecraft/textures/block/glass.png'
    'WITHER_ROSE' = 'assets/minecraft/textures/block/wither_rose.png'
}

$IsoBlocks = @{
    'AMETHYST_BLOCK'      = @('assets/minecraft/textures/block/amethyst_block.png', 'assets/minecraft/textures/block/amethyst_block.png')
    'BLUE_ICE'            = @('assets/minecraft/textures/block/blue_ice.png', 'assets/minecraft/textures/block/blue_ice.png')
    'BONE_BLOCK'          = @('assets/minecraft/textures/block/bone_block_top.png', 'assets/minecraft/textures/block/bone_block_side.png')
    'COAL_BLOCK'          = @('assets/minecraft/textures/block/coal_block.png', 'assets/minecraft/textures/block/coal_block.png')
    'COPPER_BLOCK'        = @('assets/minecraft/textures/block/copper_block.png', 'assets/minecraft/textures/block/copper_block.png')
    'CRYING_OBSIDIAN'     = @('assets/minecraft/textures/block/crying_obsidian.png', 'assets/minecraft/textures/block/crying_obsidian.png')
    'DIAMOND_BLOCK'       = @('assets/minecraft/textures/block/diamond_block.png', 'assets/minecraft/textures/block/diamond_block.png')
    'GILDED_BLACKSTONE'   = @('assets/minecraft/textures/block/gilded_blackstone.png', 'assets/minecraft/textures/block/gilded_blackstone.png')
    'GOLD_BLOCK'          = @('assets/minecraft/textures/block/gold_block.png', 'assets/minecraft/textures/block/gold_block.png')
    'HONEYCOMB_BLOCK'     = @('assets/minecraft/textures/block/honeycomb_block.png', 'assets/minecraft/textures/block/honeycomb_block.png')
    'IRON_BLOCK'          = @('assets/minecraft/textures/block/iron_block.png', 'assets/minecraft/textures/block/iron_block.png')
    'LAPIS_BLOCK'         = @('assets/minecraft/textures/block/lapis_block.png', 'assets/minecraft/textures/block/lapis_block.png')
    'MAGMA_BLOCK'         = @('assets/minecraft/textures/block/magma.png', 'assets/minecraft/textures/block/magma.png')
    'OBSIDIAN'            = @('assets/minecraft/textures/block/obsidian.png', 'assets/minecraft/textures/block/obsidian.png')
    'PACKED_ICE'          = @('assets/minecraft/textures/block/packed_ice.png', 'assets/minecraft/textures/block/packed_ice.png')
    'POLISHED_BLACKSTONE' = @('assets/minecraft/textures/block/polished_blackstone.png', 'assets/minecraft/textures/block/polished_blackstone.png')
    'POLISHED_DEEPSLATE'  = @('assets/minecraft/textures/block/polished_deepslate.png', 'assets/minecraft/textures/block/polished_deepslate.png')
    'PRISMARINE_BRICKS'   = @('assets/minecraft/textures/block/prismarine_bricks.png', 'assets/minecraft/textures/block/prismarine_bricks.png')
    'RED_WOOL'            = @('assets/minecraft/textures/block/red_wool.png', 'assets/minecraft/textures/block/red_wool.png')
    'SEA_LANTERN'         = @('assets/minecraft/textures/block/sea_lantern.png', 'assets/minecraft/textures/block/sea_lantern.png')
}

$Skulls = @{
    'SKELETON_SKULL'        = 'assets/minecraft/textures/entity/skeleton/skeleton.png'
    'WITHER_SKELETON_SKULL' = 'assets/minecraft/textures/entity/skeleton/wither_skeleton.png'
}

$Emitted = New-Object System.Collections.Generic.List[object]

foreach ($id in $FlatItems) {
    $low = $id.ToLower()
    $src = Get-EntryBitmap "assets/minecraft/textures/item/$low.png"
    $frame = if ($src.Height -gt $src.Width) { Crop-Square $src 0 0 $src.Width } else { $src }
    $outPath = Join-Path $OutDir "$low.png"
    $frame.Save($outPath, [System.Drawing.Imaging.ImageFormat]::Png)
    $Emitted.Add([pscustomobject]@{ Id = $low; Kind = 'ITEM'; Path = $outPath })
    if ($frame -ne $src) { $frame.Dispose() }
    $src.Dispose()
}

foreach ($kv in $FlatBlocks.GetEnumerator() | Sort-Object Name) {
    $low = $kv.Key.ToLower()
    $src = Get-EntryBitmap $kv.Value
    $frame = if ($src.Height -gt $src.Width) { Crop-Square $src 0 0 $src.Width } else { $src }
    $outPath = Join-Path $OutDir "$low.png"
    $frame.Save($outPath, [System.Drawing.Imaging.ImageFormat]::Png)
    $Emitted.Add([pscustomobject]@{ Id = $low; Kind = 'BLOCK2D'; Path = $outPath })
    if ($frame -ne $src) { $frame.Dispose() }
    $src.Dispose()
}

foreach ($kv in $IsoBlocks.GetEnumerator() | Sort-Object Name) {
    $low = $kv.Key.ToLower()
    $topRaw = Get-EntryBitmap $kv.Value[0]
    $sideRaw = Get-EntryBitmap $kv.Value[1]
    $top = if ($topRaw.Height -gt $topRaw.Width) { Crop-Square $topRaw 0 0 $topRaw.Width } else { $topRaw }
    $side = if ($sideRaw.Height -gt $sideRaw.Width) { Crop-Square $sideRaw 0 0 $sideRaw.Width } else { $sideRaw }
    $iso = Render-IsoCube -TopTex $top -LeftTex $side -RightTex $side
    $outPath = Join-Path $OutDir "$low.png"
    $iso.Save($outPath, [System.Drawing.Imaging.ImageFormat]::Png)
    $Emitted.Add([pscustomobject]@{ Id = $low; Kind = 'BLOCK3D'; Path = $outPath })
    $iso.Dispose()
    if ($top -ne $topRaw) { $top.Dispose() }
    if ($side -ne $sideRaw) { $side.Dispose() }
    $topRaw.Dispose(); $sideRaw.Dispose()
}

foreach ($kv in $Skulls.GetEnumerator() | Sort-Object Name) {
    $low = $kv.Key.ToLower()
    $sheet = Get-EntryBitmap $kv.Value
    $top = Crop-Square $sheet 8 0 8
    $front = Crop-Square $sheet 8 8 8
    $side = Crop-Square $sheet 0 8 8
    $iso = Render-IsoCube -TopTex $top -LeftTex $front -RightTex $side -LeftShade 0.96 -RightShade 0.72 -HalfW 11.5 -HalfH 5.75 -BodyH 13.0 -TopY 4.5
    $outPath = Join-Path $OutDir "$low.png"
    $iso.Save($outPath, [System.Drawing.Imaging.ImageFormat]::Png)
    $Emitted.Add([pscustomobject]@{ Id = $low; Kind = 'SKULL3D'; Path = $outPath })
    $iso.Dispose(); $top.Dispose(); $front.Dispose(); $side.Dispose(); $sheet.Dispose()
}

$Zip.Dispose()

# Render contact sheet for visual verification
$cols = 10
$rows = [int][Math]::Ceiling($Emitted.Count / [double]$cols)
$cellW = 112; $cellH = 86; $pad = 8; $hdr = 42
$sheetW = $pad + $cols * ($cellW + $pad)
$sheetH = $hdr + $pad + $rows * ($cellH + $pad)
$canvas = New-Object System.Drawing.Bitmap($sheetW, $sheetH, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
$cg = [System.Drawing.Graphics]::FromImage($canvas)
$cg.Clear([System.Drawing.Color]::FromArgb(255, 11, 21, 35))
$cg.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::NearestNeighbor
$cg.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::Half
$fontTitle = New-Object System.Drawing.Font('SansSerif', 13, [System.Drawing.FontStyle]::Bold)
$fontLbl = New-Object System.Drawing.Font('SansSerif', 7, [System.Drawing.FontStyle]::Regular)
$brushGold = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 240, 212, 138))
$brushLbl = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 226, 232, 240))
$brushBox = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 20, 32, 50))
$penBox = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(90, 212, 175, 55), 1)
$cg.DrawString("MC 26.3 VANILLA ICONS VERIFICATION ($($Emitted.Count) / 59)", $fontTitle, $brushGold, 10, 10)

for ($i = 0; $i -lt $Emitted.Count; $i++) {
    $item = $Emitted[$i]
    $col = $i % $cols
    $row = [int][Math]::Floor($i / [double]$cols)
    $x = $pad + $col * ($cellW + $pad)
    $y = $hdr + $pad + $row * ($cellH + $pad)
    $cg.FillRectangle($brushBox, $x, $y, $cellW, $cellH)
    $cg.DrawRectangle($penBox, $x, $y, $cellW, $cellH)
    $icon = [System.Drawing.Bitmap]::FromFile($item.Path)
    $cg.DrawImage($icon, ($x + [int](($cellW - 48) / 2)), ($y + 8), 48, 48)
    $icon.Dispose()
    $short = if ($item.Id.Length -gt 17) { $item.Id.Substring(0, 17) } else { $item.Id }
    $cg.DrawString($short, $fontLbl, $brushLbl, ($x + 5), ($y + 62))
}
$cg.Dispose()
$canvas.Save($PreviewSheet, [System.Drawing.Imaging.ImageFormat]::Png)
$canvas.Dispose()
$fontTitle.Dispose(); $fontLbl.Dispose(); $brushGold.Dispose(); $brushLbl.Dispose(); $brushBox.Dispose(); $penBox.Dispose()

Write-Host "Extracted $($Emitted.Count) vanilla MC 26.3 icons -> $OutDir"
Write-Host "Preview sheet -> $PreviewSheet"
