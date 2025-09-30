const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');

// Import models
const User = require('../server/models/User');
const Exam = require('../server/models/Exam');
const Submission = require('../server/models/Submission');
const SystemLog = require('../server/models/SystemLog');

// MongoDB connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/exam-proctoring';

async function exportDatabase() {
  try {
    // Connect to MongoDB
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    // Create backup directory
    const backupDir = path.join(__dirname, '..', 'database-backup');
    if (!fs.existsSync(backupDir)) {
      fs.mkdirSync(backupDir, { recursive: true });
    }

    // Export each collection
    const collections = [
      { name: 'users', model: User },
      { name: 'exams', model: Exam },
      { name: 'submissions', model: Submission },
      { name: 'systemlogs', model: SystemLog }
    ];

    for (const collection of collections) {
      console.log(`Exporting ${collection.name}...`);
      const data = await collection.model.find({});
      
      const filePath = path.join(backupDir, `${collection.name}.json`);
      fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
      console.log(`✓ Exported ${data.length} documents to ${filePath}`);
    }

    console.log('\n✅ Database export completed successfully!');
    console.log(`📁 Backup files saved in: ${backupDir}`);
    console.log('\nTo import on another device:');
    console.log('1. Copy the database-backup folder to the new device');
    console.log('2. Run: node scripts/import-database.js');

  } catch (error) {
    console.error('❌ Export failed:', error);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
}

// Run export if this script is executed directly
if (require.main === module) {
  exportDatabase();
}

module.exports = exportDatabase;
