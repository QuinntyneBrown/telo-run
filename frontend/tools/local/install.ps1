# Installs Telo Run on this computer at https://run.local. Run it from frontend/:
#   pwsh -File tools/local/install.ps1
# Run it again to deploy a newer build. One step asks for administrator rights, once: naming run.local and
# trusting its certificate. The certificate is for run.local only and cannot sign others.
$ErrorActionPreference = 'Stop'
$frontend = Resolve-Path (Join-Path $PSScriptRoot '..\..')
$install = Join-Path $env:LOCALAPPDATA 'TeloRun'
$task = 'Telo Run HTTPS'
$address = '127.0.0.7'

Set-Location $frontend
npm run build
if ($LASTEXITCODE) { throw 'The build failed.' }

New-Item -ItemType Directory -Force $install | Out-Null
Stop-ScheduledTask -TaskName $task -ErrorAction SilentlyContinue
$web = Join-Path $install 'web'
if (Test-Path $web) { Remove-Item -Recurse -Force $web }
Copy-Item -Recurse dist\run\browser $web
Copy-Item tools\serve.mjs, tools\local\gateway.mjs $install -Force

$cert = Join-Path $install 'cert.pem'
if (-not (Test-Path $cert)) {
  $openssl = Join-Path $env:ProgramFiles 'Git\usr\bin\openssl.exe'
  & $openssl req -x509 -newkey rsa:2048 -nodes -days 825 -subj '/CN=run.local' `
    -addext 'subjectAltName=DNS:run.local' -addext 'basicConstraints=critical,CA:FALSE' `
    -addext 'extendedKeyUsage=serverAuth' -keyout (Join-Path $install 'key.pem') -out $cert 2>$null
  if ($LASTEXITCODE) { throw 'The certificate could not be made.' }
}

$action = New-ScheduledTaskAction -Execute 'C:\Windows\System32\conhost.exe' `
  -Argument "--headless `"$((Get-Command node).Source)`" `"$install\gateway.mjs`"" -WorkingDirectory $install
$trigger = New-ScheduledTaskTrigger -AtLogOn -User $env:USERNAME
$settings = New-ScheduledTaskSettingsSet -ExecutionTimeLimit 0 -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries
Register-ScheduledTask -TaskName $task -Action $action -Trigger $trigger -Settings $settings -Force | Out-Null
Start-ScheduledTask -TaskName $task

$thumbprint = [System.Security.Cryptography.X509Certificates.X509Certificate2]::new($cert).Thumbprint
$named = Select-String -Path "$env:WINDIR\System32\drivers\etc\hosts" -Pattern '^\s*127\.0\.0\.7\s+run\.local\b' -Quiet
$trusted = Test-Path "Cert:\LocalMachine\Root\$thumbprint"
if (-not ($named -and $trusted)) {
  $admin = @"
`$hosts = "`$env:WINDIR\System32\drivers\etc\hosts"
if (-not (Select-String -Path `$hosts -Pattern '\srun\.local\b' -Quiet)) { Add-Content `$hosts "``r``n$address run.local # Telo Run" }
Import-Certificate -FilePath '$cert' -CertStoreLocation Cert:\LocalMachine\Root | Out-Null
"@
  $encoded = [Convert]::ToBase64String([Text.Encoding]::Unicode.GetBytes($admin))
  Write-Host 'Windows will now ask to allow the run.local name and certificate.'
  Start-Process pwsh -Verb RunAs -Wait -ArgumentList '-NoProfile', '-EncodedCommand', $encoded
}
Write-Host 'Telo Run is at https://run.local'
