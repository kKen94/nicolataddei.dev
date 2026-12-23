import { CURRENT_JOB, EARLIER_JOBS, FACTS } from '#constants';
import { archDrawing, arrowDrawing } from '#drawings';
import { html } from '#helpers';
import type { PageContext, Translate } from '#models';

/** The portrait stands in front of the monogram, which is drawn by the styles and by these two braces. */
const photo = ({ t, assets }: PageContext): string => html`
  <div class="tile photo">
    <i class="lintel"></i><i class="post"></i>
    <svg class="brace" viewBox="0 0 64.24 95.04" preserveAspectRatio="none" aria-hidden="true">
      <path class="long" d="M0 0H12.68L64.08 64.64 64.24 84.26 0 3.48z"/>
      <path class="short" d="M21.69 0H37.12L64.08 33.89V53.31z"/>
    </svg>
    <i class="pillar"></i>
    <img src="${assets.portrait}" width="950" height="1313" alt="${t('first.portrait')}">
  </div>`;

const tower = (t: Translate): string => html`
  <ol class="tower" aria-label="${t('tower.label')}">
    <li style="--months:${CURRENT_JOB.months}" data-from="${CURRENT_JOB.from}"><a class="tile" href="#enel"><b>${CURRENT_JOB.company}</b><span>${t('enel.role')}</span><em class="length">${t('tower.length')}</em></a></li>
    ${EARLIER_JOBS.map(({ company, months, years }) => html`<li style="--months:${months}"><a class="tile" href="#earlier"><b>${company}</b><em>${years}</em></a></li>\n`)}
  </ol>`;

/**
 * The first screen: who, since when, how to get in touch, the portrait and the jobs.
 *
 * @param context The language, its texts and the files of the page.
 * @returns The section.
 */
export const firstSection = (context: PageContext): string => {
  const { t } = context;
  return html`
    <section class="first" aria-label="${t('first.label')}">
      <div class="tile title" data-play>
        ${archDrawing()}
        <p class="role">${t('first.role')}</p>
        <p>${t('first.text')}</p>
      </div>
      <dl class="tile facts">
        ${FACTS.map(fact => html`<div><dt>${t(`first.${fact}`)}</dt><dd>${t(`first.${fact}-text`)}</dd></div>\n`)}
      </dl>
      <a class="tile strong talk" href="#contact"><span>${t('first.talk')}</span>${arrowDrawing()}<b>${t('first.talk-action')}</b></a>
      ${photo(context)}
      ${tower(t)}
    </section>`;
};
