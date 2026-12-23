/**
 * Knip: files, exports and dependencies that nothing uses. It finds the entry points of each tool (Vitest, Playwright,
 * ESLint, commitlint, lint-staged, husky) in their configs. The styles have a spec of their own
 * (`src/__tests__/page/styles.spec.ts`).
 *
 * @type {import('knip').KnipConfig}
 */
export default {
  // No import names them: the build hands the first to esbuild by path, and html-validate finds the second by name.
  entry: ['src/client/main.ts', '.htmlvalidate.mjs'],
  project: ['src/**/*.ts', 'scripts/**/*.ts', 'e2e/**/*.ts', '*.{js,ts,mjs,mts}'],
  // The build takes the file of the font from its folder.
  ignoreDependencies: ['@fontsource-variable/mona-sans'],
};
