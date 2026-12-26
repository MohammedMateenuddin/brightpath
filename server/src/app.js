import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env } from './config/env.js';
import { supabase } from './config/supabase.js';
import demoRoutes from './routes/demoRoutes.js';
import authRoutes from './routes/authRoutes.js';
import tutorRoutes from './routes/tutorRoutes.js';
import parentRoutes from './routes/parentRoutes.js';
import { notFoundHandler, errorHandler } from './middleware/errorHandler.js';

const app = express();

// Trust single proxy in production (Render / Railway / etc.) so rate limiters see real client IPs
if (env.nodeEnv === 'production') {
  app.set('trust proxy', 1);
}

app.use(helmet());

app.use(
  cors({
    origin(origin, callback) {
      // Allow same-origin / curl / Postman requests with no Origin header
      if (!origin || env.clientOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error('Not allowed by CORS'));
    },
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

app.use(express.json({ limit: '100kb' }));

app.get('/api/health', async (_req, res) => {
  const { error } = await supabase
    .from('demo_requests')
    .select('id', { head: true, count: 'exact' });

  if (error) {
    return res.status(503).json({ status: 'degraded', db: 'error' });
  }

  return res.json({ status: 'ok', db: 'connected' });
});

app.use('/api/demos', demoRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/tutor', tutorRoutes);
app.use('/api/parent', parentRoutes);

app.use('/api', notFoundHandler);
app.use(errorHandler);

export default app;
