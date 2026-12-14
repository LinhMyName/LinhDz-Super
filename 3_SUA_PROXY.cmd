@echo off
chcp 65001>nul
node "%~dp0bin\agarmor.mjs" divert restart
node "%~dp0bin\agarmor.mjs" divert status
pause
