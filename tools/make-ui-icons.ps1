# Gera os Ã­cones pequenos da interface (substituem os emojis) em src/img/ui.
# - Ãcones: recorta a Ã¡rea visÃ­vel da imagem original, deixa quadrada e reduz para 96 px.
# - CabeÃ§as: recorta a cabeÃ§a do quadro parado de cada personagem (retÃ¢ngulos em pixels da imagem original)
#   e reduz para 96 px. Se uma cabeÃ§a ficar cortada, ajuste o retÃ¢ngulo aqui e rode de novo:
#   powershell -ExecutionPolicy Bypass -File tools\make-ui-icons.ps1
Add-Type -AssemblyName System.Drawing
$root = Split-Path $PSScriptRoot
$img = Join-Path $root 'src\img'
$out = Join-Path $img 'ui'
New-Item -ItemType Directory -Force -Path $out | Out-Null

function Get-AlphaBox($bmp) {
    $w = $bmp.Width; $h = $bmp.Height
    $r = New-Object Drawing.Rectangle 0,0,$w,$h
    $d = $bmp.LockBits($r, 'ReadOnly', 'Format32bppArgb')
    $n = [Math]::Abs($d.Stride) * $h; $buf = New-Object byte[] $n
    [Runtime.InteropServices.Marshal]::Copy($d.Scan0, $buf, 0, $n); $bmp.UnlockBits($d)
    $x0 = $w; $y0 = $h; $x1 = -1; $y1 = -1
    for ($y = 0; $y -lt $h; $y += 2) {
        $row = $y * $d.Stride
        for ($x = 0; $x -lt $w; $x += 2) {
            if ($buf[$row + $x * 4 + 3] -gt 20) {
                if ($x -lt $x0) { $x0 = $x }; if ($x -gt $x1) { $x1 = $x }
                if ($y -lt $y0) { $y0 = $y }; if ($y -gt $y1) { $y1 = $y }
            }
        }
    }
    return @($x0, $y0, $x1, $y1)
}

function Save-Square($srcBmp, $sx, $sy, $side, $size, $dest) {
    $dst = New-Object Drawing.Bitmap $size, $size, ([Drawing.Imaging.PixelFormat]::Format32bppArgb)
    $g = [Drawing.Graphics]::FromImage($dst)
    $g.Clear([Drawing.Color]::Transparent)
    $g.InterpolationMode = 'HighQualityBicubic'
    $g.PixelOffsetMode = 'HighQuality'
    $g.CompositingMode = 'SourceOver'
    $g.DrawImage($srcBmp, (New-Object Drawing.Rectangle 0,0,$size,$size), $sx, $sy, $side, $side, 'Pixel')
    $g.Dispose()
    $dst.Save($dest, [Drawing.Imaging.ImageFormat]::Png)
    $dst.Dispose()
}

function Make-Icon($srcRel, $name, $size) {
    $src = New-Object Drawing.Bitmap (Join-Path $img $srcRel)
    $b = Get-AlphaBox $src
    $bw = $b[2] - $b[0] + 1; $bh = $b[3] - $b[1] + 1
    $side = [int]([Math]::Max($bw, $bh) * 1.08)
    $cx = ($b[0] + $b[2]) / 2; $cy = ($b[1] + $b[3]) / 2
    Save-Square $src ([int]($cx - $side / 2)) ([int]($cy - $side / 2)) $side $size (Join-Path $out "$name.png")
    $src.Dispose()
}

function Make-Head($srcRel, $name, $x, $y, $side) {
    $src = New-Object Drawing.Bitmap (Join-Path $img $srcRel)
    Save-Square $src $x $y $side 96 (Join-Path $out "$name.png")
    $src.Dispose()
}

Make-Icon 'anel\anel-frame-1.png'      'anel'            96
Make-Icon 'items\buque.png'            'buque'           96
Make-Icon 'items\camera-1.png'         'camera'          96
Make-Icon 'emojis\coracao.png'         'coracao'         96
Make-Icon 'emojis\coracao-partido.png' 'coracao-partido' 96
Make-Icon 'emojis\brinde.png'          'brinde'          96

Make-Head 'noivo\noivo-frame-1.png'     'cabeca-noivo'   520 160 740
Make-Head 'noiva\noiva-frame-1.png'     'cabeca-noiva'   513 220 740
Make-Head 'noivo-2\noivo2-frame-1.png'  'cabeca-noivo-2' 530 215 700
Make-Head 'noiva2\noiva2-frame-1.png'   'cabeca-noiva-2' 490 180 760

