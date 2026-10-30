$procs = Get-CimInstance Win32_Process -Filter "Name = 'msedge.exe'"
foreach ($p in $procs) {
    if ($p.CommandLine -match 'remote-debugging-port') {
        Write-Host "Killing headless msedge PID $($p.ProcessId)"
        Stop-Process -Id $p.ProcessId -Force -ErrorAction SilentlyContinue
    }
}
Write-Host "Done"
