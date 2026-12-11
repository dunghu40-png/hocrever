@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo ========================================================
echo   JS Reverse Lab - Hoc Dich Nguoc JavaScript, AST, JSVM
echo   Dang mo trinh duyet tai: http://127.0.0.1:8686
echo ========================================================
start "" "http://127.0.0.1:8686"
python -m http.server 8686 --bind 127.0.0.1
