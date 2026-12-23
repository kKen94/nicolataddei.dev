import { CV_LINKS, LANGUAGES, LANGUAGE_PATHS, MENU_SECTIONS } from '#constants';
import { flagDrawing, monogramDrawing } from '#drawings';
import { html } from '#helpers';
import type { PageContext } from '#models';

/**
 * The name, the menu, and the flags of the other languages.
 *
 * @param context The language, its texts and the files of the page.
 * @returns The top of the page.
 */
export const headerSection = ({ language, t }: PageContext): string => {
  const flags = LANGUAGES.filter(other => other !== language).map(
    other =>
      html`<a class="flag" href="${LANGUAGE_PATHS[other]}" hreflang="${other}" lang="${other}" aria-label="${t('other.name')}" title="${t('other.name')}">${flagDrawing(other)}</a>`,
  );
  return html`
    <a class="skip" href="#main">${t('menu.skip')}</a>

    <header class="beam">
      <h1><b>Nicola</b> <span>Taddei</span></h1>
      <nav aria-label="${t('menu.label')}">
        <a class="mark" href="#top" aria-label="${t('menu.top')}">${monogramDrawing()}</a>
        ${MENU_SECTIONS.map(section => html`<a href="#${section}">${t(`menu.${section}`)}</a>\n`)}
        <a class="cv" href="${CV_LINKS[language]}">${t('cv.label')}</a>
        ${flags}
      </nav>
    </header>`;
};
