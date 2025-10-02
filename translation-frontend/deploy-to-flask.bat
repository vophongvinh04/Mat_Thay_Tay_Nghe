@echo off
echo Building frontend...
call npm run build

echo Copying to Flask backend...
REM Thay đổi đường dẫn này thành đường dẫn thực tế của Flask project
set FLASK_PROJECT_PATH=C:\path\to\your\flask\project

if exist "%FLASK_PROJECT_PATH%\dist" (
    rmdir /s /q "%FLASK_PROJECT_PATH%\dist"
)

xcopy /e /i "dist" "%FLASK_PROJECT_PATH%\dist"

echo Frontend deployed to Flask backend successfully!
pause