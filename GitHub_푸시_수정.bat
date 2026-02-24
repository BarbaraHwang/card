@echo off
chcp 65001 >nul
cd /d "%~dp0"

echo node_modules, .next 를 Git 추적에서 제거합니다...
git rm -r --cached node_modules 2>nul
git rm -r --cached .next 2>nul

echo 변경 사항을 마지막 커밋에 반영합니다...
git add .
git commit --amend -m "뻥 고스톱 점수판" --no-edit

echo.
echo 이제 아래 명령으로 푸시하세요:
echo   git push -u origin main
echo.
pause
