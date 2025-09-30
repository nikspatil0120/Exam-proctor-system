# Quick Setup Guide - Exam Proctor System

## 🚀 Fast Setup on New Device

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (Community Server)
- Git

### Option 1: Automated Setup (Recommended)

**Windows:**
```bash
git clone https://github.com/nikspatil0120/Exam-proctor-system.git
cd Exam-proctor-system
scripts\setup-new-device.bat
```

**Linux/macOS:**
```bash
git clone https://github.com/nikspatil0120/Exam-proctor-system.git
cd Exam-proctor-system
chmod +x scripts/setup-new-device.sh
./scripts/setup-new-device.sh
```

### Option 2: Manual Setup

1. **Clone Repository**
```bash
git clone https://github.com/nikspatil0120/Exam-proctor-system.git
cd Exam-proctor-system
```

2. **Install Dependencies**
```bash
# Server
cd server
npm install

# Client  
cd ../client
npm install
```

3. **Setup MongoDB**
```bash
# Start MongoDB service
# Windows: net start MongoDB
# Linux: sudo systemctl start mongod
# macOS: brew services start mongodb/brew/mongodb-community
```

4. **Configure Environment**
```bash
# Create .env file in server directory
cd ../server
echo "MONGODB_URI=mongodb://localhost:27017/exam-proctoring" > .env
echo "PORT=5000" >> .env
echo "JWT_SECRET=your-secret-key-here" >> .env
echo "NODE_ENV=development" >> .env
```

5. **Start Application**
```bash
# Terminal 1 - Server
cd server
npm start

# Terminal 2 - Client
cd client
npm run dev
```

## 🔄 Database Migration

### Export from Current Device
```bash
cd server
npm run export-db
```

### Import to New Device
```bash
# Copy database-backup folder to new device
cd server
npm run import-db
```

## 🔑 Default Login Credentials

- **Teacher**: `amitkumarnerurkar@examproctor.com` / `teacher123`
- **Admin**: `admn@examproctor.com` / `admin123`

## 🌐 Access URLs

- **Client**: http://localhost:5173
- **Server**: http://localhost:5000
- **Health Check**: http://localhost:5000/api/health

## 🛠️ Troubleshooting

### MongoDB Issues
```bash
# Check if MongoDB is running
mongosh --eval "db.adminCommand('ismaster')"

# Start MongoDB
# Windows: net start MongoDB
# Linux: sudo systemctl start mongod
# macOS: brew services start mongodb/brew/mongodb-community
```

### Port Issues
```bash
# Check if ports are in use
netstat -an | findstr :5000
netstat -an | findstr :5173

# Kill process using port (Windows)
netstat -ano | findstr :5000
taskkill /PID <PID> /F
```

### Dependencies Issues
```bash
# Clear npm cache
npm cache clean --force

# Delete node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

## 📚 Detailed Documentation

For comprehensive setup instructions, see:
- `MONGODB_SETUP_GUIDE.md` - Complete MongoDB setup guide
- `README.md` - Project overview and features

## 🆘 Need Help?

1. Check the troubleshooting section above
2. Review the detailed setup guide
3. Ensure all prerequisites are installed
4. Check MongoDB connection: `mongosh "mongodb://localhost:27017/exam-proctoring"`
