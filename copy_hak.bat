@echo off
chcp 65001 >nul
set "SRC=C:\Users\chick\.cursor\projects\c-Users-chick-Downloads\assets\c__Users_chick_AppData_Roaming_Cursor_User_workspaceStorage_4924d99a02330876c04a2d78ce179611_images_25056a05-5fe0-4dda-9dea-8dbb57e912ec-Photoroom-409a6241-4815-4f7d-b8ba-369502b29e0d.png"
set "DEST=%~dp0hak.png"
if exist "%SRC%" (
  copy /Y "%SRC%" "%DEST%" && echo hak.png 복사 완료. || echo 복사 실패.
) else (
  echo 원본 파일을 찾을 수 없습니다. 학 이미지를 이 폴더에 hak.png 로 저장해 주세요.
)
pause
