Add-Type -AssemblyName System.Drawing

$srcPath = "C:\Users\Ayasmeen\.gemini\antigravity-ide\brain\03ee541f-a509-4c59-b267-5174d9b2b320\media__1786161314821.png"
if (-not (Test-Path $srcPath)) {
    Write-Error "Source image not found at $srcPath"
    exit 1
}

$srcImage = [System.Drawing.Image]::FromFile($srcPath)

function Resize-Image($image, $width, $height, $targetPath) {
    $destRect = New-Object System.Drawing.Rectangle(0, 0, $width, $height)
    $destImage = New-Object System.Drawing.Bitmap($width, $height)
    $destImage.SetResolution($image.HorizontalResolution, $image.VerticalResolution)

    $graphics = [System.Drawing.Graphics]::FromImage($destImage)
    $graphics.CompositingMode = [System.Drawing.Drawing2D.CompositingMode]::SourceOver
    $graphics.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
    $graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
    $graphics.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality

    $wrapMode = New-Object System.Drawing.Imaging.ImageAttributes
    $wrapMode.SetWrapMode([System.Drawing.Drawing2D.WrapMode]::TileFlipXY)

    $graphics.DrawImage($image, $destRect, 0, 0, $image.Width, $image.Height, [System.Drawing.GraphicsUnit]::Pixel, $wrapMode)
    $graphics.Dispose()

    $destImage.Save($targetPath, [System.Drawing.Imaging.ImageFormat]::Png)
    $destImage.Dispose()
    Write-Host "Created: $targetPath ($width x $height)"
}

$resDir = "c:\PDD ganesh\app\src\main\res"

# 1. Save drawables
Resize-Image $srcImage 512 512 "$resDir\drawable\ic_greenroute_logo.png"
Resize-Image $srcImage 512 512 "$resDir\drawable\ic_greenroute.png"

# 2. Mipmap densities
$densities = @(
    @{ folder = "mipmap-mdpi"; size = 48 },
    @{ folder = "mipmap-hdpi"; size = 72 },
    @{ folder = "mipmap-xhdpi"; size = 96 },
    @{ folder = "mipmap-xxhdpi"; size = 144 },
    @{ folder = "mipmap-xxxhdpi"; size = 192 }
)

foreach ($d in $densities) {
    $folderPath = Join-Path $resDir $d.folder
    if (-not (Test-Path $folderPath)) {
        New-Item -ItemType Directory -Path $folderPath | Out-Null
    }
    
    $pngPath = Join-Path $folderPath "ic_launcher.png"
    $roundPngPath = Join-Path $folderPath "ic_launcher_round.png"
    
    Resize-Image $srcImage $d.size $d.size $pngPath
    Resize-Image $srcImage $d.size $d.size $roundPngPath

    # Remove old .webp files if present so .png icons take priority
    $webp1 = Join-Path $folderPath "ic_launcher.webp"
    $webp2 = Join-Path $folderPath "ic_launcher_round.webp"
    if (Test-Path $webp1) { Remove-Item $webp1 -Force }
    if (Test-Path $webp2) { Remove-Item $webp2 -Force }
}

$srcImage.Dispose()
Write-Host "Logo asset update completed successfully."
