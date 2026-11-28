import dotenv from 'dotenv';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '.env') });

import connectDB from './config/db.js';
import { apiLimiter } from './middleware/rateLimiters.js';
import { notFoundHandler, errorHandler } from './middleware/errorHandler.js';

import authRoutes from './routes/authRoutes.js';
import reservationRoutes from './routes/reservationRoutes.js';
import adminReservationRoutes from './routes/adminReservationRoutes.js';
import { publicMenuRouter, adminMenuRouter } from './routes/menuRoutes.js';
import { publicReviewRouter, adminReviewRouter } from './routes/reviewRoutes.js';
import { publicNewsletterRouter, adminNewsletterRouter } from './routes/newsletterRoutes.js';
import adminMiscRoutes from './routes/adminMiscRoutes.js';

const app = express();

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((o) => o.trim());

app.use(
  cors({
    origin: (origin, cb) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return cb(null, true);
      }
      return cb(new Error('Origin not allowed by CORS'));
    },
    credentials: true,
  })
);

app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));
app.use(cookieParser());
app.use('/api', apiLimiter);

// Serve uploaded menu imagery
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'urban-spoon-api', timestamp: new Date().toISOString() });
});

// Public & Auth APIs
app.use('/api/auth', authRoutes);
app.use('/api/reservations', reservationRoutes);
app.use('/api/menu', publicMenuRouter);
app.use('/api/reviews', publicReviewRouter);
app.use('/api/newsletter', publicNewsletterRouter);

// Admin APIs
app.use('/api/admin/reservations', adminReservationRoutes);
app.use('/api/admin/menu', adminMenuRouter);
app.use('/api/admin/reviews', adminReviewRouter);
app.use('/api/admin/newsletter', adminNewsletterRouter);
app.use('/api/admin', adminMiscRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

const PORT = Number(process.env.PORT) || 5000;

connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Urban Spoon API server listening on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  });
