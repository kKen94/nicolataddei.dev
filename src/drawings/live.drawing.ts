import { artwork, html } from '#helpers';

/** The heights of the pages that listen. */
const PAGES = [26, 72, 118, 164] as const;

const page = (y: number, n: number): string => {
  const wire = `M58 95C170 95 190 ${y} 300 ${y}`;
  return html`
    <path class="wire" d="${wire}"/>
    <path class="pulse" pathLength="100" style="--n:${n}" d="${wire}"/>
    <rect class="client" style="--n:${n}" x="300" y="${y - 17}" width="50" height="34" rx="9"/>`;
};

/**
 * One event that reaches every open page at once.
 *
 * @returns The SVG element.
 */
export const liveDrawing = (): string =>
  artwork(
    { name: 'live', width: 360, height: 190 },
    html`${PAGES.map(page)}
      <circle class="hub i" cx="58" cy="95" r="38"/>
      <path class="bolt" d="M61 73 45 99h11l-3 19 17-27H59z"/>`,
  );
