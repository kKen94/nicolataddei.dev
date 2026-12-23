import { describe, expect, it } from 'vitest';

import { readSource, requireFiles } from './_files.ts';

/** What a public repository about a person, and about their home, must never hold. */
const PRIVATE: Readonly<Record<string, RegExp>> = {
  'an email address': /[\w.%+-]+@[\w-]+(\.[\w-]+)*\.[a-z]{2,}\b/i,
  'a phone number': /\+39[ \d]{8,}|\btel:/,
  'an address of a private network':
    /\b(10\.\d{1,3}|192\.168|172\.(1[6-9]|2\d|3[01])|100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7]))\.\d{1,3}\.\d{1,3}\b/,
  'a name of a private network': /\b[\w-]+\.(lan|internal|home\.arpa)\b/,
};

/** The files to read as text: the pictures have their own spec. */
const FILES = requireFiles().filter(file => !/\.(webp|jpg|png|ico|woff2)$/.test(file));

describe('Given the files of the repository', () => {
  it.each(Object.entries(PRIVATE))('Then none holds %s', (_, pattern) => {
    const found = FILES.flatMap(file =>
      readSource(file)
        .split('\n')
        .flatMap((line, n) => (pattern.test(line) ? [`${file}:${n + 1}`] : [])),
    ).filter(place => !place.startsWith('src/__tests__/'));

    expect(FILES.length).toBeGreaterThan(100);
    expect(found).toEqual([]);
  });
});
