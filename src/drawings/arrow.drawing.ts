/** The arrow twice, one behind the other: under the pointer the first leaves and the second takes its place. */
const ARROW = '<path d="M5 19 19 5M8 5h11v11"/>';

/**
 * The arrow of a link that leaves the page.
 *
 * @returns The SVG element.
 */
export const arrowDrawing = (): string =>
  `<svg class="go" viewBox="0 0 24 24" aria-hidden="true">${ARROW}${ARROW}</svg>`;
