import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import dotenv from 'dotenv';
import { createServer } from 'http';
import winston from 'winston';
import expressRateLimit from 'express-rate-limit';

// Load environment variables (but don't override existing ones)
// Use .env.local in development if it exists
if (!process.env.DATABASE_URL) {
  const envFile = process.env.NODE_ENV === 'development' && require('fs').existsSync('.env.local')
    ? { path: '.env.local' }
    : {};
  dotenv.config(envFile);
}

// Import routes and middleware
import authRoutes from './auth/auth.routes';
import adminRoutes from './admin/admin.routes';
import adminSettingsRoutes from './admin/settings/settings.routes';
import adminReportsRoutes from './admin/reports/reports.routes';
import adminSecurityRoutes from './admin/security/security.routes';
import adminVendorsRoutes from './admin/vendors/vendors.routes';
import adminContentRoutes from './admin/content/content.routes';
import teamRoutes from './teams/team.routes';
import crewRoutes from './crews/crew.routes';
// Temporarily disabled due to TypeScript errors
// import tileRoutes from './tiles/tile.routes';
// import searchRoutes from './search/search.routes';
import { errorHandler } from './utils/errors';
import { optionalAuth } from './auth/auth.middleware';
import { createGraphQLMiddleware } from './graphql/server';

// Configure logger
const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  transports: [
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.simple()
      )
    })
  ]
});

// Create Express app
const app = express();
const httpServer = createServer(app);

// Trust proxy when running behind nginx
app.set('trust proxy', true);

// Apply middleware
app.use(helmet({
  contentSecurityPolicy: process.env.NODE_ENV === 'production' ? undefined : false,
  crossOriginEmbedderPolicy: false
}));
// Configure CORS
const corsOptions = {
  origin: function (origin: any, callback: any) {
    // Allow requests with no origin (like mobile apps or Postman)
    if (!origin) return callback(null, true);

    // In development, allow localhost ports
    if (process.env.NODE_ENV === 'development') {
      const allowedOrigins = [
        'http://localhost:3000',
        'http://localhost:3001',
        'http://127.0.0.1:3000',
        'http://127.0.0.1:3001'
      ];
      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
    }

    // In production, use the CORS_ORIGIN environment variable
    const allowedOrigin = process.env.CORS_ORIGIN || 'http://localhost:3000';
    if (origin === allowedOrigin) {
      return callback(null, true);
    }

    // Reject other origins
    callback(new Error('Not allowed by CORS'));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  exposedHeaders: ['X-Total-Count', 'X-Page-Count']
};

app.use(cors(corsOptions));
app.use(compression());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Rate limiting
const limiter = expressRateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000'), // 15 minutes
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100'),
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
  // Skip X-Forwarded-For validation since we're behind nginx
  validate: false
});

app.use('/api/', limiter);

// Health check endpoint
app.get('/health', (_req, res) => {
  res.status(200).json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// Readiness check endpoint
app.get('/ready', async (_req, res) => {
  try {
    // TODO: Add database connection check
    // TODO: Add Redis connection check
    res.status(200).json({
      status: 'ready',
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(503).json({
      status: 'not ready',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/admin/settings', adminSettingsRoutes);
app.use('/api/admin/reports', adminReportsRoutes);
app.use('/api/admin/security', adminSecurityRoutes);
app.use('/api/admin/vendors', adminVendorsRoutes);
app.use('/api/admin/content', adminContentRoutes);
app.use('/api/teams', teamRoutes);
app.use('/api/crews', crewRoutes);
// Temporarily disabled due to TypeScript errors
// app.use('/api/tiles', tileRoutes);
// app.use('/api/search', searchRoutes);

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    error: {
      message: 'Route not found',
      path: req.originalUrl
    }
  });
});

// Error handler (must be last)
app.use(errorHandler);

// Initialize server
async function startServer() {
  try {
    // Initialize GraphQL middleware
    const graphqlMiddleware = await createGraphQLMiddleware();
    app.use('/graphql', graphqlMiddleware);

    const PORT = process.env.PORT || 4000;

    httpServer.listen(PORT, () => {
      logger.info(`🚀 Server ready at http://localhost:${PORT}`);
      logger.info(`🚀 GraphQL endpoint at http://localhost:${PORT}/graphql`);
      logger.info(`🚀 Health endpoint at http://localhost:${PORT}/health`);
    });
  } catch (error) {
    logger.error('Failed to initialize GraphQL:', error);
    throw error;
  }
}

// Handle graceful shutdown
process.on('SIGTERM', () => {
  logger.info('SIGTERM signal received: closing HTTP server');
  httpServer.close(() => {
    logger.info('HTTP server closed');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  logger.info('SIGINT signal received: closing HTTP server');
  httpServer.close(() => {
    logger.info('HTTP server closed');
    process.exit(0);
  });
});

// Start the server
startServer().catch((error) => {
  logger.error('Failed to start server:', error);
  process.exit(1);
});