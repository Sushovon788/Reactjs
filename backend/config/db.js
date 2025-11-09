const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    console.log('\n=== MongoDB Connection Debug ===');
    console.log('MONGO_URI exists:', !!process.env.MONGO_URI);
    console.log('MONGO_URI type:', typeof process.env.MONGO_URI);
    
    if (!process.env.MONGO_URI) {
      console.error('❌ ERROR: MONGO_URI is undefined!');
      console.error('Current directory:', __dirname);
      console.error('Process env keys:', Object.keys(process.env).filter(k => k.includes('MONGO')));
      process.exit(1);
    }

    // Show sanitized URI
    const sanitizedUri = process.env.MONGO_URI.replace(/:([^@]+)@/, ':****@');
    console.log('Connecting to:', sanitizedUri);

    const conn = await mongoose.connect(process.env.MONGO_URI);

    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    console.log('================================\n');
  } catch (error) {
    console.error(`❌ MongoDB connection error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;