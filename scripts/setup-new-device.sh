#!/bin/bash

# Exam Proctor System - New Device Setup Script
# This script helps set up the Exam Proctor System on a new device

echo "🚀 Setting up Exam Proctor System on new device..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js first:"
    echo "   https://nodejs.org/"
    exit 1
fi

# Check if MongoDB is installed
if ! command -v mongod &> /dev/null; then
    echo "⚠️  MongoDB is not installed. Please install MongoDB first:"
    echo "   https://www.mongodb.com/try/download/community"
    echo "   Or follow the MONGODB_SETUP_GUIDE.md"
    exit 1
fi

echo "✅ Prerequisites check passed"

# Install server dependencies
echo "📦 Installing server dependencies..."
cd server
npm install

# Install client dependencies
echo "📦 Installing client dependencies..."
cd ../client
npm install

# Go back to root
cd ..

# Create .env file if it doesn't exist
if [ ! -f "server/.env" ]; then
    echo "📝 Creating .env file..."
    cat > server/.env << EOF
# MongoDB Configuration
MONGODB_URI=mongodb://localhost:27017/exam-proctoring

# Server Configuration
PORT=5000

# JWT Secret (for authentication)
JWT_SECRET=your-secret-key-here-$(date +%s)

# Environment
NODE_ENV=development
EOF
    echo "✅ Created server/.env file"
else
    echo "✅ .env file already exists"
fi

# Start MongoDB if not running
echo "🗄️  Starting MongoDB..."
if command -v brew &> /dev/null; then
    # macOS
    brew services start mongodb/brew/mongodb-community
elif command -v systemctl &> /dev/null; then
    # Linux
    sudo systemctl start mongod
else
    echo "⚠️  Please start MongoDB manually"
fi

# Wait a moment for MongoDB to start
sleep 3

# Check if database backup exists
if [ -d "database-backup" ]; then
    echo "📥 Found database backup. Importing data..."
    node scripts/import-database.js
else
    echo "ℹ️  No database backup found. The system will create default users on first run."
fi

echo ""
echo "🎉 Setup completed successfully!"
echo ""
echo "To start the application:"
echo "1. Start the server: cd server && npm start"
echo "2. Start the client: cd client && npm run dev"
echo ""
echo "Default login credentials:"
echo "Teacher: amitkumarnerurkar@examproctor.com / teacher123"
echo "Admin: admn@examproctor.com / admin123"
echo ""
echo "For detailed setup instructions, see MONGODB_SETUP_GUIDE.md"
