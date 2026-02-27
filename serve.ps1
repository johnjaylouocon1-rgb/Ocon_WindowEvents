param(
    [int]$Port = 8000
)

Add-Type -AssemblyName System.Net.HttpListener
$listener = New-Object System.Net.HttpListener
$prefix = "http://*:$Port/"
$listener.Prefixes.Add($prefix)
$listener.Start()
Write-Host "Serving $((Get-Location).Path) on $prefix"
try {
  while ($true) {
    $context = $listener.GetContext()
    $req = $context.Request
    $resp = $context.Response

    $raw = $req.RawUrl -replace '\?.*$',''
    if ($raw -eq '/') { $raw = '/index.html' }
    $relative = $raw.TrimStart('/') -replace '/','\\'
    $filePath = Join-Path (Get-Location) $relative

    if (Test-Path $filePath) {
      $bytes = [System.IO.File]::ReadAllBytes($filePath)
      switch -regex ($filePath) {
        '\.css$' { $resp.ContentType = 'text/css' ; break }
        '\.js$' { $resp.ContentType = 'application/javascript' ; break }
        '\.html?$' { $resp.ContentType = 'text/html' ; break }
        '\.png$' { $resp.ContentType = 'image/png' ; break }
        '\.jpe?g$' { $resp.ContentType = 'image/jpeg' ; break }
        '\.svg$' { $resp.ContentType = 'image/svg+xml' ; break }
        default { $resp.ContentType = 'application/octet-stream' }
      }
      $resp.ContentLength64 = $bytes.Length
      $resp.OutputStream.Write($bytes, 0, $bytes.Length)
    }
    else {
      $msg = "404 - Not Found"
      $buf = [System.Text.Encoding]::UTF8.GetBytes($msg)
      $resp.StatusCode = 404
      $resp.ContentLength64 = $buf.Length
      $resp.OutputStream.Write($buf, 0, $buf.Length)
    }
    $resp.OutputStream.Close()
  }
}
finally {
  $listener.Stop()
  $listener.Close()
}
