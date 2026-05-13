import mongoose from 'mongoose';

let cachedConnection = null;

const connectDB = async () => {
  if (cachedConnection && mongoose.connection.readyState === 1) {
    return cachedConnection;
  }

  if (!process.env.MONGODB_URI) {
    throw new Error('Missing MONGODB_URI in server environment');
  }

  cachedConnection = await mongoose.connect(process.env.MONGODB_URI, {
    dbName: 'streamvault',
  });

  return cachedConnection;
};

export default connectDB;

