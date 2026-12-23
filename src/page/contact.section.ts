import { CV_LINKS, PROFILE_LINKS } from '#constants';
import { arrowDrawing } from '#drawings';
import { html } from '#helpers';
import type { PageContext, Translate } from '#models';

/** A clock with the time in Italy: hidden until the script sets its hands (client/clock.helper.ts). */
const clock = (t: Translate): string =>
  html`<p class="clock" hidden><svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="21.5"/><path class="hour" d="M24 24V13.5"/><path class="minute" d="M24 24V8.5"/></svg><span>${t('contact.clock')}</span></p>`;

const door = (address: string, name: string, tone = ''): string =>
  html`<li class="w3"><a class="tile${tone}" href="${address}"><b>${name}</b>${arrowDrawing()}</a></li>\n`;

/**
 * How to get in touch: the profiles and the CV. The page never shows an email address or a phone number.
 *
 * @param context The language, its texts and the files of the page.
 * @returns The section.
 */
export const contactSection = ({ language, t }: PageContext): string => html`
  <section id="contact" aria-labelledby="contact-title">
    <div class="tile strong contact" data-play>
      <h2 id="contact-title">${t('contact.title')}</h2>
      <div>
        ${clock(t)}
        <p>${t('contact.text')}</p>
      </div>
    </div>
    <ul class="grid">
      ${door(PROFILE_LINKS.linkedIn, 'LinkedIn', ' dark')}
      ${door(PROFILE_LINKS.gitHub, 'GitHub')}
      ${door(PROFILE_LINKS.npm, 'npm')}
      ${door(CV_LINKS[language], t('cv.label'))}
    </ul>
  </section>`;
