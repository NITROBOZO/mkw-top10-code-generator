@echo off
setlocal
cd /d "%~dp0"
if exist "MKW Top 10 Studio.exe" (
  start "" "MKW Top 10 Studio.exe"
) else (
  echo This launcher belongs beside MKW Top 10 Studio.exe in the extracted package.
  pause
)
