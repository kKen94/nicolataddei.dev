import postcss from 'postcss';
import { describe, expect, it } from 'vitest';

import { LANGUAGES } from '#constants';

import { readPage } from '../_page.ts';
import { readSource, requireFiles } from '../architecture/_files.ts';

const MAIN = 'src/styles/main.css';
const SHEETS = requireFiles('src/styles').map(file => ({ file, root: postcss.parse(readSource(file)) }));

/** The code of the browser, with its constants, where it names a class or a custom property. */
const SCRIPT = [...requireFiles('src/client'), ...requireFiles('src/constants')]
  .filter(file => file.endsWith('.ts'))
  .map(readSource)
  .join('\n');

const PAGES = LANGUAGES.map(readPage);

/** Every match of the first group of a pattern, once and sorted. */
const allOf = (text: string, pattern: RegExp): string[] =>
  [...new Set([...text.matchAll(pattern)].map(([, found = '']) => found))].sort();

const selectors: string[] = [];
const values: string[] = [];
const declaredProperties = new Set<string>();
const keyframes: string[] = [];
const animations: string[] = [];
for (const { root } of SHEETS) {
  root.walkRules(rule => void selectors.push(rule.selector));
  root.walkAtRules('keyframes', rule => void keyframes.push(rule.params));
  root.walkDecls(({ prop, value }) => {
    values.push(value);
    if (prop.startsWith('--')) {
      declaredProperties.add(prop);
    }
    // A piece of a story says how it moves with --play, and the rule of all the stories starts it (motion.css).
    if (['animation', 'animation-name', '--play'].includes(prop)) {
      animations.push(value);
    }
  });
}

const stylesClasses = allOf(selectors.join(' '), /\.([a-z][\w-]*)/gi);
const pageClasses = [
  ...new Set(PAGES.flatMap(page => [...page.querySelectorAll('[class]')].flatMap(({ classList }) => [...classList]))),
].sort();
/** The classes that only say what a piece of a drawing is: no style needs to tell it from the others. */
const NAMES_ONLY = ['api', 'contract', 'glide', 'hub', 'live', 'pier', 'roof', 'template'];

const isInScript = (name: string): boolean => new RegExp(`['". ]${name}['". >]`).test(SCRIPT);

describe('Given the style sheets', () => {
  it('Then main.css imports each one, once', () => {
    const imported = SHEETS.find(({ file }) => file === MAIN)?.root.nodes.flatMap(node =>
      node.type === 'atrule' && node.name === 'import'
        ? [node.params.replace(/^url\('\.\/(.+)'\)$/, 'src/styles/$1')]
        : [],
    );

    expect(imported?.sort()).toEqual(SHEETS.map(({ file }) => file).filter(file => file !== MAIN));
  });

  it('Then every class they dress is on the page, or the script gives it', () => {
    expect(stylesClasses.length).toBeGreaterThan(100);
    expect(stylesClasses.filter(name => !pageClasses.includes(name) && !isInScript(name))).toEqual([]);
  });

  it('Then every class of the page is dressed, or the script looks for it, or it is only a name', () => {
    expect(pageClasses.length).toBeGreaterThan(100);
    expect(pageClasses.filter(name => !stylesClasses.includes(name) && !isInScript(name))).toEqual(NAMES_ONLY);
  });

  it('Then text and layout follow the size of the letters the reader has chosen: pixels are only for the drawings', () => {
    const inPixels: string[] = [];
    for (const { root } of SHEETS) {
      root.walkDecls(/^font(-size)?$/, ({ value, parent }) => {
        if (/\dpx/.test(value) && parent?.type === 'rule') {
          inPixels.push(parent.selector);
        }
      });
      root.walkAtRules('media', ({ params }) => {
        expect(params).not.toMatch(/\dpx/);
      });
    }
    const outsideDrawings = inPixels.filter(selector =>
      PAGES.some(page => [...page.querySelectorAll(selector)].some(element => !element.closest('svg'))),
    );

    expect(inPixels.length).toBeGreaterThan(5);
    expect(outsideDrawings).toEqual([]);
  });

  it('Then what stays in sight has a picture as its background: Safari paints its own bar with a plain colour', () => {
    const staying = new Set<string>();
    for (const { root } of SHEETS) {
      root.walkDecls('position', ({ value, parent }) => {
        if (['fixed', 'sticky'].includes(value) && parent?.type === 'rule') {
          staying.add(parent.selector);
        }
      });
    }
    const backgrounds = SHEETS.flatMap(({ root }) => {
      const found: string[] = [];
      root.walkRules(rule => {
        // In high contrast the browser gives every background its colour.
        const inHighContrast =
          rule.parent?.type === 'atrule' && 'params' in rule.parent && /forced/.test(String(rule.parent.params));
        if (rule.selectors.some(selector => staying.has(selector)) && !inHighContrast) {
          rule.walkDecls(/^background/, ({ value }) => void found.push(value));
        }
      });
      return found;
    });

    expect([...staying].sort()).toEqual(['.beam', '.map']);
    expect(backgrounds).toHaveLength(2);
    expect(backgrounds.filter(value => !value.startsWith('linear-gradient('))).toEqual([]);
  });

  it('Then every custom property they read has a value, from them, from the page or from the script', () => {
    const read = allOf(values.join(' '), /var\((--[\w-]+)/g);
    const fromPage = PAGES.flatMap(page => [...page.querySelectorAll('[style]')]).map(
      element => element.getAttribute('style') ?? '',
    );
    const given = new Set([
      ...declaredProperties,
      ...allOf(fromPage.join(';'), /(--[\w-]+):/g),
      ...allOf(SCRIPT, /'(--[\w-]+)'/g),
    ]);

    expect(read.length).toBeGreaterThan(10);
    expect(read.filter(name => !given.has(name))).toEqual([]);
    expect([...given].filter(name => !read.includes(name)).sort(), 'nothing reads these').toEqual([]);
  });

  it('Then every animation they start exists, and every one that exists starts', () => {
    const started = keyframes.filter(name => animations.some(value => value.split(/[\s,]+/).includes(name)));
    const words = animations.flatMap(value => value.replace(/\([^()]*(\([^()]*\)[^()]*)*\)/g, '').split(/[\s,]+/));
    const names = words.filter(word => /^[a-z][\w-]*$/.test(word));
    const keywords = [
      'both',
      'none',
      'infinite',
      'alternate',
      'linear',
      'ease',
      'ease-in',
      'ease-out',
      'ease-in-out',
      'forwards',
      'backwards',
      'steps',
      'calc',
      'var',
      'cubic-bezier',
    ];

    expect(keyframes.length).toBeGreaterThan(10);
    expect(started).toEqual(keyframes);
    expect([...new Set(names)].filter(name => !keyframes.includes(name) && !keywords.includes(name))).toEqual([]);
  });
});
