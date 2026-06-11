const mongoose = require('mongoose');
const { mongoUri, nodeEnv } = require('./env');
const logger = require('../utils/logger');

let memoryServer = null;

const connectWithMemoryServer = async () => {
  const { MongoMemoryServer } = require('mongodb-memory-server');
  memoryServer = await MongoMemoryServer.create();
  const uri = memoryServer.getUri();
  await mongoose.connect(uri);
  logger.info('MongoDB connected (in-memory dev database)');
  logger.warn('Data will be lost on restart. Set a valid MONGO_URI in server/.env for persistent storage.');
};

const connectDB = async () => {
  const useMemoryDb = process.env.USE_MEMORY_DB === 'true';

  if (useMemoryDb) {
    await connectWithMemoryServer();
    const ensureDevSeed = require('../utils/ensureDevSeed');
    await ensureDevSeed();
    return;
  }

  if (!mongoUri) {
    if (nodeEnv === 'development') {
      logger.warn('MONGO_URI is not set — using in-memory database for development');
      await connectWithMemoryServer();
      return;
    }
    logger.error('MONGO_URI is not defined in environment variables');
    process.exit(1);
  }

  try {
    await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 8000,
    });
    logger.info('MongoDB connected successfully');
  } catch (err) {
    const isDnsOrNetwork =
      err.message.includes('ENOTFOUND') ||
      err.message.includes('ECONNREFUSED') ||
      err.message.includes('querySrv');

    if (nodeEnv === 'development' && isDnsOrNetwork) {
      logger.warn(`Could not reach MongoDB at configured URI: ${err.message}`);
      logger.warn('Falling back to in-memory database for development...');
      await connectWithMemoryServer();
      const ensureDevSeed = require('../utils/ensureDevSeed');
      await ensureDevSeed();
      return;
    }

    logger.error(`MongoDB connection error: ${err.message}`);
    logger.error(
      'Fix: Create a free cluster at https://cloud.mongodb.com, copy the connection string, and set MONGO_URI in server/.env'
    );
    process.exit(1);
  }
};

const disconnectDB = async () => {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
  }
};

module.exports = connectDB;
module.exports.disconnectDB = disconnectDB;
