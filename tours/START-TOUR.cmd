@echo off
cd /d "%~dp0"
python launch.py
if errorlevel 1 (
  echo.
  echo The launcher needs Python 3. You can also open the hosted Tour Studio in your browser.
  pause
)
