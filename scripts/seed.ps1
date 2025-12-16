# scripts/seed.ps1
# Uso:
#   .\seed.ps1 -ServiceAccountPath ".\serviceAccountKey.json"
# O simplemente ejecutar y te pedirá la ruta.

param(
  [string]$ServiceAccountPath
)

if (-not $ServiceAccountPath) {
  $ServiceAccountPath = Read-Host "Ruta al Service Account JSON (ej: .\serviceAccountKey.json)"
}

if (-not (Test-Path $ServiceAccountPath)) {
  Write-Host "No se encontró el archivo en: $ServiceAccountPath" -ForegroundColor Red
  exit 1
}

# Normalizar ruta absoluta
$fullPath = (Resolve-Path $ServiceAccountPath).Path
Write-Host "Usando Service Account JSON en: $fullPath" -ForegroundColor Green

# Ejecutar el script Node con la ruta como argumento
# Asume que node está en PATH y que estás en la raíz del proyecto (eir-project)
$nodeCmd = "node"
$scriptPath = "scripts\seed.js"

if (-not (Test-Path $scriptPath)) {
  Write-Host "No se encontró $scriptPath. Asegurate de estar en la carpeta raíz del proyecto." -ForegroundColor Red
  exit 1
}

Write-Host "Iniciando seed en Firestore..." -ForegroundColor Cyan
& $nodeCmd $scriptPath $fullPath

if ($LASTEXITCODE -eq 0) {
  Write-Host "Seed finalizado OK." -ForegroundColor Green
} else {
  Write-Host "Seed terminó con código: $LASTEXITCODE" -ForegroundColor Yellow
}
