@echo off
cd /d "%~dp0"
where node >nul 2>&1
if errorlevel 1 (
  echo Install Node.js 24 or later from https://nodejs.org/
  pause
  exit /b 1
)
node --disable-warning=ExperimentalWarning local.mjs --open
if errorlevel 1 pause
