# Genera las capturas de la ficha (store/screenshot-*.png) a partir de slides.html, con Chrome sin ventana.
# Uso: .\store\source\render.ps1

$ErrorActionPreference = 'Stop'

$chrome = @(
  "$env:ProgramFiles\Google\Chrome\Application\chrome.exe",
  "$env:LOCALAPPDATA\Google\Chrome\Application\chrome.exe",
  "$env:ProgramFiles\BraveSoftware\Brave-Browser\Application\brave.exe"
) | Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $chrome) { throw 'No se encontró Chrome ni Brave' }

$source = $PSScriptRoot
$store = Split-Path $source
$slides = [System.Uri]::new((Join-Path $source 'slides.html')).AbsoluteUri

# Número de sección de slides.html → nombre del archivo
$outputs = [ordered]@{
  1 = 'screenshot-1-quotex-popup.png'
  2 = 'screenshot-2-pocket-option-clean.png'
  3 = 'screenshot-3-context-menu.png'
  4 = 'screenshot-4-fullscreen-panel.png'
  5 = 'screenshot-5-popups.png'
}

# Perfil temporal, para no tocar el del navegador abierto
$profileDir = Join-Path $env:TEMP 'brokertune-render'

foreach ($entry in $outputs.GetEnumerator()) {
  $out = Join-Path $store $entry.Value
  Remove-Item $out -ErrorAction SilentlyContinue
  $arguments = @(
    '--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1',
    "--user-data-dir=$profileDir", '--window-size=1280,800', "--screenshot=$out", "$slides#s$($entry.Key)"
  )
  Start-Process -FilePath $chrome -ArgumentList $arguments -Wait -WindowStyle Hidden
  if (-not (Test-Path $out)) { throw "No se generó $($entry.Value)" }
  $entry.Value
}
