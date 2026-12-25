/**
 * What the pre-commit hook checks, on the staged files only. It reports and changes nothing: the fix is the author's to
 * make and to stage.
 *
 * @type {import('lint-staged').Configuration}
 */
export default {
  '*': ['prettier --check --ignore-unknown', 'secretlint --maskSecrets'],
  '*.{js,json,ts,mts}': 'eslint --max-warnings 0 --no-warn-ignored',
  '*.css': 'stylelint --max-warnings 0',
};
