@echo off
chcp 65001 >nul
cd /d "%~dp0"

echo PowerShell 실행 정책 설정 중... (vercel 스크립트 허용)
powershell -NoProfile -Command "Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser -Force"
if errorlevel 1 (
  echo 설정 실패. 수동으로 PowerShell을 관리자 권한으로 열고
  echo   Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
  echo 를 입력한 뒤 이 배치 파일을 다시 실행해 주세요.
  pause
  exit /b 1
)

echo 설정 완료. 이제 vercel 명령을 실행합니다.
echo.
call vercel.cmd
pause
