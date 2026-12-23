import { SIGNIFICANT_DIGITS } from '#constants';

/**
 * Writes a number in the shortest way, without the tail that sums of decimals leave.
 *
 * @param value The number, such as 0.30000000000000004.
 * @returns Its text, such as `0.3`.
 */
export const compactNumber = (value: number): string => String(Number(value.toPrecision(SIGNIFICANT_DIGITS)));

/**
 * Writes a number with a fixed count of decimals, and never as `-0`.
 *
 * @param value The number.
 * @param decimals How many decimals to write.
 * @returns Its text.
 */
export const fixedNumber = (value: number, decimals: number): string =>
  Number(value.toFixed(decimals)).toFixed(decimals);
