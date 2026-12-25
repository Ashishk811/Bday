import cors from 'cors';
import { rateLimit } from 'express-rate-limit';
import helmet from 'helmet';

export function securityHeaders(env) {
  const https = env.appBaseUrl.startsWith('https://');
  return helmet({
    // HSTS and upgrade-insecure-requests would break opening the site over plain http on a home network.
    strictTransportSecurity: https,
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", 'data:', 'blob:'],
        mediaSrc: ["'self'", 'blob:'],
        connectSrc: ["'self'"],
        fontSrc: ["'self'", 'data:'],
        workerSrc: ["'self'", 'blob:'],
        objectSrc: ["'none'"],
        frameAncestors: ["'none'"],
        upgradeInsecureRequests: https ? [] : null,
      },
    },
  });
}

/** Cross-origin calls are refused unless CLIENT_ORIGIN lists the caller. */
export const apiCors = (env) => cors({ origin: env.clientOrigins.length ? env.clientOrigins : false, methods: ['GET'] });

/** There are no write endpoints; this only keeps the read endpoints from being hammered. */
export const apiRateLimit = () =>
  rateLimit({
    windowMs: 60_000,
    limit: 120,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    handler: (_req, res) =>
      res.status(429).json({
        success: false,
        error: { code: 'RATE_LIMITED', message: 'Too many requests. Try again in a minute.' },
      }),
  });
