@echo off
title MEU AI System
color 0A
cls

echo.
echo  ╔══════════════════════════════════════╗
echo  ║        MEU AI Chatbot System         ║
echo  ║     Middle East University - NLP     ║
echo  ╚══════════════════════════════════════╝
echo.

REM ── Check Python ──────────────────────────────────────────────
python --version >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Python not found.
    pause & exit /b 1
)

REM ── Check Node ────────────────────────────────────────────────
node --version >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Node.js not found.
    pause & exit /b 1
)

REM ── Init DB ───────────────────────────────────────────────────
echo  [DB]       Initializing database...
cd /d "D:\NLP PROJECT\backend"
python -c "from database import init_db; init_db()" >nul 2>&1
echo  [DB]       Done.

REM ── Start Backend (Full: LLM + RAG) ──────────────────────────
echo  [Backend]  Starting full server (LLM + RAG)...
start "MEU Backend" cmd /k "cd /d "D:\NLP PROJECT\backend" && python server.py"

REM ── Start Frontend ────────────────────────────────────────────
echo  [Frontend] Starting React dev server...
start "MEU Frontend" cmd /k "cd /d "D:\NLP PROJECT\frontend" && npm run dev"

echo.
echo  ┌──────────────────────────────────────┐
echo  │  System is starting up...            │
echo  │                                      │
echo  │  Backend  → http://localhost:8000    │
echo  │  Frontend → http://localhost:5173    │
echo  │                                      │
echo  │  Note: LLM takes ~1-2 min to load.  │
echo  └──────────────────────────────────────┘
echo.
echo  Opening browser in 8 seconds...
timeout /t 8 /nobreak >nul
start http://localhost:5173

exit
