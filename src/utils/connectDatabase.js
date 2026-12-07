const mongoose = require('mongoose');

async function connectDatabase() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error('MONGODB_URI is missing. Copy .env.example to .env and set it.');

  if (process.env.NODE_ENV === 'production' && !uri.startsWith('mongodb+srv://')) {
    throw new Error('Production must use a MongoDB Atlas URI beginning with mongodb+srv://.');
  }

  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
  console.log(`Connected to MongoDB database: ${mongoose.connection.name}`);
}

module.exports = connectDatabase;
