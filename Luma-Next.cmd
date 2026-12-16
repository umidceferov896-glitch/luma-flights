@echo off
setlocal DisableDelayedExpansion
chcp 65001 >nul
set "ROOT=%USERPROFILE%\Documents\Codex\2026-12-14\new-chat-10"
if exist "%~dp0scripts\start.mjs" if exist "%~dp0public\wing.svg" set "ROOT=%~dp0"
if not exist "%ROOT%\scripts\start.mjs" goto missing
cd /d "%ROOT%" || goto missing
node -e "const p=require('./package.json');if(p.name!=='luma-flights'||!p.dependencies.next)process.exit(1)"
if errorlevel 1 goto missing
title Luma - Next.js
set "npm_config_cache=%CD%\work\npm-cache"
echo [1/4] Lokal baza ünvanı yoxlanır...
call npm.cmd run setup
if errorlevel 1 goto failed
node --env-file=.env -e "for(const k of ['DATABASE_URL','DIRECT_URL']){const u=new URL(process.env[k]);if(u.hostname!=='127.0.0.1'||u.port!=='5433'||u.pathname!=='/luma')process.exit(1)}"
if errorlevel 1 goto database
echo [2/4] Next.js paketləri quraşdırılır...
call npm.cmd install --prefer-offline --no-fund --no-audit
if errorlevel 1 goto failed
call npm.cmd run check
if errorlevel 1 goto failed
echo [3/4] Docker və lokal PostgreSQL başladılır...
docker info >nul 2>&1
if errorlevel 1 docker desktop start --timeout 120
docker info >nul 2>&1
if errorlevel 1 goto dockererror
docker compose up -d --wait
if errorlevel 1 goto dockererror
call npm.cmd run db:deploy
if errorlevel 1 goto failed
echo [4/4] Luma hazır olanda http://localhost:3000 brauzerdə açılacaq.
start "" /b node -e "const url='http://localhost:3000';const stop=Date.now()+120000;async function wait(){try{const r=await fetch(url,{signal:AbortSignal.timeout(15000),redirect:'error'});if(r.ok && (await r.text()).includes('Luma')){require('node:child_process').execFile('rundll32.exe',['url.dll,FileProtocolHandler',url]);return}}catch{}if(Date.now()<stop)setTimeout(wait,1000)}wait()"
echo Serveri dayandırmaq üçün Ctrl+C bas.
call npm.cmd run dev -- --hostname 127.0.0.1 --port 3000
if errorlevel 1 goto failed
exit /b 0
:missing
echo Luma qovluğu və ya Node.js tapılmadı. Bu faylı Luma layihəsində package.json olan qovluğa qoy.
goto failed
:database
echo Lokal baza ünvanı uyğun deyil. Onlayn bazada dəyişiklik edilmədi.
goto failed
:dockererror
echo Paketlər quraşdırıldı. Docker Desktop-u aç, Engine running yazısını gözlə və faylı yenidən işə sal.
:failed
echo Davam etmək mümkün olmadı. Yuxarıdakı xəta mesajını yoxla.
pause
exit /b 1
