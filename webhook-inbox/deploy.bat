@echo off
setlocal
cd /d "%~dp0"
echo Webhook Inbox by McOwino - Vercel deployment helper
echo.
where node >nul 2>nul || (echo Node.js is missing. Install Node.js 20 LTS from https://nodejs.org/ & pause & exit /b 1)
where npm >nul 2>nul || (echo npm is missing. Reinstall Node.js. & pause & exit /b 1)
echo Step 1: Installing project dependencies...
call npm install
if errorlevel 1 (echo Dependency installation failed.& pause & exit /b 1)
echo.
echo Step 2: Sign in to Vercel if you have not already.
call npx vercel login
if errorlevel 1 (echo Vercel login failed.& pause & exit /b 1)
echo.
echo Step 3: Link or create your Vercel project.
call npx vercel
if errorlevel 1 (echo Vercel project setup failed.& pause & exit /b 1)
echo.
echo IMPORTANT: Add DATABASE_URL, DIRECT_URL, AUTH_SECRET, NEXT_PUBLIC_APP_URL,
echo CRON_SECRET and RETENTION_DAYS in Vercel Project Settings - Environment Variables.
echo Then run: npx vercel env pull .env.local
pause
echo.
echo Step 4: Create database tables in Neon...
call npx prisma db push
if errorlevel 1 (echo Database setup failed. Check .env.local Neon URLs.& pause & exit /b 1)
echo.
echo Step 5: Deploy production...
call npx vercel --prod
if errorlevel 1 (echo Production deployment failed.& pause & exit /b 1)
echo.
echo Deployment command completed. Confirm the deployment and domain in Vercel.
pause
