import { BIG_END, SMALL_END_REST } from '#constants';
import { html, sparePartLines } from '#helpers';
import type { Translate } from '#models';

/**
 * A spare part drawn from its two centres. The browser moves the small one, with the pointer or the keys, and draws it
 * again (client/spare-part.service.ts); without the script it is a still drawing.
 *
 * @param t The texts: the name of the knob, which the script gives to screen readers.
 * @returns The SVG element.
 */
export const sparePartDrawing = (t: Translate): string => {
  const lines = sparePartLines(SMALL_END_REST);
  return html`
    <svg class="part" viewBox="0 0 520 262">
      <defs>
        <pattern id="dots" width="20" height="20" patternUnits="userSpaceOnUse">
          <circle class="dot" cx="10" cy="10" r="1.2"/>
        </pattern>
        <marker id="tip" viewBox="0 0 10 10" refX="9.5" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse">
          <path class="tip" d="M0 1 10 5 0 9z"/>
        </marker>
      </defs>
      <g aria-hidden="true">
        <rect width="520" height="262" fill="url(#dots)"/>
        <path class="outline" d="${lines.outline}"/>
        <path class="axes" d="${lines.axes}"/>
        <path class="limits" d="${lines.limits}"/>
        <path class="measure" d="${lines.measure}" marker-start="url(#tip)" marker-end="url(#tip)"/>
        <circle class="bore" cx="${BIG_END.x}" cy="${BIG_END.y}" r="${BIG_END.bore}"/>
        <path class="levers" d="${lines.levers}"/>
        <path class="ends" d="${lines.ends}"/>
        <text class="value" transform="${lines.value}">${lines.distance}</text>
      </g>
      <g class="knob" data-label="${t('components.knob')}" transform="${lines.knob}">
        <circle class="grab" r="35"/><circle class="halo" r="22"/><circle r="13"/>
      </g>
    </svg>`;
};
