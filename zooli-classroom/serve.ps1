# A tiny local server for Windows with nothing to install. "Start Classroom.bat" runs it.
# Serves this folder only, to this computer only.
param([int]$Port = 8095, [switch]$NoBrowser)
$ErrorActionPreference = 'Stop'
$root = [IO.Path]::GetFullPath($PSScriptRoot).TrimEnd('\', '/') + [IO.Path]::DirectorySeparatorChar
$types = @{ '.html' = 'text/html; charset=utf-8'; '.js' = 'text/javascript; charset=utf-8'; '.css' = 'text/css; charset=utf-8'; '.json' = 'application/json'; '.webp' = 'image/webp'; '.jpg' = 'image/jpeg'; '.mp3' = 'audio/mpeg'; '.woff2' = 'font/woff2' }

# if the usual port is busy, take the next free one
$web = $null
foreach ($p in $Port..($Port + 20)) {
  $try = New-Object Net.HttpListener
  $try.Prefixes.Add("http://localhost:$p/")
  try { $try.Start(); $web = $try; $Port = $p; break } catch { $try.Close() }
}
if (-not $web) { Write-Host 'No free port was found. Close other programs and try again.'; exit 1 }

Write-Host ''
Write-Host "  Zooli Classroom is open at http://localhost:$Port"
Write-Host '  Keep this window open while playing. Close it to stop.'
if (-not $NoBrowser) { Start-Process "http://localhost:$Port/" }

while ($web.IsListening) {
  $c = $web.GetContext(); $r = $c.Response
  try {
    $path = [Uri]::UnescapeDataString($c.Request.Url.AbsolutePath).TrimStart('/')
    if ($path -eq '') { $path = 'index.html' }
    $file = [IO.Path]::GetFullPath([IO.Path]::Combine($root, $path))
    if ($file.StartsWith($root, [StringComparison]::OrdinalIgnoreCase) -and [IO.File]::Exists($file)) {
      $bytes = [IO.File]::ReadAllBytes($file); $type = $types[[IO.Path]::GetExtension($file).ToLower()]
      if (-not $type) { $type = 'application/octet-stream' }
      $r.ContentType = $type; $r.AddHeader('Cache-Control', 'no-cache'); $r.ContentLength64 = $bytes.Length
      if ($c.Request.HttpMethod -ne 'HEAD') { $r.OutputStream.Write($bytes, 0, $bytes.Length) }
    } else { $r.StatusCode = 404 }
  } catch { } # the browser closed the connection early
  finally { try { $r.Close() } catch { } }
}
