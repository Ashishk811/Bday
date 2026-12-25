import pino from 'pino';
import { createApp } from './app.js';
import { loadEnv } from './config/env.js';

let env;
try {
  env = loadEnv();
} catch (error) {
  console.error(error.message);
  process.exit(1);
}

const logger = pino({ level: env.logLevel });
const server = createApp({ env, logger }).listen(env.port, '0.0.0.0', (error) => {
  if (error) {
    logger.fatal({ code: error.code }, `Could not listen on port ${env.port}`);
    process.exit(1);
  }
  logger.info(`Listening on port ${env.port} (${env.nodeEnv})`);
});

for (const signal of ['SIGTERM', 'SIGINT']) {
  process.on(signal, () => {
    logger.info(`${signal} received, closing`);
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(1), 10_000).unref();
  });
}
