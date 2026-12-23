import { artwork, html } from '#helpers';

/** The lines of the spec, each with its height and its length. */
const SPEC_LINES = [
  [82, 60],
  [98, 44],
  [114, 52],
  [130, 36],
] as const;

/**
 * An api, the spec that comes out of it, and the SDK that comes out of the spec.
 *
 * @returns The SVG element.
 */
export const contractDrawing = (): string =>
  artwork(
    { name: 'contract', width: 360, height: 190 },
    html`
      <path class="wire" d="M100 95H260"/>
      <g class="sdk"><rect class="t" x="252" y="45" width="100" height="100" rx="12"/><text x="302" y="102">SDK</text></g>
      <g class="spec">
        <rect class="w" x="130" y="28" width="100" height="134" rx="12"/>
        <text class="small" x="180" y="60">OpenAPI</text>
        <g class="lines">${SPEC_LINES.map(([y, length]) => html`<path d="M150 ${y}h${length}"/>`)}</g>
      </g>
      <g class="api">
        <rect class="i" x="8" y="45" width="100" height="100" rx="12"/>
        <text class="light" x="58" y="102">API</text>
      </g>`,
  );
