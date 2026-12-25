import compression from 'compression';
import express from 'express';
import { pinoHttp } from 'pino-http';
import { paths } from './config/paths.js';
import { HttpError, apiNotFound, errorHandler } from './middleware/errors.js';
import { frontend } from './middleware/frontend.js';
import { apiCors, apiRateLimit, securityHeaders } from './middleware/security.js';
import { configRoutes } from './routes/config.routes.js';
import { healthRoutes } from './routes/health.routes.js';

export function createApp({ env, logger, clientDist = paths.clientDist, clientPublic = paths.clientPublic }) {
  const app = express();
  app.disable('x-powered-by');
  // One proxy (the hosting provider's) sits in front in production.
  if (env.isProduction) app.set('trust proxy', 1);

  app.use(
    pinoHttp({
      logger,
      autoLogging: { ignore: (req) => req.url === '/api/health' },
      // Visitors' addresses, cookies and headers stay out of the logs.
      serializers: {
        req: (req) => ({ id: req.id, method: req.method, url: req.url?.split('?')[0] }),
        res: (res) => ({ statusCode: res.statusCode }),
      },
    }),
  );
  app.use(securityHeaders(env));
  app.use(compression());

  const api = express.Router();
  api.use(apiCors(env), apiRateLimit());
  api.use('/health', healthRoutes(env));
  api.use('/config', configRoutes({ assetDirectories: env.isProduction ? [clientDist] : [clientPublic, clientDist] }));
  api.use(apiNotFound);
  app.use('/api', api);

  app.use(frontend(env, clientDist));
  app.use((_req, _res, next) => next(new HttpError(404, 'NOT_FOUND', 'Nothing here.')));
  app.use(errorHandler);
  return app;
}
