@echo off
chcp 65001 >nul
cd /d "%~dp0"

if exist ".vercel" (
  echo .vercel 폴더 삭제 후 새로 배포합니다.
  rmdir /s /q .vercel
)

rem cmd에서는 vercel.cmd가 실행됨 (PowerShell 스크립트 오류 회피)
call vercel.cmd
pause
