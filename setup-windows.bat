@echo off
setlocal enabledelayedexpansion

echo TradingView PineScript MCP - Windows Setup
echo ==========================================
echo.

:: Get the installation directory (where this script is located)
set "INSTALL_DIR=%~dp0"
:: Remove trailing backslash
if "%INSTALL_DIR:~-1%"=="\" set "INSTALL_DIR=%INSTALL_DIR:~0,-1%"

set "CONFIG_DIR=%APPDATA%\Claude"
set "CONFIG_FILE=%CONFIG_DIR%\claude_desktop_config.json"

:: Step 1: Check for Node.js
echo Checking prerequisites...
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo.
    echo Node.js not found.
    echo.
    echo Please install Node.js first:
    echo   1. Go to https://nodejs.org
    echo   2. Download the LTS version
    echo   3. Run the installer
    echo   4. Restart this command prompt
    echo   5. Re-run this setup script
    echo.
    pause
    exit /b 1
)

for /f "tokens=*" %%i in ('node -v') do set NODE_VERSION=%%i
echo   Node.js: %NODE_VERSION%

:: Step 2: Verify the MCP server files exist
if not exist "%INSTALL_DIR%\dist\index.js" (
    echo.
    echo Error: dist\index.js not found.
    echo The package may be incomplete. Please re-download.
    echo.
    pause
    exit /b 1
)
echo   MCP Server: Found

:: Step 3: Create Claude config directory if needed
if not exist "%CONFIG_DIR%" (
    echo.
    echo Creating Claude config directory...
    mkdir "%CONFIG_DIR%"
)

:: Step 4: Backup existing config if present
if exist "%CONFIG_FILE%" (
    for /f "tokens=2 delims==" %%a in ('wmic os get localdatetime /value') do set datetime=%%a
    set "BACKUP_TIMESTAMP=%datetime:~0,8%%datetime:~8,6%"
    copy "%CONFIG_FILE%" "%CONFIG_FILE%.backup.!BACKUP_TIMESTAMP!" >nul
    echo   Backed up existing config
)

:: Step 5: Create or update the config file using PowerShell
echo.
echo Configuring Claude Desktop...

:: Escape backslashes for JSON (double them)
set "INSTALL_DIR_ESCAPED=%INSTALL_DIR:\=\\%"

powershell -ExecutionPolicy Bypass -Command ^
    "$configPath = '%CONFIG_FILE%';" ^
    "$installDir = '%INSTALL_DIR_ESCAPED%';" ^
    "" ^
    "# Load existing config or create new one" ^
    "$config = @{};" ^
    "if (Test-Path $configPath) {" ^
    "    try {" ^
    "        $content = Get-Content $configPath -Raw;" ^
    "        $config = $content | ConvertFrom-Json -AsHashtable;" ^
    "    } catch {" ^
    "        $config = @{};" ^
    "    }" ^
    "}" ^
    "" ^
    "# Ensure mcpServers exists" ^
    "if (-not $config.ContainsKey('mcpServers')) {" ^
    "    $config['mcpServers'] = @{};" ^
    "}" ^
    "" ^
    "# Add the PineScript MCP server" ^
    "$config['mcpServers']['tradingview-pinescript'] = @{" ^
    "    command = 'node';" ^
    "    args = @($installDir + '\\dist\\index.js');" ^
    "};" ^
    "" ^
    "# Write the config" ^
    "$json = $config | ConvertTo-Json -Depth 10;" ^
    "Set-Content -Path $configPath -Value $json -Encoding UTF8;" ^
    "Write-Host '  Configuration updated successfully';"

echo.
echo Setup complete!
echo.
echo Next steps:
echo   1. Restart Claude Desktop (close and reopen)
echo   2. Start a new conversation
echo   3. Ask Claude to create a PineScript indicator
echo.
echo Example prompts to try:
echo   - "Create an RSI indicator with overbought/oversold zones"
echo   - "Generate a moving average crossover strategy"
echo   - "Validate this PineScript code: //@version=6..."
echo.
echo Installation path: %INSTALL_DIR%
echo Config file: %CONFIG_FILE%
echo.
pause
