$root = Split-Path $PSScriptRoot
$e = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
$url = "file:///" + ((Join-Path $root 'src\index.html') -replace '\\','/')
$out = & $e --headless=new --disable-gpu --enable-logging=stderr --v=0 --virtual-time-budget=25000 --dump-dom $url 2>&1 | Out-String
$res = @()
foreach ($l in ($out -split "`n")) {
    if ($l -match 'mary%20me/src/js|Uncaught|TypeError|ReferenceError|RangeError|id="loading-screen"') { $res += $l.Substring(0, [Math]::Min(300, $l.Length)) }
}
$res | Set-Content "$env:TEMP\browser-test.txt"
