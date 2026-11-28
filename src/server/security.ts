import type { Request, Response, NextFunction } from 'express';
import type { CorsOptions } from 'cors';

// Receipts are uploaded as multipart files (multer, 10 MB cap), not as JSON,
// so JSON and form bodies only carry small fields.
export const BODY_LIMIT = '1mb';

const DEV_ORIGINS = ['http://localhost:5173', 'http://localhost:3000', 'http://localhost:3001'];

/**
 * Reads the list of allowed browser origins from CORS_ORIGINS (comma separated).
 * If it is not set, only local dev origins are allowed outside production,
 * and no cross-site origins are allowed in production.
 */
export function parseAllowedOrigins(raw: string | undefined, nodeEnv?: string): string[] {
  const fromEnv = (raw || '')
    .split(',')
    .map((o) => o.trim().replace(/\/+$/, ''))
    .filter(Boolean);
  if (fromEnv.length > 0) return fromEnv;
  return nodeEnv === 'production' ? [] : DEV_ORIGINS;
}

export function buildCorsOptions(allowed: string[]): CorsOptions {
  return {
    origin(origin, callback) {
      // No Origin header means same-origin, curl, or the mobile app. Allow it.
      if (!origin || allowed.includes(origin)) return callback(null, true);
      return callback(null, false);
    },
  };
}

export function securityHeaders(_req: Request, res: Response, next: NextFunction): void {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('Cross-Origin-Resource-Policy', 'same-site');
  res.setHeader('Permissions-Policy', 'geolocation=(), microphone=(), camera=()');
  res.removeHeader('X-Powered-By');
  next();
}
