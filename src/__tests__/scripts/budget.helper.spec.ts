import { describe, expect, it } from 'vitest';

import { budgetProblems } from '../../../scripts/helpers/budget.helper.ts';

describe('Given the size budgets of the build', () => {
  const budgets = { '.html': 100, '.js': 50 };

  it('Then files that weigh as much as they can are fine', () => {
    expect(
      budgetProblems(
        new Map([
          ['index.html', 100],
          ['assets/a.js', 50],
        ]),
        budgets,
      ),
    ).toEqual([]);
  });

  it('Then the files of a kind count together', () => {
    const sizes = new Map([
      ['index.html', 60],
      ['it/index.html', 41],
      ['a.js', 1],
    ]);

    expect(budgetProblems(sizes, budgets)).toEqual(['the .html files weigh 101 bytes, over the 100 of their budget']);
  });

  it('Then a budget with no file is a problem: something did not come out', () => {
    expect(budgetProblems(new Map([['index.html', 1]]), budgets)).toEqual([
      'no .js file came out, and there is a budget for it',
    ]);
  });

  it('Then a kind of file with no budget is a problem: it would weigh what it likes', () => {
    const sizes = new Map([
      ['index.html', 1],
      ['a.js', 1],
      ['a.js.map', 9000],
    ]);

    expect(budgetProblems(sizes, budgets)).toEqual(['the .map files have no budget']);
  });
});
