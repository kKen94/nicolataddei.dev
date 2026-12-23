import { extname } from 'node:path';

/**
 * Finds the kinds of file that weigh more than they can, that did not come out, or that nobody gave a budget to.
 *
 * @param sizes The bytes of each file, by its path.
 * @param budgets The most each kind can weigh, by extension.
 * @returns A line for each problem; none when everything fits.
 */
export const budgetProblems = (
  sizes: ReadonlyMap<string, number>,
  budgets: Readonly<Record<string, number>>,
): string[] => {
  const totals = new Map<string, number>(Object.keys(budgets).map(kind => [kind, 0]));
  for (const [path, size] of sizes) {
    totals.set(extname(path), (totals.get(extname(path)) ?? 0) + size);
  }
  return [...totals].flatMap(([kind, total]) => {
    const budget = budgets[kind];
    if (budget === undefined) {
      return [`the ${kind} files have no budget`];
    }
    if (total === 0) {
      return [`no ${kind} file came out, and there is a budget for it`];
    }
    return total > budget ? [`the ${kind} files weigh ${total} bytes, over the ${budget} of their budget`] : [];
  });
};
