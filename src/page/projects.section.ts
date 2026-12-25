import { DECISION_LINKS, DEMO_LINKS, REPOSITORY_LINKS } from '#constants';
import { arrowDrawing, budgetDrawing, glideDrawing, weekDrawing } from '#drawings';
import { html } from '#helpers';
import type { PageContext, Translate } from '#models';

/** A line that is all a link: a name, what it is, and the arrow. */
const row = (address: string, name: string, text: string): string =>
  html`<li><a href="${address}"><b>${name}</b><span>${text}</span>${arrowDrawing()}</a></li>\n`;

/** The way to the code of a project. The links look the same: who hears them out of their place hears the name too. */
const code = (t: Translate, address: string, name: string): string =>
  html`<a href="${address}" aria-label="${t('projects.code')}: ${name}">${t('projects.code')}</a>`;

const libraries = (t: Translate): string => html`
  <article class="tile w5 rows">
    <h3>${t('libraries.title')}</h3>
    <p>${t('libraries.text')}</p>
    <ul>
      ${row(REPOSITORY_LINKS.routingControllers, 'routing-controllers', t('libraries.routing'))}
      ${row(REPOSITORY_LINKS.classValidator, 'class-validator', t('libraries.validator'))}
      ${row(REPOSITORY_LINKS.classTransformer, 'class-transformer', t('libraries.transformer'))}
    </ul>
  </article>`;

const decisions = (t: Translate): string => html`
  <article class="tile w7 dark rows">
    <h3>${t('decisions.title')}</h3>
    <p>${t('decisions.text')}</p>
    <ul>
      ${row(DECISION_LINKS.database, t('decisions.database'), t('decisions.database-answer'))}
      ${row(DECISION_LINKS.ai, t('decisions.ai'), t('decisions.ai-answer'))}
      ${row(DECISION_LINKS.backup, t('decisions.backup'), t('decisions.backup-answer'))}
      ${row(DECISION_LINKS.server, t('decisions.server'), t('decisions.server-answer'))}
    </ul>
  </article>`;

/** ngx-progress has no drawing: the styles make a small page that loads, with its bar and its spinner. */
const progress = (t: Translate): string => html`
  <article class="tile w3 card" data-play>
    <div class="art running"><span class="load"></span><span class="wheel"></span><span class="text"></span><span class="text"></span><span class="text"></span></div>
    <h3>ngx-progress</h3><p>${t('progress.text')}</p>
    <p class="links"><a href="${DEMO_LINKS.progress}">${t('progress.demo')}</a> ${code(t, REPOSITORY_LINKS.ngxProgress, 'ngx-progress')}</p>
  </article>`;

const glissando = (t: Translate): string => html`
  <article class="tile w3 card" data-play>${glideDrawing(t)}
    <h3>Glissando</h3><p>${t('glissando.text')}</p>
    <p class="links"><a href="${DEMO_LINKS.glissando}">${t('glissando.open')}</a> ${code(t, REPOSITORY_LINKS.glissando, 'Glissando')}</p>
  </article>`;

const menu = (t: Translate): string => html`
  <article class="tile w3 card" data-play>${weekDrawing(t)}
    <h3>menu</h3><p>${t('recipes.text')}</p>
    <p class="links">${code(t, REPOSITORY_LINKS.menu, 'menu')} <a href="${REPOSITORY_LINKS.menu}/blob/main/docs/architecture.md">${t('recipes.architecture')}</a></p>
  </article>`;

const bonplano = (t: Translate): string => html`
  <article class="tile w3 card" data-play>${budgetDrawing(t)}
    <h3>Bonplano</h3><p>${t('bonplano.text')}</p>
    <p class="links">${code(t, REPOSITORY_LINKS.bonplano, 'Bonplano')} <a href="${REPOSITORY_LINKS.bonplano}/blob/main/docs/adr/0007-scoring-without-stars.md">${t('bonplano.choice')}</a></p>
  </article>`;

/**
 * The projects in the open: the libraries, the decisions in writing, and four projects with a drawing each.
 *
 * @param context The language, its texts and the files of the page.
 * @returns The section.
 */
export const projectsSection = ({ t }: PageContext): string => html`
  <section id="projects" aria-labelledby="projects-title">
    <h2 id="projects-title" data-play>${t('projects.title')}</h2>
    <div class="grid">
      ${libraries(t)}
      ${decisions(t)}
      ${progress(t)}
      ${glissando(t)}
      ${menu(t)}
      ${bonplano(t)}
    </div>
  </section>`;
