import mongoose from 'mongoose';
import { env } from './env.js';

export type DatabaseStatus = 'connected' | 'disconnected' | 'disabled';

export async function connectDatabase(): Promise<void> {
  if (!env.mongodbUri) {
    console.info('[DB] MONGODB_URI not set — running without MongoDB (optional).');
    return;
  }

  try {
    await mongoose.connect(env.mongodbUri);
    console.info('[DB] Connected to MongoDB.');
  } catch (error) {
    console.error('[DB] Failed to connect to MongoDB:', error);
    throw error;
  }
}

export function getDatabaseStatus(): DatabaseStatus {
  if (!env.mongodbUri) {
    return 'disabled';
  }
  return mongoose.connection.readyState === 1 ? 'connected' : 'disconnected';
}
