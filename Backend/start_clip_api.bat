@echo off
REM Start CLIP API Flask server

cd /d "%~dp0"

REM Activate virtual environment
call ..\.venv\Scripts\activate.bat

REM Start Flask server
python clip_api.py

pause
