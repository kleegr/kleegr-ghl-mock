# Tries Kleegr.cmd on a real Windows. In place of the browser runs a small stand-in: it writes down how it was opened, waits, and ends the way the plan says.
$ErrorActionPreference = 'Stop'; $bad = 0
function Ok($what, $good, $more = '') { if ($good) { "  ok    $what" } else { "  FAIL  $what  $more"; $script:bad++ } }
$t = Join-Path $env:RUNNER_TEMP 'a stick'; New-Item -ItemType Directory -Force $t | Out-Null
(Get-Content -Raw "$PSScriptRoot\Kleegr.cmd").Replace('__ADDRESS__', 'https://demo.example') | Set-Content -NoNewline -Encoding ascii "$t\Kleegr.cmd"
Copy-Item "$PSScriptRoot\Kleegr off.cmd" $t
$which = & cmd /c "`"$t\Kleegr.cmd`" which"; "  which: $($which -join ' | ')"; Ok 'finds a browser on this Windows' ($which[0] -match '(chrome|msedge)\.exe$')
$own = "$env:LOCALAPPDATA\KleegrScreen"; function Look($w) { "  look  $w | own folder there: $(Test-Path $own) | explorer since $((Get-Process explorer -ErrorAction SilentlyContinue).StartTime) | startup: $(Get-Content "$env:APPDATA\Microsoft\Windows\Start Menu\Programs\Startup\Kleegr screen.cmd" -ErrorAction SilentlyContinue)" }
Look 'after which'
Add-Type -OutputType ConsoleApplication -OutputAssembly "$t\standin.exe" -TypeDefinition @'
using System; using System.IO; using System.Threading;
public class P { public static int Main(string[] a) { string d = AppDomain.CurrentDomain.BaseDirectory, log = Path.Combine(d, "log.txt"); int n = File.Exists(log) ? File.ReadAllLines(log).Length : 0; File.AppendAllText(log, DateTime.Now.ToString("HH:mm:ss") + " " + string.Join(" ", a) + "\n"); string[] plan = File.ReadAllLines(Path.Combine(d, "plan.txt")); string[] x = (n < plan.Length ? plan[n] : "200 0").Split(' '); Thread.Sleep(int.Parse(x[0])); return int.Parse(x[1]); } }
'@
# the check page is closed, a crash, killed, closed once and stays open for long, closed, closed again at once
"1500 0`n1500 -1073741819`n1500 1`n1500 0`n9000 0`n1000 0`n1000 0" | Set-Content "$t\plan.txt"
$env:KL_BROWSER = "$t\standin.exe"; $env:KL_HOME = "$env:RUNNER_TEMP\Kleegr Screen"; $env:KL_TWICE = '7'; $env:KL_TEST = '1'
$log = { if (Test-Path "$t\log.txt") { @(Get-Content "$t\log.txt") } else { @() } }
Look 'before the start'; Start-Process "$t\Kleegr.cmd"; Start-Sleep -Milliseconds 900; Look 'started'; Start-Process "$t\Kleegr.cmd"; Start-Sleep 12; Look 'started twice'; Get-CimInstance Win32_Process | Where-Object { $_.CommandLine -match 'KleegrScreen|Kleegr screen' -and $_.CommandLine -notmatch '--type=' } | ForEach-Object { $q = $_.ParentProcessId; "  runs  $($_.Name) $($_.ProcessId) from $((Get-Process -Id $q -ErrorAction SilentlyContinue).Name) $q | $($_.CreationDate.ToString('HH:mm:ss')) | $($_.CommandLine)" }; Start-Process "$t\Kleegr.cmd"; Start-Sleep 28
Look 'at the end'; $l = & $log; $l
Ok 'the check page first, in a window' ($l[0] -match '/check\?screen$' -and $l[0] -notmatch '--kiosk')
Ok 'then the full screen, always' (@($l | Select-Object -Skip 1 | Where-Object { $_ -match '--(kiosk|start-fullscreen) https://demo.example/\?booth$' }).Count -eq ($l.Count - 1))
Ok 'a folder of its own, with a space in its name' ($l[0] -match 'user-data-dir=.*Kleegr Screen\\browser ')
Ok 'a crash, killed, closed once: it comes back. Closed twice: it stays away' ($l.Count -eq 6) $l.Count
Ok 'and nothing runs any more' (-not (Get-Process standin -ErrorAction SilentlyContinue))
$auto = "$env:APPDATA\Microsoft\Windows\Start Menu\Programs\Startup\Kleegr screen.cmd"
Ok 'it stands in the startup folder' (Test-Path $auto); Get-Content $auto; Ok 'and it means the folder it runs from' ((Get-Content -Raw $auto).Contains("$env:KL_HOME\Kleegr.cmd")); Ok 'nothing anywhere else' (-not (Test-Path $own))
Ok 'no messages from Windows' ((Get-ItemProperty 'HKCU:\Software\Microsoft\Windows\CurrentVersion\PushNotifications').ToastEnabled -eq 0)
$q = powercfg /query SCHEME_CURRENT SUB_VIDEO VIDEOIDLE; Ok 'the screen never goes dark' (@($q | Select-String '0x00000000$').Count -ge 2) ($q -join "`n")
# a restart of the computer: only the startup file runs. No check page any more
Remove-Item "$t\log.txt"; "1000 0`n1000 0" | Set-Content "$t\plan.txt"; Start-Process $auto; Start-Sleep 9; $l = & $log; $l
Ok 'after a restart it opens by itself, straight to the full screen' ($l.Count -eq 2 -and $l[0] -match '\?booth$') $l.Count
& cmd /c "`"$t\Kleegr off.cmd`""; Ok 'off: gone from the startup folder' (-not (Test-Path $auto))
Ok 'off: messages are back' ($null -eq (Get-ItemProperty 'HKCU:\Software\Microsoft\Windows\CurrentVersion\PushNotifications' -ErrorAction SilentlyContinue).ToastEnabled)
"the file for the show computer: $bad wrong"; exit $bad
