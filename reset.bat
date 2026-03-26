@echo off
echo ==========================================
echo CogniCore Personal Assistant - Reset
echo ==========================================

echo [WARNUNG] Dies wird die Container stoppen und loeschen.
pause

echo [INFO] Stoppe und loesche CogniCore Container und Images...
docker-compose down -v --rmi local

echo [ERFOLG] Reset abgeschlossen.
pause
