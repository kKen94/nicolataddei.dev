import { basename } from 'node:path';
import { describe, expect, it } from 'vitest';

import { exists, readSource, requireFiles, resolveFrom } from './_files.ts';

const DOCUMENTS = requireFiles().filter(file => file.endsWith('.md'));
const DECISIONS = requireFiles('docs/adr').filter(file => basename(file) !== 'README.md');
const INDEX = readSource('docs/adr/README.md');

const { scripts } = JSON.parse(readSource('package.json')) as { scripts: Record<string, string> };

/** Every match of the first group of a pattern. */
const allOf = (text: string, pattern: RegExp): string[] => [...text.matchAll(pattern)].map(([, found = '']) => found);

describe.each(DOCUMENTS)('Given the document %s', file => {
  const text = readSource(file);

  it('Then every link to the repository leads to something', () => {
    const links = allOf(text, /\]\((?!https?:)([^)#]+)[^)]*\)/g).filter(link => !link.startsWith('NNNN'));

    expect(links.filter(link => !exists(resolveFrom(file, link)))).toEqual([]);
  });

  it('Then every command it names can be run', () => {
    const commands = allOf(text, /npm run ([\w:]+)/g);

    expect(commands.filter(name => !(name in scripts))).toEqual([]);
  });

  it('Then every file it names is there', () => {
    const files = allOf(text, /`((?:src|scripts|e2e|docs|nginx)\/[\w./-]+)`/g);

    expect(files.filter(name => !exists(name))).toEqual([]);
  });
});

describe('Given the guide', () => {
  it('Then it says what every command is for', () => {
    const guide = readSource('CONTRIBUTING.md');
    const known = Object.keys(scripts).filter(name => name !== 'prepare');

    expect(known.filter(name => !new RegExp(`npm (run )?${name}\\b(?!:)`).test(guide))).toEqual([]);
  });
});

describe('Given the decisions', () => {
  it('Then the index has every one, with its title and its status', () => {
    const rows = INDEX.split('\n').filter(line => /^\| \[\d{4}\]/.test(line));
    const cells = rows.map(row => row.split('|').map(cell => cell.trim()));

    expect(cells.map(([, link = '', title, status]) => ({ link, title, status }))).toEqual(
      DECISIONS.map(file => {
        const [, number, title] = /^# (\d{4})\. (.+)$/m.exec(readSource(file)) ?? [];
        const [, status] = /^- \*\*Status:\*\* (.+)$/m.exec(readSource(file)) ?? [];
        return { link: `[${number}](${basename(file)})`, title, status };
      }),
    );
  });

  it('Then the code cites only the ones that exist', () => {
    const cited = requireFiles()
      .filter(file => /\.(ts|mts|js|css|conf|yaml|yml)$|Dockerfile$/.test(file))
      .flatMap(file => allOf(readSource(file), /\bADR (\d{4})/g));
    const known = DECISIONS.map(file => basename(file).slice(0, 4));

    expect(cited.length).toBeGreaterThan(0);
    expect(cited.filter(number => !known.includes(number))).toEqual([]);
  });
});
