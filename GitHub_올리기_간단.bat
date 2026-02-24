@echo off
cd /d "%~dp0"

echo ============================================
echo  Push to GitHub
echo ============================================
echo.

git add -A
git status
echo.
echo Commit and push? (add + commit + push)
pause

git commit -m "update: og-image and assets for link preview"
if errorlevel 1 (
  echo Nothing to commit or commit failed.
  pause
  exit /b 0
)

git push
if errorlevel 1 (
  echo.
  echo Push failed. Try: git push -u origin main
  pause
  exit /b 1
)

echo.
echo OK. Pushed to GitHub.
pause
