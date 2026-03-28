@echo off
title LANCEUR BIM AUTOMATIQUE
color 0A
echo ==========================================
echo      DEMARRAGE DE TON LOGICIEL BIM
echo ==========================================

:: 1. Démarrage du Backend (Le Cerveau)
echo.
echo [1/3] Allumage du serveur Python...
:: %%~dp0 correspond au dossier actuel du fichier .bat
start "BACKEND - API" cmd /k "cd /d "%~dp0Backend" && venv\Scripts\activate && uvicorn main:app --reload"

:: 2. Démarrage du Frontend (Les Yeux)
echo.
echo [2/3] Allumage de l'interface 3D...
start "FRONTEND - REACT" cmd /k "cd /d "%~dp0Frontend" && npm run dev"

:: 3. Ouverture du Navigateur
echo.
echo [3/3] Ouverture de la page web dans 2 secondes...
timeout /t 2 >nul
start http://localhost:5173

echo.
echo ✅ SUCCES ! Tout tourne. Ne ferme pas les fenetres noires.
pause