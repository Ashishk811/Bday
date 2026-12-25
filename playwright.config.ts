import { defineConfig, devices } from '@playwright/test';

const port = 5099;
// Lets a machine use a browser it already has instead of downloading one.
const executablePath = process.env.PLAYWRIGHT_CHROMIUM_PATH || undefined;
const withWebGL = { executablePath, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] };

/** Runs against the real production build and server. Run `npm run build` first. */
export default defineConfig({
  testDir: 'e2e',
  timeout: 90_000,
  expect: { timeout: 20_000 },
  workers: 1,
  reporter: 'list',
  use: { baseURL: `http://localhost:${port}` },
  webServer: {
    command: 'npm start',
    url: `http://localhost:${port}/api/health`,
    env: { NODE_ENV: 'production', PORT: String(port), LOG_LEVEL: 'warn' },
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1366, height: 768 }, launchOptions: withWebGL } },
    { name: 'phone', use: { ...devices['Pixel 7'], launchOptions: withWebGL } },
  ],
});
