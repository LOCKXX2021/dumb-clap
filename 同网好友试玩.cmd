@echo off
chcp 65001 >nul
cd /d "%~dp0"
node scripts\play.cjs --open --lan
if errorlevel 1 pause
