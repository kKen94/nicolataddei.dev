/** Whose page it is: the name search engines get, and the one at the end of the page. */
export const OWNER = 'Nicola Taddei';

/** The size of the picture a link shows where it is shared, which is the one LinkedIn asks for. */
export const PREVIEW_SIZE = { width: 1200, height: 630 } as const;

/** The size of the icon for who reads no SVG, such as Google and the home screen of an iPhone. */
export const ICON_SIZE = { width: 192, height: 192 } as const;

/**
 * What the browser lets the page do: take its files from this site alone, run its own script and no other, and send
 * nothing. The drawings pass their numbers to the styles in `style` attributes, the only thing written in the page that
 * is allowed. The script connects to nothing: `connect-src` is for Lighthouse, which reads robots.txt from inside the
 * page. The page says it by itself, because GitHub Pages does not let a site choose its headers (ADR 0007).
 */
export const SECURITY_POLICY = [
  "default-src 'none'",
  "script-src 'self'",
  "style-src 'self'",
  "style-src-attr 'unsafe-inline'",
  "img-src 'self'",
  "font-src 'self'",
  "connect-src 'self'",
  "base-uri 'none'",
  "form-action 'none'",
  "require-trusted-types-for 'script'",
  "trusted-types 'none'",
] as const;

/** The sections the menu leads to. The home is not one of them: it is met on the way to the skills. */
export const MENU_SECTIONS = ['systems', 'experience', 'projects', 'skills', 'contact'] as const;

/** The facts of the first screen: each one is a title and a text (`first.*`). */
export const FACTS = ['experience', 'scope', 'where'] as const;
