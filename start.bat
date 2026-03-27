@echo off
SETLOCAL EnableDelayedExpansion

echo ========================================
echo CogniCore Personal Assistant - Start Setup
echo ========================================

:: Pruefen ob Docker laeuft
docker info >nul 2>&1
if %errorlevel% neq 0 (
    echo [FEHLER] Docker laeuft nicht oder ist nicht installiert.
    echo Bitte installiere Docker Desktop und starte es.
    pause
    exit /b
)

:: Pruefen ob .env existiert
if not exist ".env" (
    echo [INFO] Keine .env Datei gefunden. Erstelle eine neue...
    set /p API_KEY="Bitte gib deinen Gemini API Key ein: "
    echo API_KEY=!API_KEY!> .env
    echo [INFO] .env Datei erfolgreich erstellt.
)

echo [INFO] Starte CogniCore Container...
set "HOST_PORT=58137"
for /f "usebackq delims= %%P in (`powershell -NoProfile -Command "$port=58137; while($true){ $listener=$null; try { $listener=[System.Net.Sockets.TcpListener]::new([System.Net.IPAddress]::Loopback, $port); $listener.Start(); $listener.Stop(); Write-Output $port; break } catch { $port++ } }"`)) do set "HOST_PORT=%%P"
echo [INFO] Verwende Host-Port !HOST_PORT!
docker-compose up -d

echo [INFO] Warte auf den Start der Anwendung...
timeout /t 5 /nobreak >nul

echo [INFO] Oeffne CogniCore im Standardbrowser...
start "" http://localhost:!HOST_PORT!

echo [ERFOLG] CogniCore laeuft im Hintergrund
Druecken Sie eine beliebige Taste . . .
pause >nul
