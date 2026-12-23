import { defineConfig } from 'html-validate';

/** The check of the pages as they are published: `npm run lint:pages`, on the build. */
export default defineConfig({
  root: true,
  extends: ['html-validate:recommended'],
  rules: {
    // Prettier writes it this way, and so does the HTML standard.
    'doctype-style': ['error', { style: 'lowercase' }],
    // The list of the problems is named by the title above the drawing: a legend would say it twice.
    'wcag/h71': 'off',
  },
});
