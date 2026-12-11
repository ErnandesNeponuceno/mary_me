# Abre o jogo no Edge sem janela, roda um script de teste (arquivo JS) 4 s depois do carregamento e
# grava no arquivo de saída as mensagens de console que começam com DBG (e erros).
# Uso: powershell -File tools\browser-eval.ps1 -Js tools\meu-teste.js -Out saida.txt
param([string]$Js, [string]$Out)
$root = Split-Path $PSScriptRoot
$code = [IO.File]::ReadAllText((Resolve-Path $Js))
$html = [IO.File]::ReadAllText("$root\src\index.html").Replace('</body>', "<script>setTimeout(function(){try{`n$code`n}catch(e){console.log('DBG ERR ' + e.message)}}, 4000);</script></body>")
$tmp = "$root\src\_eval.html"
[IO.File]::WriteAllText($tmp, $html, (New-Object Text.UTF8Encoding($false)))
$edge = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
$url = "file:///" + ($tmp -replace '\\', '/')
$raw = & $edge --headless=new --disable-gpu --enable-logging=stderr --v=0 --virtual-time-budget=60000 --dump-dom $url 2>&1 | Out-String
Remove-Item $tmp
$lines = @('ok')
foreach ($m in [regex]::Matches($raw, '(?s)CONSOLE:\d+\] "(DBG.*?)", source: file')) {
    $lines += ($m.Groups[1].Value -replace '\s+', ' ')
}
foreach ($m in [regex]::Matches($raw, 'Uncaught[^\r\n]*')) { $lines += $m.Value }
$lines | Set-Content $Out
