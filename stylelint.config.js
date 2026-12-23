/**
 * Stylelint, for the plain CSS of the page.
 *
 * @type {import('stylelint').Config}
 */
export default {
  extends: ['stylelint-config-standard'],
  rules: {
    // Half a pixel, written in rem, has five decimals.
    'number-max-precision': 5,
  },
};
