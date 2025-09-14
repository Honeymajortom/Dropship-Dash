@echo off
echo Creating environment file for dropship dashboard...

echo VITE_API_BASE_URL=http://localhost:5000/api > .env.local

echo.
echo Environment file created successfully!
echo File: .env.local
echo Content: VITE_API_BASE_URL=http://localhost:5000/api
echo.
echo Now you can start the frontend with: npm run dev
pause
