import { MONTHS_IN_YEAR } from '#constants';

/**
 * The months between the start of a job and today, counting only year and month, as a CV does.
 *
 * @param from The month it started, such as `2021-08`.
 * @param now Today.
 * @returns The months, 0 in the month it started.
 */
export const monthsSince = (from: string, now: Date): number => {
  const [year = 0, month = 0] = from.split('-').map(Number);
  return (now.getFullYear() - year) * MONTHS_IN_YEAR + now.getMonth() + 1 - month;
};
