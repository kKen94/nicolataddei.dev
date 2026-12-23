import { PROBLEMS } from '#constants';
import { contractDrawing, labDrawing, liveDrawing, templateDrawing } from '#drawings';
import { html } from '#helpers';
import type { PageContext, Problem, Translate } from '#models';

/** One choice of the main drawing: the problem, where it was met, and the answer. The first one is picked. */
const problemChoice =
  (t: Translate) =>
  ({ name, job }: Problem, n: number): string =>
    html`<label><input type="radio" name="problem" value="${name}"${n === 0 ? ' checked' : ''}><b>${t(`lab.${name}`)}</b><small>${job}</small><span>${t(`lab.${name}-answer`)}</span></label>\n`;

const lab = (t: Translate): string => html`
  <article class="tile w12 dark lab" data-play>
    <header>
      <h3 id="lab-title">${t('lab.title')}</h3>
      <p>${t('lab.text')}</p>
    </header>
    ${labDrawing(t)}
    <fieldset aria-labelledby="lab-title">
      ${PROBLEMS.map(problemChoice(t))}
    </fieldset>
  </article>`;

/** The tools of each arch between a change and production. */
const arches = (t: Translate): readonly (readonly [name: string, tools: readonly string[]])[] => [
  [t('bridge.design'), [t('bridge.architecture-tests'), 'madge', 'Knip']],
  [t('bridge.units'), ['Vitest', 'Jest', 'fast-check', 'Stryker']],
  [t('bridge.contracts'), ['OpenAPI', 'AsyncAPI', 'Spectral']],
  [t('bridge.services'), ['Cucumber', 'Supertest', 'nock', 'Testcontainers']],
  [t('bridge.browser'), ['Cypress', 'Playwright', 'Storybook', 'axe']],
  [t('bridge.release'), ['Semgrep', 'publint', t('bridge.size-budgets')]],
];

const bridge = (t: Translate): string => html`
  <article class="tile w12 bridge" data-play>
    <header>
      <h3>${t('bridge.title')}</h3>
      <p>${t('bridge.text')}</p>
    </header>
    <p class="way"><span>${t('bridge.from')}</span><span>${t('bridge.to')}</span></p>
    <ol>
      ${arches(t).map(([name, tools]) => html`<li><div><h4>${name}</h4><ul>${tools.map(tool => html`<li>${tool}</li>`)}</ul></div></li>\n`)}
    </ol>
  </article>`;

/**
 * The systems: the one to break, three solutions, and how everything is tested.
 *
 * @param context The language, its texts and the files of the page.
 * @returns The section.
 */
export const systemsSection = ({ t }: PageContext): string => html`
  <section id="systems" aria-labelledby="systems-title">
    <h2 id="systems-title" data-play>${t('systems.title')}</h2>
    <div class="grid">
      ${lab(t)}

      <article class="tile w4 card" data-play>${contractDrawing()}<h3>${t('contract.title')}</h3><p>${t('contract.text')}</p></article>
      <article class="tile w4 card" data-play>${liveDrawing()}<h3>${t('live.title')}</h3><p>${t('live.text')}</p></article>
      <article class="tile w4 card last" data-play>${templateDrawing()}<h3>${t('template.title')}</h3><p>${t('template.text')}</p></article>

      ${bridge(t)}
    </div>
  </section>`;
