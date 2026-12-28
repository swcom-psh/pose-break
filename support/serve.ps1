param([switch]$NoBrowser, [int]$Port = 18764)
$ErrorActionPreference = "Stop"
$gameDirectory = (Resolve-Path -LiteralPath (Join-Path $PSScriptRoot "..\game")).Path

# Only the public game files are served, and only to the local computer.
# Handle connections concurrently so a browser's idle connection cannot stall model loading.
Add-Type -TypeDefinition @'
using System;
using System.Collections.Generic;
using System.IO;
using System.Net;
using System.Net.Sockets;
using System.Text;
using System.Threading;

public static class ArcadeServer {
    private static readonly Dictionary<string,string> files = new Dictionary<string,string>(StringComparer.Ordinal);
    private static readonly Dictionary<string,string> types = new Dictionary<string,string> {
        {".html","text/html; charset=utf-8"}, {".css","text/css; charset=utf-8"},
        {".js","text/javascript; charset=utf-8"}, {".mjs","text/javascript; charset=utf-8"},
        {".wasm","application/wasm"}, {".ttf","font/ttf"}, {".task","application/octet-stream"},
        {".txt","text/plain; charset=utf-8"}, {".webp","image/webp"}
    };
    private static TcpListener listener;
    public static void Start(string folder, int port) {
        foreach (var file in Directory.GetFiles(folder, "*", SearchOption.AllDirectories)) {
            if (types.ContainsKey(Path.GetExtension(file))) {
                string relative = file.Substring(folder.Length).Replace(Path.DirectorySeparatorChar, '/');
                files["/game" + relative] = file;
            }
        }
        files["/"] = files["/index.html"] = Path.Combine(Path.GetDirectoryName(folder), "index.html");
        listener = new TcpListener(IPAddress.Loopback, port);
        listener.Start();
    }
    public static void AcceptOne() {
        TcpClient client = listener.AcceptTcpClient();
        ThreadPool.QueueUserWorkItem(_ => {
            try { using (client) { Serve(client); } }
            catch (IOException) { }
            catch (SocketException) { }
            catch (ObjectDisposedException) { }
        });
    }
    private static void Serve(TcpClient client) {
        client.ReceiveTimeout = 3000;
        client.SendTimeout = 15000;
        using (var stream = client.GetStream())
        using (var reader = new StreamReader(stream, Encoding.ASCII, false, 1024, true)) {
            string line = reader.ReadLine();
            if (String.IsNullOrEmpty(line)) return;
            string[] words = line.Split(' ');
            if (words.Length != 3) return;
            for (int i=0; i<100; i++) {
                string header = reader.ReadLine();
                if (String.IsNullOrEmpty(header)) break;
            }
            string key = words[1].Split('?')[0], file;
            bool supported = words[0]=="GET" || words[0]=="HEAD";
            if (!supported || !files.TryGetValue(key, out file)) {
                Write(stream, "HTTP/1.1 " + (supported ? "404 Not Found" : "405 Method Not Allowed") +
                    "\r\nConnection: close\r\nContent-Length: 0\r\n\r\n");
                return;
            }
            using (var content=File.OpenRead(file)) {
                Write(stream, "HTTP/1.1 200 OK\r\nContent-Type: " + types[Path.GetExtension(file)] +
                    "\r\nContent-Length: " + content.Length + "\r\nConnection: close\r\nCache-Control: no-cache\r\n\r\n");
                if (words[0]=="GET") content.CopyTo(stream);
            }
        }
    }
    private static void Write(NetworkStream stream, string value) {
        byte[] bytes = Encoding.ASCII.GetBytes(value);
        stream.Write(bytes, 0, bytes.Length);
    }
}
'@
$bound = $false
for ($candidate = $Port; $candidate -lt $Port + 12; $candidate++) {
    try {
        [ArcadeServer]::Start($gameDirectory, $candidate)
        $bound = $true
        break
    } catch {
        if ($_.Exception.GetBaseException() -isnot [System.Net.Sockets.SocketException]) { throw }
    }
}
if (-not $bound) { throw "No local port available. Close the other game launcher and try again." }
$gameUrl = "http://127.0.0.1:$candidate/"
Write-Host "POSE BREAK!   $gameUrl"
Write-Host "Keep this window open while playing. Close it to stop the game server."
if (-not $NoBrowser) {
    $browsers = @(
        (Join-Path ${env:ProgramFiles(x86)} "Microsoft\Edge\Application\msedge.exe"),
        (Join-Path $env:ProgramFiles "Google\Chrome\Application\chrome.exe")
    )
    $browser = $browsers | Where-Object { Test-Path -LiteralPath $_ } | Select-Object -First 1
    if ($browser) { Start-Process -FilePath $browser -ArgumentList $gameUrl }
    else { Start-Process $gameUrl }
}
while ($true) { [ArcadeServer]::AcceptOne() }
