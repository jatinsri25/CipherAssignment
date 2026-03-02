import { app } from './app.js';
import { connectMongo } from './config/mongo.js';
import { env } from './config/env.js';
import { pgPool } from './config/postgres.js';

async function bootstrap() {
  try {
    await pgPool.query('SELECT 1');
    console.log('PostgreSQL connected.');

    await connectMongo();
    console.log('MongoDB connected.');

    app.listen(env.port, () => {
      console.log(`Server running at http://localhost:${env.port}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
}

bootstrap();
