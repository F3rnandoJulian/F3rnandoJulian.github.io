<#
.SYNOPSIS
    Publica el portafolio profesional en GitHub Pages usando GitHub CLI (gh).

.DESCRIPTION
    Verifica la sesion activa de gh, bloquea el uso accidental de la cuenta
    institucional SGPMI, reemplaza el marcador TU_USUARIO_GITHUB en index.html,
    crea (o vincula) el repositorio, sube la rama main y habilita GitHub Pages.

.EXAMPLE
    .\deploy_github_pages.ps1 -GitHubUser "fernandojulian"

.EXAMPLE
    .\deploy_github_pages.ps1 -GitHubUser "fernandojulian" -RepoName "portafolio"
#>
param(
    [Parameter(Mandatory = $true)]
    [string]$GitHubUser,

    [string]$RepoName = "",

    [switch]$Force
)

$ErrorActionPreference = "Stop"

if (-not (Get-Command gh -ErrorAction SilentlyContinue)) {
    throw "GitHub CLI ('gh') no esta disponible en PATH. Instalalo antes de continuar."
}

if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
    throw "Git no esta disponible en PATH."
}

# Verificar autenticacion en gh
$authOutput = & gh auth status 2>&1
if ($LASTEXITCODE -ne 0) {
    throw "No hay una sesion activa en GitHub CLI. Ejecuta 'gh auth login' con tu cuenta personal primero.`n$($authOutput -join "`n")"
}

$login = (& gh api user --jq ".login" 2>&1).Trim()
if ($LASTEXITCODE -ne 0 -or [string]::IsNullOrWhiteSpace($login)) {
    throw "No se pudo obtener el usuario autenticado mediante 'gh api user'."
}

Write-Host "Usuario autenticado en gh: $login" -ForegroundColor Cyan

if ($login.Equals("SGPMI", [System.StringComparison]::OrdinalIgnoreCase) -and -not $Force) {
    throw "SEGURIDAD: La sesion activa de gh corresponde a la cuenta institucional 'SGPMI'. Cancela el despliegue o cambia de cuenta personal con 'gh auth login'. (Usa -Force solo si sabes exactamente lo que haces)."
}

if (-not $login.Equals($GitHubUser, [System.StringComparison]::OrdinalIgnoreCase)) {
    throw "El usuario autenticado ('$login') no coincide con -GitHubUser ('$GitHubUser'). Abortando para evitar publicar en la cuenta equivocada."
}

if ([string]::IsNullOrWhiteSpace($RepoName)) {
    $RepoName = "$GitHubUser.github.io"
}

$repoRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $repoRoot

# Configurar helper de credenciales SOLO a nivel de este repositorio (no toca configuracion global SGPMI)
& git config credential.helper ""
& git config --add credential.helper "!gh auth git-credential"
if ($LASTEXITCODE -ne 0) {
    throw "No se pudo configurar credential.helper local para gh."
}

# Reemplazar marcador TU_USUARIO_GITHUB en index.html
$indexPath = Join-Path $repoRoot "index.html"
if (-not (Test-Path $indexPath)) {
    throw "No se encontro index.html en $repoRoot."
}

$utf8NoBom = New-Object System.Text.UTF8Encoding($false)
$html = [System.IO.File]::ReadAllText($indexPath, $utf8NoBom)
if ($html.Contains("TU_USUARIO_GITHUB")) {
    $updated = $html.Replace("TU_USUARIO_GITHUB", $GitHubUser)
    [System.IO.File]::WriteAllText($indexPath, $updated, $utf8NoBom)
    Write-Host "Actualizado enlace de GitHub en index.html -> https://github.com/$GitHubUser" -ForegroundColor Green

    & git add index.html
    $staged = & git diff --cached --name-only
    if (-not [string]::IsNullOrWhiteSpace(($staged -join ""))) {
        & git commit -m "Actualiza enlace personal de GitHub a $GitHubUser"
        if ($LASTEXITCODE -ne 0) {
            throw "Fallo al confirmar el cambio en index.html."
        }
    }
}

$fullRepo = "$GitHubUser/$RepoName"
$remoteUrl = "https://github.com/$fullRepo.git"

# Verificar si el repositorio ya existe en GitHub
$prevEap = $ErrorActionPreference
$ErrorActionPreference = "Continue"
& gh repo view $fullRepo 1>$null 2>$null
$repoExists = ($LASTEXITCODE -eq 0)
$ErrorActionPreference = $prevEap

if (-not $repoExists) {
    Write-Host "Creando repositorio publico $fullRepo y subiendo rama main..." -ForegroundColor Cyan
    & gh repo create $fullRepo --public --source=. --remote=origin --push
    if ($LASTEXITCODE -ne 0) {
        throw "Fallo al crear o publicar el repositorio $fullRepo."
    }
} else {
    Write-Host "El repositorio $fullRepo ya existe. Configurando remoto 'origin' y subiendo rama main..." -ForegroundColor Yellow
    $existingOrigin = & git remote get-url origin 2>$null
    if ($LASTEXITCODE -eq 0 -and -not [string]::IsNullOrWhiteSpace($existingOrigin)) {
        & git remote set-url origin $remoteUrl
    } else {
        & git remote add origin $remoteUrl
    }
    & git push -u origin main
    if ($LASTEXITCODE -ne 0) {
        throw "Fallo al hacer push a $remoteUrl."
    }
}

# Habilitar GitHub Pages en rama main / raiz
Write-Host "Configurando GitHub Pages en rama 'main' (ruta '/')..." -ForegroundColor Cyan
$prevEap = $ErrorActionPreference
$ErrorActionPreference = "Continue"
& gh api --method POST "repos/$fullRepo/pages" -f "build_type=legacy" -f "source[branch]=main" -f "source[path]=/" 1>$null 2>$null
$pagesExit = $LASTEXITCODE
if ($pagesExit -ne 0) {
    & gh api --method PUT "repos/$fullRepo/pages" -f "build_type=legacy" -f "source[branch]=main" -f "source[path]=/" 1>$null 2>$null
    $pagesExit = $LASTEXITCODE
}
$ErrorActionPreference = $prevEap
if ($pagesExit -ne 0) {
    Write-Warning "No se pudo confirmar automaticamente la activacion de GitHub Pages via API. Verifica Settings -> Pages en https://github.com/$fullRepo/settings/pages"
}

$liveUrl = if ($RepoName.Equals("$GitHubUser.github.io", [System.StringComparison]::OrdinalIgnoreCase)) {
    "https://$GitHubUser.github.io/"
} else {
    "https://$GitHubUser.github.io/$RepoName/"
}

Write-Host ""
Write-Host "Publicacion completada." -ForegroundColor Green
Write-Host "Repositorio: https://github.com/$fullRepo"
Write-Host "URL en vivo: $liveUrl (puede tardar 1-2 minutos en propagarse)" -ForegroundColor Cyan
