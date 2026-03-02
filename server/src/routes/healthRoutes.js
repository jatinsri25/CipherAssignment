import { Router } from 'express';
import mongoose from 'mongoose';
import { pgPool } from '../config/postgres.js';

export const healthRouter = Router();

healthRouter.get('/', async (_req, res, next) => {
  try {
    await pgPool.query('SELECT 1');

    res.json({
      ok: true,
      postgres: 'up',
      mongo: mongoose.connection.readyState === 1 ? 'up' : 'down'
    });
  } catch (error) {
    next(error);
  }
});
