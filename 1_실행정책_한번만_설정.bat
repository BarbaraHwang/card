@echo off
chcp 65001 >nul
echo Vercel 사용을 위해 PowerShell 실행 정책을 설정합니다.
echo.
powershell -NoProfile -ExecutionPolicy Bypass -Command "Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser -Force; Write-Host '설정 완료. 이제 터미널에서 vercel 명령을 사용할 수 있습니다.' -ForegroundColor Green"
echo.
pause
