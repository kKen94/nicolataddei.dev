import { describe, expect, it } from 'vitest';

import { readSource, requireFiles } from './_files.ts';

/** The lines of a file that a pattern finds, without the spaces around them. */
const linesWith = (file: string, pattern: RegExp): string[] =>
  readSource(file)
    .split('\n')
    .filter(line => pattern.test(line))
    .map(line => line.trim());

describe.each(requireFiles('.github/workflows'))('Given the workflow %s', file => {
  it('Then every action is fixed to a commit, which nobody can move, with its version beside it', () => {
    const actions = linesWith(file, /\buses:/);

    expect(actions.length).toBeGreaterThan(0);
    expect(actions.filter(line => !/uses: [\w./-]+@[0-9a-f]{40} # v\d+\.\d+\.\d+$/.test(line))).toEqual([]);
  });

  it('Then every job has a time limit', () => {
    const jobs = linesWith(file, /^ {4}runs-on:/);

    expect(jobs.length).toBeGreaterThan(0);
    expect(linesWith(file, /^ {4}timeout-minutes: \d+$/)).toHaveLength(jobs.length);
  });

  it('Then no checkout leaves the token of the run in the folder', () => {
    expect(linesWith(file, /persist-credentials: false/)).toHaveLength(linesWith(file, /actions\/checkout@/).length);
  });

  it('Then nothing can be written but the image', () => {
    expect(linesWith(file, /: write\b/)).toEqual(['packages: write']);
  });
});

describe('Given the image', () => {
  it('Then what it starts from has a version and a digest', () => {
    const bases = linesWith('Dockerfile', /^FROM /);

    expect(bases.length).toBeGreaterThan(0);
    expect(bases.filter(line => !/^FROM \S+:\d+\.\d+\.\d+[\w.-]*@sha256:[0-9a-f]{64}$/.test(line))).toEqual([]);
  });

  it('Then production publishes no port of the machine it runs on', () => {
    expect(linesWith('compose.yaml', /ports:/)).toEqual([]);
  });
});

describe('Given the version of Node', () => {
  it('Then the one in .nvmrc is the one the project asks for', () => {
    const { engines } = JSON.parse(readSource('package.json')) as { engines: { node: string } };
    const [major] = readSource('.nvmrc').trim().split('.');

    expect(engines.node).toBe(`>=${major}.0.0`);
  });
});
