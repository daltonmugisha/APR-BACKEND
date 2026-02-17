const mongoose = require('mongoose');

const MASTER_DB_NAME = 'Apr_Database';

const forceDatabaseName = (uri, dbName) => {
  if (!uri || typeof uri !== 'string') return `mongodb://127.0.0.1:27017/${dbName}`;

  const hasProtocol = uri.startsWith('mongodb://') || uri.startsWith('mongodb+srv://');
  if (!hasProtocol) return `mongodb://127.0.0.1:27017/${dbName}`;

  const queryIndex = uri.indexOf('?');
  const base = queryIndex >= 0 ? uri.slice(0, queryIndex) : uri;
  const query = queryIndex >= 0 ? uri.slice(queryIndex) : '';
  const lastSlash = base.lastIndexOf('/');

  if (lastSlash < 0) return `${uri}/${dbName}`;

  const afterSlash = base.slice(lastSlash + 1);
  const authAndHost = base.slice(0, lastSlash + 1);

  if (!afterSlash || afterSlash.includes('@')) {
    return `${base}/${dbName}${query}`;
  }

  return `${authAndHost}${dbName}${query}`;
};

const connectDB = async () => {
  try {
    const fallbackLocalUri = `mongodb://127.0.0.1:27017/${MASTER_DB_NAME}`;
    const mongoUriRaw = process.env.MONGODB_URI || fallbackLocalUri;
    const mongoUri = forceDatabaseName(mongoUriRaw, MASTER_DB_NAME);

    if (process.env.NODE_ENV === 'production' && !process.env.MONGODB_URI) {
      throw new Error('MONGODB_URI is required in production');
    }

    const conn = await mongoose.connect(mongoUri);

    console.log(`MongoDB Connected: ${conn.connection.host}`);
    console.log(`Database: ${conn.connection.name}`);

    if (conn.connection.name !== MASTER_DB_NAME) {
      throw new Error(`Unexpected database selected: ${conn.connection.name}. Expected: ${MASTER_DB_NAME}`);
    }
  } catch (error) {
    console.error('Database Connection Error:', error.message);
    process.exit(1);
  }
};

mongoose.connection.on('connected', () => {
  console.log('Mongoose connected to MongoDB');
});

mongoose.connection.on('error', (err) => {
  console.error('Mongoose connection error:', err);
});

mongoose.connection.on('disconnected', () => {
  console.log('Mongoose disconnected from MongoDB');
});

process.on('SIGINT', async () => {
  await mongoose.connection.close();
  console.log('MongoDB connection closed through app termination');
  process.exit(0);
});

module.exports = connectDB;
