@echo off
chcp 65001 >nul
cd /d "%~dp0"

if not exist ".git" (
  echo Git 저장소 초기화 중...
  git init
  if errorlevel 1 (
    echo Git이 설치되어 있는지 확인해 주세요. https://git-scm.com
    pause
    exit /b 1
  )
)

echo 변경된 파일 추가 중... (node_modules, .next 제외)
git add .
git reset -- node_modules/ .next/ 2>nul
git status

git commit -m "뻥 고스톱 점수판" 2>nul
if errorlevel 1 (
  echo 이미 최신 커밋이거나 커밋할 변경이 없습니다.
) else (
  echo 커밋 완료.
)

echo.
echo ========================================
echo   GitHub에 올리는 방법
echo ========================================
echo 1. https://github.com/new 접속
echo 2. 저장소 이름 입력 (예: bbung-gostop)
echo 3. "Create repository" 클릭
echo 4. 아래 명령을 복사해서 터미널에 붙여넣기
echo    (YOUR_USERNAME과 YOUR_REPO를 본인 정보로 바꾸세요)
echo.
echo    git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
echo    git branch -M main
echo    git push -u origin main
echo.
echo ========================================
pause
