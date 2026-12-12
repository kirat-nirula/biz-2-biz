import 'dotenv/config';
import express from 'express';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import { validateEnv, isProd } from './config/env.js';
import { connectDB } from './config/db.js';
import {
  buildSecurityMiddleware,
  noSqlSanitizer,
  enforceHttps,
  permissionsPolicy,
} from './middleware/security.js';
import { errorHandler } from './middleware/auth.js';

import authRoutes from './routes/auth.js';
import productRoutes from './routes/products.js';
import rfqRoutes from './routes/rfqs.js';
import orderRoutes from './routes/orders.js';
import profileRoutes from './routes/profile.js';
import wishlistRoutes from './routes/wishlist.js';
import reviewRoutes from './routes/reviews.js';
import messageRoutes from './routes/messages.js';
import notificationRoutes from './routes/notifications.js';

// Fail fast if required secrets or production CORS settings are missing/invalid
validateEnv();

const app = express();
const PORT = Number(process.env.PORT) || 5000;

const {
  corsMiddleware,
  helmetMiddleware,
  csrfProtection,
  apiLimiter,
  authLimiter,
  loginLimiter,
  writeLimiter,
} = buildSecurityMiddleware();

// Disable X-Powered-By and nested qs query parsing (prevents nested query operator injection)
app.disable('x-powered-by');
app.set('query parser', 'simple');

// Only trust reverse proxy headers when explicitly configured (or in production behind a proxy)
if (process.env.TRUST_PROXY) {
  const hops = Number(process.env.TRUST_PROXY);
  app.set('trust proxy', Number.isNaN(hops) ? process.env.TRUST_PROXY : hops);
} else if (isProd) {
  app.set('trust proxy', 1);
}

app.use(enforceHttps);
app.use(helmetMiddleware);
app.use(permissionsPolicy);
app.use(corsMiddleware);
app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());
app.use(noSqlSanitizer);
app.use(csrfProtection);
app.use(morgan(isProd ? 'combined' : 'dev'));
app.use('/api/v1', apiLimiter);

app.get('/api/v1/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'biz2biz-api',
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/v1/auth/login', loginLimiter);
app.use('/api/v1/auth/demo-login', loginLimiter);
app.use('/api/v1/auth', authLimiter, authRoutes);
app.use('/api/v1/products', productRoutes);
app.use('/api/v1/rfqs', writeLimiter, rfqRoutes);
app.use('/api/v1/orders', writeLimiter, orderRoutes);
app.use('/api/v1/profile', profileRoutes);
app.use('/api/v1/wishlist', wishlistRoutes);
app.use('/api/v1/reviews', writeLimiter, reviewRoutes);
app.use('/api/v1/messages', writeLimiter, messageRoutes);
app.use('/api/v1/notifications', notificationRoutes);

app.use((_req, res) => {
  res.status(404).json({ error: 'API endpoint not found' });
});

app.use(errorHandler);

async function start() {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`[BIZ 2 BIZ API] Secure server running on port ${PORT} (${process.env.NODE_ENV || 'development'})`);
    });
  } catch (err) {
    console.error('[Startup Failed]', err.message);
    process.exit(1);
  }
}

start();
