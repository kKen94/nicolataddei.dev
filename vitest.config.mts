import { defineConfig } from 'vitest/config';

// Every spec runs in America/Los_Angeles, whatever the machine's zone: set here, in the main process, before Vitest
// starts its workers. A time that the page must show in Italy, or a month counted in the wrong zone, fails here.
process.env['TZ'] = 'America/Los_Angeles';

/** The specs that need a document. The others run in Node: esbuild refuses to start next to jsdom. */
const WITH_DOCUMENT = ['client', 'drawings', 'page'].map(folder => `src/__tests__/${folder}/**/*.spec.ts`);

export default defineConfig({
  test: {
    globals: false,
    // A committed `.only` would silently shrink the suite to one test: it fails the run instead.
    allowOnly: false,
    clearMocks: true,
    restoreMocks: true,
    unstubGlobals: true,
    projects: [
      { extends: true, test: { name: 'document', environment: 'jsdom', include: WITH_DOCUMENT } },
      {
        extends: true,
        test: { name: 'node', environment: 'node', include: ['src/**/*.spec.ts'], exclude: WITH_DOCUMENT },
      },
    ],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
      reportsDirectory: 'coverage',
      include: ['src/**/*.ts', 'scripts/helpers/*.ts'],
      // Barrels only re-export: they hold no logic to cover.
      exclude: ['src/**/index.ts', 'src/__tests__/**'],
      // A ratchet, not a target: the measure of the first commit. Raise the floors as coverage grows, never lower them.
      thresholds: { statements: 100, branches: 100, functions: 100, lines: 100 },
    },
  },
});
