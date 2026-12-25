import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { z } from 'zod';

const serverRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

const blankToUndefined = (value) => (value === '' ? undefined : value);
const httpUrl = z.url({ protocol: /^https?$/ }).transform((value) => value.replace(/\/+$/, ''));

const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.preprocess(blankToUndefined, z.coerce.number().int().min(1).max(65535).default(5000)),
  LOG_LEVEL: z.preprocess(
    blankToUndefined,
    z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent']).default('info'),
  ),
  // Comma-separated. Leave empty when Express serves the site itself.
  CLIENT_ORIGIN: z.preprocess(
    (value) => (value ? String(value).split(',').map((s) => s.trim()).filter(Boolean) : []),
    z.array(httpUrl),
  ),
  APP_BASE_URL: z.preprocess(blankToUndefined, httpUrl.optional()),
  // Render sets this by itself.
  RENDER_EXTERNAL_URL: z.preprocess(blankToUndefined, httpUrl.optional()),
});

/** Validates raw variables. Error messages name the variable but never print its value. */
export function parseEnv(raw) {
  const result = schema.safeParse(raw);
  if (!result.success) {
    const details = result.error.issues.map((i) => `  - ${i.path.join('.')}: ${i.message}`).join('\n');
    throw new Error(`Invalid environment variables:\n${details}`);
  }
  const { NODE_ENV, PORT, LOG_LEVEL, CLIENT_ORIGIN, APP_BASE_URL, RENDER_EXTERNAL_URL } = result.data;
  return Object.freeze({
    nodeEnv: NODE_ENV,
    isProduction: NODE_ENV === 'production',
    port: PORT,
    logLevel: LOG_LEVEL,
    clientOrigins: CLIENT_ORIGIN,
    appBaseUrl: APP_BASE_URL ?? RENDER_EXTERNAL_URL ?? '',
  });
}

export function loadEnv() {
  // Real environment variables always win over the file, so hosting dashboards stay in charge.
  dotenv.config({ path: path.join(serverRoot, '.env'), quiet: true });
  return parseEnv(process.env);
}
