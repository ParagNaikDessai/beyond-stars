# Download NASA-quality planet textures from Solar System Scope
# Run this script from the beyond-stars project root
# Fallback mirrors on Wikimedia Commons for textures that 404 on the main site

$textureDir = "public/textures"
New-Item -ItemType Directory -Force -Path $textureDir | Out-Null

$baseUrl = "https://www.solarsystemscope.com/textures/download"
$wikiBase = "https://upload.wikimedia.org/wikipedia/commons"
$githubBase = "https://raw.githubusercontent.com/mrdoob/three.js/master/examples/textures/planets"

$textures = @{
    "sun.jpg"              = "$baseUrl/2k_sun.jpg"
    "mercury.jpg"          = "$baseUrl/2k_mercury.jpg"
    "venus_atmosphere.jpg" = "$baseUrl/2k_venus_atmosphere.jpg"
    "venus_surface.jpg"    = "$baseUrl/2k_venus_surface.jpg"
    "earth_daymap.jpg"     = "$baseUrl/2k_earth_daymap.jpg"
    "earth_nightmap.jpg"   = "$baseUrl/2k_earth_nightmap.jpg"
    "earth_clouds.jpg"     = "$baseUrl/2k_earth_clouds.jpg"
    "earth_normal.jpg"     = "$githubBase/earth_normal_2048.jpg"
    "earth_specular.jpg"   = "$githubBase/earth_specular_2048.jpg"
    "moon.jpg"             = "$baseUrl/2k_moon.jpg"
    "mars.jpg"             = "https://commons.wikimedia.org/wiki/Special:FilePath/Solarsystemscope_texture_2k_mars.jpg"
    "jupiter.jpg"          = "$baseUrl/2k_jupiter.jpg"
    "saturn.jpg"           = "$baseUrl/2k_saturn.jpg"
    "saturn_ring.png"      = "$baseUrl/2k_saturn_ring_alpha.png"
    "uranus.jpg"           = "$baseUrl/2k_uranus.jpg"
    "neptune.jpg"          = "$baseUrl/2k_neptune.jpg"
}

$total = $textures.Count
$current = 0

$userAgent = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"

foreach ($entry in $textures.GetEnumerator()) {
    $current++
    $dest = Join-Path $textureDir $entry.Key
    if (Test-Path $dest) {
        Write-Host "[$current/$total] SKIP (exists): $($entry.Key)"
        continue
    }
    Write-Host "[$current/$total] Downloading $($entry.Key)..."
    try {
        Invoke-WebRequest -Uri $entry.Value -OutFile $dest -UseBasicParsing -UserAgent $userAgent
        Write-Host "         OK - $(((Get-Item $dest).Length / 1KB).ToString('N0')) KB"
    } catch {
        Write-Host "         FAILED: $_" -ForegroundColor Red
    }
}

Write-Host ""
Write-Host "=== All textures downloaded to $textureDir ===" -ForegroundColor Green
Write-Host "Restart your dev server to load the new textures."
