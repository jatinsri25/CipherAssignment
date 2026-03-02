import mongoose from 'mongoose';
import { env } from './env.js';

export async function connectMongo() {
  if (!env.mongoUri) {
    // Mongo is optional in local setup; attempts are skipped when unavailable.
    return;
  }

  await mongoose.connect(env.mongoUri);
}
