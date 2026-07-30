$port = 8080
$root = "C:\Users\Usuario\OneDrive\Documentos\Code\Clima"
$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://localhost:$port/")
$listener.Start()
Write-Host "Servidor corriendo en http://localhost:$port"
Write-Host "Presioná Ctrl+C para detener"

while ($listener.IsListening) {
    $context = $listener.GetContext()
    $request = $context.Request
    $response = $context.Response
    $path = $request.Url.LocalPath
    if ($path -eq "/") { $path = "/index.html" }
    $file = Join-Path $root -ChildPath $path.TrimStart("/")
    if (Test-Path $file) {
        $content = [IO.File]::ReadAllBytes($file)
        if ($file -match "\.html$") { $response.ContentType = "text/html; charset=utf-8" }
        elseif ($file -match "\.css$") { $response.ContentType = "text/css; charset=utf-8" }
        elseif ($file -match "\.js$") { $response.ContentType = "application/javascript; charset=utf-8" }
        else { $response.ContentType = "application/octet-stream" }
        $response.OutputStream.Write($content, 0, $content.Length)
    } else {
        $response.StatusCode = 404
    }
    $response.Close()
}
