import { ROOMS } from '#constants';
import { houseDrawing } from '#drawings';
import { html } from '#helpers';
import type { PageContext } from '#models';

/**
 * The home, in eight lines. The page is public, so they say what each thing does and never how it is made or where it
 * is: about security, only that it is there.
 *
 * @param context The language, its texts and the files of the page.
 * @returns The section.
 */
export const homeSection = ({ t }: PageContext): string => html`
  <section id="home" aria-labelledby="home-title">
    <h2 id="home-title" data-play>${t('home.title')}</h2>
    <article class="tile dark home" data-play>
      <header>
        <h3>${t('home.heading')}</h3>
        <p>${t('home.text')}</p>
      </header>
      ${houseDrawing()}
      <ul>
        ${ROOMS.map(room => html`<li class="${room}"><b>${t(`home.${room}`)}</b><span>${t(`home.${room}-text`)}</span></li>\n`)}
      </ul>
    </article>
  </section>`;
