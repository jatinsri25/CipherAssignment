import cors from 'cors';
import express from 'express';
import morgan from 'morgan';
import { env } from './config/env.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { optionalAuth } from './middleware/authMiddleware.js';
import { assignmentRouter } from './routes/assignmentRoutes.js';
import { authRouter } from './routes/authRoutes.js';
import { healthRouter } from './routes/healthRoutes.js';

export const app = express();

app.use(
  cors({
    origin: env.clientOrigin,
    credentials: true
  })
);
app.use(express.json({ limit: '200kb' }));
app.use(morgan('dev'));

app.get('/', (_req, res) => {
  res.json({ message: 'CipherSQLStudio API is running.' });
});

app.use('/api/health', healthRouter);
app.use('/api/auth', authRouter);
app.use('/api/assignments', optionalAuth, assignmentRouter);

app.use(notFoundHandler);
app.use(errorHandler);
