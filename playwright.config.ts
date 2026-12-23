import { defineConfig, devices } from '@playwright/test';

/**
 * The end-to-end tests run against the image that goes to production, started by compose with its limits. With BASE_URL
 * set they run against that address instead, and start nothing: the CI does so with the image it has just built, and
 * runs the `@smoke` ones again on the image it has published.
 */
const LOCAL_URL = 'http://127.0.0.1:4330';
const runningUrl = process.env['BASE_URL'];

/** The tests of the server's answers need no browser, so they run once. */
const SERVER = /server\.spec\.ts$/;

export default defineConfig({
  testDir: 'e2e',
  // A committed `test.only` would silently run one test.
  forbidOnly: true,
  fullyParallel: true,
  retries: 0,
  reporter: process.env['CI'] ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: runningUrl ?? LOCAL_URL,
    trace: 'retain-on-failure',
    // The site is on this machine: what does not answer in this time will not answer.
    actionTimeout: 5000,
  },
  projects: [
    { name: 'server', testMatch: SERVER },
    { name: 'chromium', testIgnore: SERVER, use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', testIgnore: SERVER, use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', testIgnore: SERVER, use: { ...devices['Desktop Safari'] } },
    { name: 'iphone', testIgnore: SERVER, use: { ...devices['iPhone 15'] } },
  ],
  ...(runningUrl
    ? {}
    : {
        webServer: {
          command: 'npm run build && docker compose --file compose.yaml --file compose.local.yaml up --build',
          url: LOCAL_URL,
          reuseExistingServer: false,
          // Compose stops the container only if it is asked to: killed, it would leave it running.
          gracefulShutdown: { signal: 'SIGTERM', timeout: 10_000 },
        },
      }),
});
