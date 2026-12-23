import { CURRENT_JOB, JOB_RESULTS } from '#constants';
import { sparePartDrawing } from '#drawings';
import { html } from '#helpers';
import type { PageContext, Translate } from '#models';

const currentJob = (t: Translate): string => html`
  <div class="tile w8 strong job" id="enel">
    <p class="when">${t('enel.when')}</p>
    <h3>${CURRENT_JOB.company}</h3>
    <p class="post-name">${t('enel.role')}</p>
    <p class="summary">${t('enel.text')}</p>
    <dl>
      ${JOB_RESULTS.map(result => html`<div><dt>${t(`enel.${result}`)}</dt><dd>${t(`enel.${result}-text`)}</dd></div>\n`)}
    </dl>
  </div>`;

/**
 * The jobs, the last one first, and the studies.
 *
 * @param context The language, its texts and the files of the page.
 * @returns The section.
 */
export const experienceSection = ({ t }: PageContext): string => html`
  <section id="experience" aria-labelledby="experience-title">
    <h2 id="experience-title" data-play>${t('experience.title')}</h2>
    <div class="grid">
      ${currentJob(t)}
      <div class="tile w4 job year-2020" id="earlier"><p class="when">${t('imola.when')}</p><h3>Imola Informatica</h3><p class="post-name">${t('imola.role')}</p><p>${t('imola.text')}</p></div>
      <div class="tile w6 job year-2019" data-play>
        <p class="when">${t('components.when')}</p>
        ${sparePartDrawing(t)}
        <h3>Components Engine</h3><p class="post-name">Web developer</p>
        <p>${t('components.text')}</p>
      </div>
      <div class="tile w6 job"><p class="when">${t('bsd.when')}</p><h3>BSD Software</h3><p class="post-name">Web developer</p><p>${t('bsd.text')}</p></div>
      <div class="tile w6 job"><p class="when">${t('education.when')}</p><h3>${t('education.title')}</h3><p>${t('education.text')}</p></div>
    </div>
  </section>`;
