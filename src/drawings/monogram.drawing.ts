/** The N and the T of the logo, as one shape. The icon of the site draws the same one (assets/icon.svg). */
const MONOGRAM =
  'M87.33 0h122.76v12.09h-25.94v103.25h-12.09V12.09H87.33zM87.6 20.3h24.77l51.4 64.64v19.42L99.69 23.78v91.56H87.6z' +
  'M121.38 20.3h15.43l26.96 33.89v19.42z';

/**
 * The monogram of the menu.
 *
 * @returns The SVG element.
 */
export const monogramDrawing = (): string =>
  `<svg viewBox="87.3 0 122.8 115.4" aria-hidden="true"><path d="${MONOGRAM}"/></svg>`;
