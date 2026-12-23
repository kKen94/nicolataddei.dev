import { defineConfig, devices } from '@playwright/test';

import { HOST, TEST_PORT } from './scripts/constants/build.constants.ts';

/**
 * The end-to-end tests run on the build, served on this machine. With BASE_URL set they run against that address
 * instead, and start nothing: the CI runs the `@smoke` ones that way on the published site, after every deploy.
 */
const LOCAL_URL = `http://${HOST}:${TEST_PORT}`;
const publishedUrl = process.env['BASE_URL'];

/** The tests of the server's answers need no browser, so they run once. */
const SERVER = /server\.spec\.ts$/;

const SERVE = 'node scripts/serve.ts';

export default defineConfig({
  testDir: 'e2e',
  // A committed `test.only` would silently run one test.
  forbidOnly: true,
  fullyParallel: true,
  retries: 0,
  reporter: process.env['CI'] ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: publishedUrl ?? LOCAL_URL,
    trace: 'retain-on-failure',
    // The pages are small and the server is near: what does not answer in this time will not answer.
    actionTimeout: 5000,
  },
  projects: [
    { name: 'server', testMatch: SERVER },
    { name: 'chromium', testIgnore: SERVER, use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', testIgnore: SERVER, use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', testIgnore: SERVER, use: { ...devices['Desktop Safari'] } },
    { name: 'iphone', testIgnore: SERVER, use: { ...devices['iPhone 15'] } },
  ],
  ...(publishedUrl
    ? {}
    : {
        webServer: {
          // The CI has the files that its checks have seen. Elsewhere the last build may be older than the sources.
          command: process.env['CI'] ? SERVE : `npm run build && ${SERVE}`,
          url: LOCAL_URL,
          reuseExistingServer: false,
        },
      }),
});
