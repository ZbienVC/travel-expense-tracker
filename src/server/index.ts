import express, { Express, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import logger from './logger';
import { PrismaClient } from '@prisma/client';

// Import routes
import analyticsRoutes from './routes/analytics';
import expensesRoutes from './routes/expenses';
import segmentsRoutes from './routes/segments';
import tripsRoutes from './routes/trips';
import { BODY_LIMIT, buildCorsOptions, parseAllowedOrigins, securityHeaders } from './security';

// Load environment variables
dotenv.config();

const app: Express = express();
const PORT = process.env.PORT || 3001;
const prisma = new PrismaClient();

// Global middleware
// Set CORS_ORIGINS to a comma separated list of allowed site origins.
app.use(securityHeaders);
app.use(cors(buildCorsOptions(parseAllowedOrigins(process.env.CORS_ORIGINS, process.env.NODE_ENV))));
// Receipts upload as multipart files (see routes/expenses.ts), so JSON stays small.
app.use(express.json({ limit: BODY_LIMIT }));
app.use(express.urlencoded({ limit: BODY_LIMIT, extended: true }));

// Logging middleware
app.use((req: Request, _res: Response, next: NextFunction) => {
  logger.info(`${req.method} ${req.path}`);
  next();
});

// Health check
app.get('/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API Routes
app.use('/api/analytics', analyticsRoutes);
app.use('/api/expenses', expensesRoutes);
app.use('/api/segments', segmentsRoutes);
app.use('/api/trips', tripsRoutes);

// Error handling middleware
app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
  logger.error(`Error: ${err.message}`);
  res.status(err.status || 500).json({
    error: err.message || 'Internal server error',
    status: err.status || 500,
  });
});

// 404 handler
app.use((_req: Request, res: Response) => {
  res.status(404).json({ error: 'Not found' });
});

// Start server
const server = app.listen(PORT, () => {
  logger.info(`✓ Server running on http://localhost:${PORT}`);
});

// Graceful shutdown
process.on('SIGINT', async () => {
  logger.info('Shutting down gracefully...');
  server.close(() => {
    logger.info('Server closed');
  });
  await prisma.$disconnect();
  process.exit(0);
});

export { app, prisma };
