import { beforeEach, describe, expect, it } from 'vitest';

import { findElement, findElements, readData } from '../../client/page.helper.ts';
import { openPage } from '../_page.ts';

describe('Given the elements the browser code looks for', () => {
  beforeEach(() => openPage());

  it('Then findElement gives the first one, of the class it was asked for', () => {
    expect(findElement('nav a', HTMLAnchorElement).className).toBe('mark');
  });

  it('Then findElement can look inside another element', () => {
    expect(findElement('h2', HTMLElement, findElement('#skills', HTMLElement)).id).toBe('skills-title');
  });

  it('Then an element the page does not have is an error that names it', () => {
    expect(() => findElement('.missing', HTMLElement)).toThrow('The page has no .missing');
  });

  it('Then an element of another class is an error too', () => {
    expect(() => findElement('nav a', HTMLInputElement)).toThrow('The page has no nav a');
  });

  it('Then readData gives what the page left for the script, and what is missing is an error', () => {
    const job = findElement('.tower li', HTMLElement);

    expect(readData(job, 'from')).toBe('2021-08');
    expect(() => readData(job, 'until')).toThrow('The page has no data-until on li');
  });

  it('Then findElements gives them all, in the order of the page, and leaves out the other classes', () => {
    expect(findElements('main > [id]', HTMLElement).map(({ id }) => id)).toEqual([
      'systems',
      'experience',
      'projects',
      'home',
      'skills',
      'contact',
    ]);
    expect(findElements('.lab *', HTMLInputElement)).toHaveLength(8);
  });
});
