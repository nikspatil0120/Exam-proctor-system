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

async function importDatabase() {
  try {
    // Connect to MongoDB
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    // Check if backup directory exists
    const backupDir = path.join(__dirname, '..', 'database-backup');
    if (!fs.existsSync(backupDir)) {
      console.error('❌ Backup directory not found. Please run export-database.js first.');
      return;
    }

    // Import each collection
    const collections = [
      { name: 'users', model: User },
      { name: 'exams', model: Exam },
      { name: 'submissions', model: Submission },
      { name: 'systemlogs', model: SystemLog }
    ];

    for (const collection of collections) {
      const filePath = path.join(backupDir, `${collection.name}.json`);
      
      if (fs.existsSync(filePath)) {
        console.log(`Importing ${collection.name}...`);
        const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
        
        // Clear existing data
        await collection.model.deleteMany({});
        
        // Insert new data
        if (data.length > 0) {
          await collection.model.insertMany(data);
          console.log(`✓ Imported ${data.length} documents to ${collection.name}`);
        } else {
          console.log(`⚠ No data found in ${collection.name}.json`);
        }
      } else {
        console.log(`⚠ File not found: ${filePath}`);
      }
    }

    console.log('\n✅ Database import completed successfully!');
    console.log('\nDefault login credentials:');
    console.log('Teacher: amitkumarnerurkar@examproctor.com / teacher123');
    console.log('Admin: admn@examproctor.com / admin123');

  } catch (error) {
    console.error('❌ Import failed:', error);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
}

// Run import if this script is executed directly
if (require.main === module) {
  importDatabase();
}

module.exports = importDatabase;
