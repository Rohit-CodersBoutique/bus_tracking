// config/db.js
const mongoose = require('mongoose');

let isConnected = false;

async function connectDB(uri) {
  const MONGODB_URI = uri || process.env.MONGODB_URI || 'mongodb://localhost:27017/busdb';

  if (isConnected) return mongoose.connection;

  mongoose.set('strictQuery', true);

  // Helpful connection logs
  mongoose.connection.on('connected', () => console.log('[mongo] connected'));
  mongoose.connection.on('error', (err) => console.error('[mongo] error:', err?.message || err));
  mongoose.connection.on('disconnected', () => console.warn('[mongo] disconnected'));

  // Handle SIGINT/SIGTERM to close gracefully
  process.on('SIGINT', async () => {
    await mongoose.connection.close();
    console.log('[mongo] connection closed via SIGINT');
    process.exit(0);
  });
  process.on('SIGTERM', async () => {
    await mongoose.connection.close();
    console.log('[mongo] connection closed via SIGTERM');
    process.exit(0);
  });

  // Connect
  await mongoose.connect(MONGODB_URI, {
    autoIndex: process.env.NODE_ENV !== 'production'
  });

  isConnected = true;
  return mongoose.connection;
}

module.exports = { connectDB };
