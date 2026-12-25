@echo off
rem  Kleegr on the big screen. Double tap it once, everything else it does by itself:
rem    - puts itself on this computer, so the memory stick can be pulled out
rem    - no sleep, no messages from Windows, and it opens again after a restart
rem    - the first time it opens the check page, after that always the full screen
rem    - closed or crashed: it comes back. Closed two times in a row: it stays away
rem  It never touches the Chrome that's on this computer: it uses a folder of its own.
setlocal EnableExtensions EnableDelayedExpansion
title Kleegr screen
if not defined KL_ADDRESS set "KL_ADDRESS=__ADDRESS__"
if not defined KL_HOME set "KL_HOME=%LOCALAPPDATA%\KleegrScreen"
if not defined KL_TWICE set "KL_TWICE=45"
set "KL_AUTO=%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup\Kleegr screen.cmd"
if /i "%~1"=="off" goto off
if /i "%~1"=="which" goto which
if not exist "%KL_HOME%" mkdir "%KL_HOME%"

if /i not "%~dp0"=="%KL_HOME%\" (
  copy /y "%~f0" "%KL_HOME%\Kleegr.cmd" >nul
  start "Kleegr screen" /min "%ComSpec%" /c "%KL_HOME%\Kleegr.cmd"
  exit /b
)
rem  tapped twice: only one of them runs
2>nul ( call :main 9>"%KL_HOME%\running" )
exit /b

:main
for %%s in (monitor-timeout-ac monitor-timeout-dc standby-timeout-ac standby-timeout-dc hibernate-timeout-ac hibernate-timeout-dc) do powercfg /change %%s 0 >nul 2>&1
reg add "HKCU\Software\Microsoft\Windows\CurrentVersion\PushNotifications" /v ToastEnabled /t REG_DWORD /d 0 /f >nul 2>&1
>"%KL_AUTO%" echo @start "Kleegr screen" /min "%%ComSpec%%" /c "%KL_HOME%\Kleegr.cmd"
call :find
if not defined KL_BROWSER (
  start "Kleegr" /wait "%ComSpec%" /c "echo. & echo   This computer has no Chrome and no Edge. & echo   Please put Chrome on it, then open Kleegr again. & echo. & pause"
  exit /b
)
if not exist "%KL_HOME%\ready" (
  start "" /wait "%KL_BROWSER%" %KL_FLAGS% --start-maximized "%KL_ADDRESS%/check?screen"
  >"%KL_HOME%\ready" echo The check page was open. Delete this file and it comes again.
)
set "LAST="
:again
start "" /wait "%KL_BROWSER%" %KL_FLAGS% %KL_FULL% "%KL_ADDRESS%/?booth"
if "!ERRORLEVEL!"=="0" (
  call :now
  if defined LAST (
    set /a "GONE=NOW-LAST"
    if !GONE! lss 0 set /a "GONE+=86400"
    if !GONE! lss %KL_TWICE% exit /b
  )
  set "LAST=!NOW!"
)
ping -n 2 127.0.0.1 >nul
goto again

:now
for /f "tokens=1-3 delims=:., " %%a in ("%TIME%") do (
  set "H=0%%a" & set "M=0%%b" & set "S=0%%c"
)
set /a "NOW=(1%H:~-2%-100)*3600+(1%M:~-2%-100)*60+(1%S:~-2%-100)"
exit /b

:find
set "KL_FLAGS=--user-data-dir="%KL_HOME%\browser" --no-first-run --no-default-browser-check --hide-crash-restore-bubble --noerrdialogs --disable-pinch --overscroll-history-navigation=0 --disable-features=Translate --disable-background-mode --autoplay-policy=no-user-gesture-required"
set "KL_FULL=--kiosk"
if defined KL_BROWSER exit /b
for %%p in ("%ProgramFiles%\Google\Chrome\Application\chrome.exe" "%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe" "%LOCALAPPDATA%\Google\Chrome\Application\chrome.exe") do if not defined KL_BROWSER if exist %%p set "KL_BROWSER=%%~p"
if defined KL_BROWSER exit /b
rem  Edge forgets everything when its own kiosk closes, so there it's a plain full screen
set "KL_FULL=--start-fullscreen"
for %%p in ("%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe" "%ProgramFiles%\Microsoft\Edge\Application\msedge.exe") do if not defined KL_BROWSER if exist %%p set "KL_BROWSER=%%~p"
exit /b

:which
call :find
echo !KL_BROWSER!
echo !KL_FULL!
exit /b

:off
del "%KL_AUTO%" >nul 2>&1
reg delete "HKCU\Software\Microsoft\Windows\CurrentVersion\PushNotifications" /v ToastEnabled /f >nul 2>&1
powercfg /change monitor-timeout-ac 10 >nul 2>&1
powercfg /change monitor-timeout-dc 5 >nul 2>&1
powercfg /change standby-timeout-ac 30 >nul 2>&1
powercfg /change standby-timeout-dc 15 >nul 2>&1
exit /b
