@echo off
cd /d "%~dp0"

echo ============================================
echo  card_ deploy
echo ============================================

echo.
echo [1/2] vercel link...
call npx vercel link --project card_ --yes
if errorlevel 1 goto err1

echo.
echo [2/2] vercel --prod...
call npx vercel --prod --yes
if errorlevel 1 goto err2

echo.
echo OK. Check Vercel URL.
goto end

:err1
echo.
echo Link failed. Run: npx vercel login
pause
exit /b 1

:err2
echo.
echo Deploy failed.
pause
exit /b 1

:end
echo.
pause
