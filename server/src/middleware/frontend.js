import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import express, { Router } from 'express';

const escapeAttribute = (value) => value.replace(/[&"<>]/g, (c) => `&#${c.charCodeAt(0)};`);

/** Serves the built React app, plus index.html for any page address that is not a file. */
export function frontend(env, clientDist) {
  const router = Router();
  const indexFile = path.join(clientDist, 'index.html');
  if (!existsSync(indexFile)) return router;

  // Social networks need absolute image links, and only the server knows the public address.
  const html = readFileSync(indexFile, 'utf8').replaceAll('__APP_BASE_URL__', escapeAttribute(env.appBaseUrl));
  const sendIndex = (_req, res) => res.set('Cache-Control', 'no-cache').type('html').send(html);

  router.get(['/', '/index.html'], sendIndex);
  router.use('/assets', express.static(path.join(clientDist, 'assets'), { immutable: true, maxAge: '1y', fallthrough: true }));
  router.use(express.static(clientDist, { index: false, maxAge: '1d' }));

  router.use((req, res, next) => {
    const isPage = ['GET', 'HEAD'].includes(req.method) && !path.extname(req.path) && req.accepts('html');
    if (isPage) return sendIndex(req, res);
    return next();
  });
  return router;
}
