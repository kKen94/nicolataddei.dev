import type { Language } from '#models';

/**
 * Where the site lives: search engines and link previews want whole addresses. The settings of GitHub Pages have the same
 * name, as the custom domain (ADR 0007).
 */
export const SITE_URL = 'https://nicolataddei.dev';

/** The list of the pages, for search engines. */
export const SITEMAP_PATH = '/sitemap.xml';

/** The CV to download, in each language. */
export const CV_LINKS: Readonly<Record<Language, string>> = {
  en: 'https://drive.google.com/file/d/1sx0_IW_2ryzJjRk65jp5puDzmieImyZz/view',
  it: 'https://drive.google.com/file/d/1GwuoyMruC6KjRtppWMCqSyIZjLYgXsvB/view',
};

/** Where to find the person: the only contacts on the page, which never shows an email address or a phone number. */
export const PROFILE_LINKS = {
  linkedIn: 'https://www.linkedin.com/in/nicola-taddei/',
  gitHub: 'https://github.com/kKen94',
  npm: 'https://www.npmjs.com/~kken94',
} as const;

/** The source of the projects. */
export const REPOSITORY_LINKS = {
  routingControllers: `${PROFILE_LINKS.gitHub}/routing-controllers`,
  classValidator: `${PROFILE_LINKS.gitHub}/class-validator`,
  classTransformer: `${PROFILE_LINKS.gitHub}/class-transformer`,
  ngxProgress: `${PROFILE_LINKS.gitHub}/ngx-progress`,
  glissando: `${PROFILE_LINKS.gitHub}/glissando`,
  menu: `${PROFILE_LINKS.gitHub}/menu`,
  bonplano: `${PROFILE_LINKS.gitHub}/bonplano`,
} as const;

/** The decision records the page leads to. */
export const DECISION_LINKS = {
  database: `${REPOSITORY_LINKS.menu}/blob/main/docs/adr/0004-postgres-with-pgvector.md`,
  ai: `${REPOSITORY_LINKS.menu}/blob/main/docs/adr/0006-mcp-server-inside-api.md`,
  backup: `${REPOSITORY_LINKS.menu}/blob/main/docs/adr/0011-backup-and-restore.md`,
  server: `${REPOSITORY_LINKS.glissando}/blob/main/docs/adr/0003-static-site-on-pages.md`,
} as const;

/** The projects, where they run. */
export const DEMO_LINKS = {
  progress: 'https://kken94.github.io/ngx-progress/',
  glissando: 'https://kken94.github.io/glissando/',
} as const;
