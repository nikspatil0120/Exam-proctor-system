@echo off
REM Exam Proctor System - New Device Setup Script (Windows)
REM This script helps set up the Exam Proctor System on a new device

echo 🚀 Setting up Exam Proctor System on new device...

REM Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js is not installed. Please install Node.js first:
    echo    https://nodejs.org/
    pause
    exit /b 1
)

REM Check if MongoDB is installed
mongod --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ⚠️  MongoDB is not installed. Please install MongoDB first:
    echo    https://www.mongodb.com/try/download/community
    echo    Or follow the MONGODB_SETUP_GUIDE.md
    pause
    exit /b 1
)

echo ✅ Prerequisites check passed

REM Install server dependencies
echo 📦 Installing server dependencies...
cd server
call npm install

REM Install client dependencies
echo 📦 Installing client dependencies...
cd ..\client
call npm install

REM Go back to root
cd ..

REM Create .env file if it doesn't exist
if not exist "server\.env" (
    echo 📝 Creating .env file...
    (
        echo # MongoDB Configuration
        echo MONGODB_URI=mongodb://localhost:27017/exam-proctoring
        echo.
        echo # Server Configuration
        echo PORT=5000
        echo.
        echo # JWT Secret ^(for authentication^)
        echo JWT_SECRET=your-secret-key-here-%RANDOM%
        echo.
        echo # Environment
        echo NODE_ENV=development
    ) > server\.env
    echo ✅ Created server\.env file
) else (
    echo ✅ .env file already exists
)

REM Start MongoDB if not running
echo 🗄️  Starting MongoDB...
net start MongoDB >nul 2>&1
if %errorlevel% neq 0 (
    echo ⚠️  Please start MongoDB manually or run as administrator
)

REM Wait a moment for MongoDB to start
timeout /t 3 /nobreak >nul

REM Check if database backup exists
if exist "database-backup" (
    echo 📥 Found database backup. Importing data...
    node scripts\import-database.js
) else (
    echo ℹ️  No database backup found. The system will create default users on first run.
)

echo.
echo 🎉 Setup completed successfully!
echo.
echo To start the application:
echo 1. Start the server: cd server ^&^& npm start
echo 2. Start the client: cd client ^&^& npm run dev
echo.
echo Default login credentials:
echo Teacher: amitkumarnerurkar@examproctor.com / teacher123
echo Admin: admn@examproctor.com / admin123
echo.
echo For detailed setup instructions, see MONGODB_SETUP_GUIDE.md
pause
