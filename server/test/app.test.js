import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import pino from 'pino';
import request from 'supertest';
import { beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { parseEnv } from '../src/config/env.js';

const logger = pino({ level: 'silent' });
let clientDist;

beforeAll(() => {
  clientDist = mkdtempSync(path.join(tmpdir(), 'dist-'));
  writeFileSync(path.join(clientDist, 'index.html'), '<meta content="__APP_BASE_URL__/og.png"><div id="root">');
  mkdirSync(path.join(clientDist, 'audio'));
  writeFileSync(path.join(clientDist, 'audio', 'my song.mp3'), 'x');
});

const appWith = (raw = {}) => createApp({ env: parseEnv({ NODE_ENV: 'production', ...raw }), logger, clientDist });

describe('API', () => {
  it('reports health', async () => {
    const res = await request(appWith()).get('/api/health').expect(200);
    expect(res.body).toMatchObject({ success: true, data: { status: 'ok', environment: 'production' } });
  });

  it('returns only public configuration and finds the music file', async () => {
    const res = await request(appWith()).get('/api/config').expect(200);
    expect(res.body.data).toEqual({
      title: 'A Little Universe for Rajalaxmi',
      recipientName: 'Rajalaxmi Priyadarshini Bisoi',
      musicUrl: '/audio/my%20song.mp3',
    });
  });

  it('answers unknown endpoints with JSON, not the web page', async () => {
    const res = await request(appWith()).get('/api/nope').set('Accept', 'text/html').expect(404);
    expect(res.body).toMatchObject({ success: false, error: { code: 'NOT_FOUND' } });
  });

  it('allows only the configured origin', async () => {
    const app = appWith({ CLIENT_ORIGIN: 'https://site.example' });
    const good = await request(app).get('/api/health').set('Origin', 'https://site.example');
    const bad = await request(app).get('/api/health').set('Origin', 'https://evil.example');
    expect(good.headers['access-control-allow-origin']).toBe('https://site.example');
    expect(bad.headers['access-control-allow-origin']).toBeUndefined();
  });

  it('limits excessive requests', async () => {
    const app = appWith();
    for (let i = 0; i < 120; i += 1) await request(app).get('/api/health').expect(200);
    const res = await request(app).get('/api/health').expect(429);
    expect(res.body.error.code).toBe('RATE_LIMITED');
  });
});

describe('Website', () => {
  it('fills in the public address and falls back to the page for unknown paths', async () => {
    const app = appWith({ APP_BASE_URL: 'https://gift.example/' });
    for (const url of ['/', '/some/page']) {
      const res = await request(app).get(url).set('Accept', 'text/html').expect(200);
      expect(res.text).toContain('content="https://gift.example/og.png"');
      expect(res.headers['content-security-policy']).toContain("default-src 'self'");
    }
  });

  it('does not disguise a missing image as a page', async () => {
    await request(appWith()).get('/images/gallery/photo-99.jpg').expect(404);
  });
});

describe('Environment', () => {
  it('uses safe defaults', () => {
    expect(parseEnv({})).toMatchObject({ port: 5000, nodeEnv: 'development', clientOrigins: [], appBaseUrl: '' });
  });

  it('reads the hosting port and Render address', () => {
    expect(parseEnv({ PORT: '10000', RENDER_EXTERNAL_URL: 'https://x.onrender.com' })).toMatchObject({
      port: 10000,
      appBaseUrl: 'https://x.onrender.com',
    });
  });

  it('names the bad variable without printing its value', () => {
    expect(() => parseEnv({ CLIENT_ORIGIN: 'sekret' })).toThrow(/CLIENT_ORIGIN/);
    expect(() => parseEnv({ CLIENT_ORIGIN: 'sekret' })).not.toThrow(/sekret/);
  });
});
