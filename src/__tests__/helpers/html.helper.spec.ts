import { describe, expect, it } from 'vitest';

import { html } from '#helpers';

describe('Given a piece of the page written with html', () => {
  it('Then the indentation of the code does not reach the page', () => {
    expect(html`<ul>
      <li>One</li>
    </ul>`).toBe('<ul>\n<li>One</li>\n</ul>');
  });

  it('Then a value keeps its own line breaks', () => {
    expect(html`<p>${'one\n    two'}</p>`).toBe('<p>one\n    two</p>');
  });

  it('Then a list becomes its pieces, one after the other', () => {
    expect(html`<i>${['a', 'b', 'c']}</i>`).toBe('<i>abc</i>');
  });

  it('Then a number loses the tail that a sum of decimals leaves', () => {
    expect(html`<g y="${0.1 + 0.2}"/>`).toBe('<g y="0.3"/>');
  });

  it('Then nothing is escaped: the texts are HTML already', () => {
    expect(html`<p>${'<b>5&nbsp;years</b>'}</p>`).toBe('<p><b>5&nbsp;years</b></p>');
  });
});
