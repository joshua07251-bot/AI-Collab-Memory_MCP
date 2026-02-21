@echo off
chcp 949 >nul
echo.
echo ============================================
echo   AI-Collab-Memory - Install
echo   AI Collaboration Memory MCP Server
echo ============================================
echo.

REM Node.js check
echo [1/3] Checking Node.js...
where node >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo.
    echo [ERROR] Node.js is not installed!
    echo.
    echo Download from: https://nodejs.org
    echo.
    pause
    exit /b 1
)
for /f "tokens=*" %%i in ('node -v') do echo [OK] Node.js %%i
echo.

REM Install packages
echo [2/3] Installing packages... (1-2 min)
call npm install
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Package install failed!
    pause
    exit /b 1
)
echo [OK] Packages installed!
echo.

REM Build
echo [3/3] Building...
call npm run build
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Build failed!
    pause
    exit /b 1
)
echo [OK] Build complete!
echo.

REM Create data folder
if not exist "data" mkdir data

echo.
echo ============================================
echo   INSTALL COMPLETE!
echo ============================================
echo.
echo MCP Path: %cd%\dist\index.js
echo.
echo --- Claude Code ---
echo claude mcp add ai-collab-memory -- node "%cd%\dist\index.js"
echo.
echo --- Codex (config.toml) ---
echo [mcp_servers.ai-collab-memory]
echo command = "node"
echo args = ["%cd:\=/%/dist/index.js"]
echo.
echo --- Antigravity (JSON) ---
echo "ai-collab-memory": {
echo   "command": "node",
echo   "args": ["%cd:\=/%/dist/index.js"]
echo }
echo.
pause
