@echo off
title Vaellum - Game Selling Site
echo Starting Vaellum Development Server and G2A Proxy...

:: Check if node_modules exists
if not exist "node_modules\" (
    echo node_modules not found. Installing dependencies...
    call npm install
)

:: Start the G2A Proxy Server
echo Launching G2A Proxy Server on port 3001...
start "G2A Proxy" cmd /k "node server.js"

:: Start the Vite dev server
echo Launching Vite on port 3000...
start "Vite Dev" cmd /k "npm run dev"

:: Wait for a few seconds
timeout /t 5 /nobreak > nul

:: Open the website
echo Opening browser to http://localhost:3000
start http://localhost:3000

echo.
echo Vaellum is now running with Proxy.
pause