import type { Problem } from '#models';

/** The problems of the main drawing, in the order of its list. */
export const PROBLEMS = [
  { name: 'drop', job: 'Enel X' },
  { name: 'flood', job: 'Enel X' },
  { name: 'crowd', job: 'Enel X' },
  { name: 'stop', job: 'Components Engine' },
  { name: 'compute', job: 'Enel X' },
  { name: 'design', job: 'Enel X' },
  { name: 'copies', job: 'Imola Informatica' },
  { name: 'lost', job: 'Enel X' },
] as const satisfies readonly Problem[];
