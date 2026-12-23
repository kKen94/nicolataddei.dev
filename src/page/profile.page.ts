import { CURRENT_JOB, LANGUAGES, OWNER, PROFILE_LINKS, SITE_URL, SKILL_AREAS } from '#constants';
import { pageAddress, plainText } from '#helpers';
import type { PageContext, Translate } from '#models';

/** The skills of today: the words the page has in bold. */
const currentSkills = (t: Translate): string[] =>
  SKILL_AREAS.flatMap(area => {
    const [, bold = ''] = /<strong>(.+?)<\/strong>/.exec(t(`skills.${area}-list`)) ?? [];
    return plainText(bold).split(/, ?/).filter(Boolean);
  });

const person = ({ t, assets }: PageContext): object => ({
  '@type': 'Person',
  // The same in every language, so the pages speak of one person.
  '@id': `${SITE_URL}/#person`,
  name: OWNER,
  url: pageAddress(LANGUAGES[0]),
  image: `${SITE_URL}${assets.portrait}`,
  description: plainText(t('meta.description')),
  jobTitle: plainText(t('enel.role')),
  worksFor: { '@type': 'Organization', name: CURRENT_JOB.company },
  address: { '@type': 'PostalAddress', addressCountry: 'IT' },
  knowsLanguage: ['it', 'en'],
  knowsAbout: currentSkills(t),
  sameAs: Object.values(PROFILE_LINKS),
});

/**
 * Writes the profile that search engines read, in the words of schema.org (JSON-LD). It says only what the page shows,
 * as they ask.
 *
 * @param context The language, its texts and the files of the page.
 * @returns The JSON, safe inside a `script` element.
 */
export const renderProfile = (context: PageContext): string => {
  const { language, t } = context;
  const profile = {
    '@type': 'ProfilePage',
    url: pageAddress(language),
    name: plainText(t('meta.title')),
    inLanguage: language,
    mainEntity: person(context),
  };
  // Google takes the name of the site from its home page only.
  const site = { '@type': 'WebSite', name: OWNER, url: pageAddress(LANGUAGES[0]) };
  const graph = language === LANGUAGES[0] ? [profile, site] : [profile];
  // A `</script>` inside a text would close the element.
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replaceAll('<', String.raw`\u003c`);
};
