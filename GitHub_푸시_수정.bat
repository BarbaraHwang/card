@echo off
chcp 65001 >nul
cd /d "%~dp0"

echo ============================================
echo  모든 커밋 히스토리에서 node_modules, .next 제거
echo  (GitHub 100MB 제한 때문에 필요)
echo ============================================
echo.

echo [0/3] unstaged 변경이 있으면 임시 저장합니다...
git stash push -u -m "뻥_푸시수정_임시" 2>nul
echo.

echo [1/3] 전체 히스토리에서 node_modules, .next 제거 중...
set FILTER_BRANCH_SQUELCH_WARNING=1
git filter-branch --force --index-filter "git rm -rf --cached --ignore-unmatch node_modules .next" --prune-empty HEAD
if errorlevel 1 (
  echo filter-branch 실패. stash 했던 내용 복구 중...
  git stash pop 2>nul
  pause
  exit /b 1
)

echo [2/3] 임시 저장한 변경 복구 중...
git stash pop 2>nul
echo.

echo [3/3] 원격에 강제 푸시합니다...
git push --force origin main
if errorlevel 1 (
  echo.
  echo 푸시 실패. 아래를 수동으로 실행해 보세요:
  echo   git push --force -u origin main
) else (
  echo.
  echo 완료. GitHub에 정상 푸시되었습니다.
)

echo.
pause
