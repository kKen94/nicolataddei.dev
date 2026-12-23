export const MONTHS_IN_YEAR = 12;

/**
 * The current job: when it started and, for who has no script, the months it had lasted when the page was written. The
 * script counts them again (client/duration.helper.ts).
 */
export const CURRENT_JOB = { company: 'Enel X North America', from: '2021-08', months: 64 } as const;

/** The jobs before it, the last one first. The months decide how tall each tile is. */
export const EARLIER_JOBS = [
  { company: 'Imola Informatica', months: 12, years: '2020–2021' },
  { company: 'Components Engine', months: 19, years: '2019–2020' },
  { company: 'BSD Software', months: 27, years: '2016–2019' },
] as const;

/** What the current job is told by: each one is a title and a text (`enel.*`). */
export const JOB_RESULTS = ['rebuilt', 'current', 'code', 'shared'] as const;
