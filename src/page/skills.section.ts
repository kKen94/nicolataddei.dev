import { SKILL_AREAS } from '#constants';
import { html } from '#helpers';
import type { PageContext } from '#models';

/**
 * The skills. The weight of a word says how much it is used today.
 *
 * @param context The language, its texts and the files of the page.
 * @returns The section.
 */
export const skillsSection = ({ t }: PageContext): string => html`
  <section id="skills" aria-labelledby="skills-title">
    <h2 id="skills-title" data-play>${t('skills.title')}</h2>
    <div class="tile skills">
      <p>${t('skills.text')}</p>
      <dl>
        ${SKILL_AREAS.map(area => html`<div data-play><dt>${t(`skills.${area}`)}</dt><dd>${t(`skills.${area}-list`)}</dd></div>\n`)}
      </dl>
    </div>
  </section>`;
