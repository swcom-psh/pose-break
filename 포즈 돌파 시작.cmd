@echo off
setlocal
title POSE BREAK - Festival Arcade
powershell.exe -NoLogo -NoProfile -ExecutionPolicy Bypass -File "%~dp0support\serve.ps1"
if errorlevel 1 pause
