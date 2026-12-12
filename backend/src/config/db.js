import dns from 'node:dns';
import mongoose from 'mongoose';
import { isProd } from './env.js';

export async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI is missing in environment variables');
  }

  // Only override DNS in local dev (or if explicitly requested) so production VPC/PrivateLink DNS is respected
  if (!isProd || process.env.FORCE_PUBLIC_DNS === 'true') {
    try {
      dns.setServers(['8.8.8.8', '1.1.1.1']);
    } catch {
      // fallback to system DNS
    }
  }

  mongoose.set('strictQuery', true);

  await mongoose.connect(uri, {
    maxPoolSize: 20,
    serverSelectionTimeoutMS: 10000,
    socketTimeoutMS: 45000,
  });

  console.log(`[MongoDB] Connected to database: ${mongoose.connection.name}`);
  return mongoose.connection;
}
