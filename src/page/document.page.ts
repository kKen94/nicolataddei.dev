import { ICON_SIZE, LANGUAGES, OWNER, PREVIEW_SIZE, SECURITY_POLICY, SITE_URL } from '#constants';
import { html, pageAddress } from '#helpers';
import type { PageContext } from '#models';

import { contactSection } from './contact.section.ts';
import { experienceSection } from './experience.section.ts';
import { firstSection } from './first.section.ts';
import { headerSection } from './header.section.ts';
import { homeSection } from './home.section.ts';
import { renderProfile } from './profile.page.ts';
import { projectsSection } from './projects.section.ts';
import { skillsSection } from './skills.section.ts';
import { systemsSection } from './systems.section.ts';

/** The same page in the other languages, for search engines; `x-default` is for everybody else. */
const alternates = (): string[] => [
  ...LANGUAGES.map(language => html`<link rel="alternate" hreflang="${language}" href="${pageAddress(language)}">\n`),
  html`<link rel="alternate" hreflang="x-default" href="${pageAddress(LANGUAGES[0])}">`,
];

const head = (context: PageContext): string => {
  const { language, t, assets } = context;
  const address = pageAddress(language);
  return html`
    <head>
    <meta charset="utf-8">
    <meta http-equiv="Content-Security-Policy" content="${SECURITY_POLICY.join('; ')}">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${t('meta.title')}</title>
    <meta name="description" content="${t('meta.description')}">
    <meta name="robots" content="max-image-preview:large">
    <link rel="canonical" href="${address}">
    ${alternates()}
    <meta property="og:type" content="website">
    <meta property="og:url" content="${address}">
    <meta property="og:title" content="${t('meta.title')}">
    <meta property="og:description" content="${t('meta.description')}">
    <meta property="og:image" content="${SITE_URL}${assets.preview}">
    <meta property="og:image:width" content="${PREVIEW_SIZE.width}">
    <meta property="og:image:height" content="${PREVIEW_SIZE.height}">
    <meta property="og:image:alt" content="${t('first.portrait')}">
    <meta name="twitter:card" content="summary_large_image">
    <link rel="icon" type="image/png" sizes="${ICON_SIZE.width}x${ICON_SIZE.height}" href="${assets.iconPicture}">
    <link rel="icon" type="image/svg+xml" href="${assets.icon}">
    <link rel="apple-touch-icon" href="${assets.iconPicture}">
    <link rel="preload" as="font" type="font/woff2" href="${assets.font}" crossorigin>
    <link rel="stylesheet" href="${assets.styles}">
    <script type="module" src="${assets.script}"></script>
    <script type="application/ld+json">${renderProfile(context)}</script>
    </head>`;
};

/**
 * Writes the whole page in one language. Everything in it can be read without the script.
 *
 * @param context The language, its texts and the files of the page.
 * @returns The HTML document.
 */
export const renderPage = (context: PageContext): string => html`<!doctype html>
<html lang="${context.language}">
  ${head(context)}
  <body>
  ${headerSection(context)}

  <main id="main">
    ${firstSection(context)}
    ${systemsSection(context)}
    ${experienceSection(context)}
    ${projectsSection(context)}
    ${homeSection(context)}
    ${skillsSection(context)}
    ${contactSection(context)}
  </main>
  <footer>© 2026 ${OWNER}</footer>
  </body>
</html>
`;
