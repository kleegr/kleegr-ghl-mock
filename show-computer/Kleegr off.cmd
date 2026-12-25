@echo off
rem  After the show: Kleegr doesn't open by itself any more, sleep and messages from Windows are back. Nothing is deleted:
rem  numbers that somebody left without internet can still wait in the folder KleegrScreen.
if defined KL_HOME (call "%KL_HOME%\Kleegr.cmd" off) else (call "%LOCALAPPDATA%\KleegrScreen\Kleegr.cmd" off)
echo.
echo   Done. Kleegr doesn't open by itself any more.
echo.
if not defined KL_TEST pause
