require('dotenv').config();
const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const path = require('path');
const rateLimit = require('express-rate-limit');

// ── Environment validation ────────────────────────────────────────────────────
const REQUIRED_ENV = ['DATABASE_URL', 'JWT_SECRET'];
const missing = REQUIRED_ENV.filter(k => !process.env[k]);
if (missing.length > 0) {
  console.error(`[STARTUP ERROR] Missing required env vars: ${missing.join(', ')}`);
  console.error('Please check your .env file. Server will start but may not function correctly.');
}

// Route Imports
const authRoutes         = require('./routes/auth.routes');
const vehicleRoutes      = require('./routes/vehicle.routes');
const userRoutes         = require('./routes/user.routes');
const bookingRoutes      = require('./routes/booking.routes');
const maintenanceRoutes  = require('./routes/maintenance.routes');
const financeRoutes      = require('./routes/finance.routes');
const notificationRoutes = require('./routes/notification.routes');
const uploadRoutes       = require('./routes/upload.routes');
const driverRoutes       = require('./routes/driver.routes');

const app  = express();
const PORT = process.env.PORT || 5000;

// ── CORS ─────────────────────────────────────────────────────────────────────
const allowedOrigins = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(',').map(o => o.trim())
  : ['http://localhost:3000', 'http://localhost:3001'];

app.use(cors({ origin: allowedOrigins, credentials: true }));

// ── Core Middleware ───────────────────────────────────────────────────────────
app.use(express.json({ limit: '10mb' }));
app.use(cookieParser());

// ── Serve Uploads ─────────────────────────────────────────────────────────────
app.use('/uploads', express.static(path.join(__dirname, '../public/uploads')));

// ── Rate Limiters ─────────────────────────────────────────────────────────────
// Strict limiter for auth routes — 10 attempts per 15 minutes per IP
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many login attempts. Please try again in 15 minutes.' },
  skipSuccessfulRequests: true,  // only count failed attempts
});

// General API limiter — 300 requests per minute per IP
const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests. Please slow down.' },
});

app.use('/api/', apiLimiter);
app.use('/api/auth/login',    authLimiter);
app.use('/api/auth/register', authLimiter);

// ── Root Route ────────────────────────────────────────────────────────────────
app.get('/', (req, res) => {
  res.json({
    status: 'active',
    service: 'Rentra Enterprise API',
    version: '6.0',
    timestamp: new Date().toISOString(),
  });
});

// ── Route Mounting ────────────────────────────────────────────────────────────
app.use('/api/auth',          authRoutes);
app.use('/api/vehicles',      vehicleRoutes);
app.use('/api/users',         userRoutes);
app.use('/api/bookings',      bookingRoutes);
app.use('/api/maintenance',   maintenanceRoutes);
app.use('/api/finance',       financeRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/uploads',       uploadRoutes);
app.use('/api/drivers',       driverRoutes);

// ── 404 Handler ───────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.path}` });
});

// ── Global Error Handler ──────────────────────────────────────────────────────
// Must have 4 params for Express to treat as error middleware
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error('[UNHANDLED ERROR]', err.message, err.stack);
  const status = err.status || err.statusCode || 500;
  res.status(status).json({
    error: process.env.NODE_ENV === 'production'
      ? 'An internal server error occurred.'
      : err.message || 'Internal Server Error',
  });
});

// ── Server Start ──────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`✅ Rentra API running on port ${PORT}`);
  console.log(`   CORS origins: ${allowedOrigins.join(', ')}`);
  console.log(`   Environment: ${process.env.NODE_ENV || 'development'}`);
});

// Keep process alive
setInterval(() => {}, 1000);
