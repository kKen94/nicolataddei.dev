import type { ProblemName } from './problem-name.type.ts';

/** A problem of the main drawing, and the job that met it. */
export interface Problem {
  readonly name: ProblemName;
  readonly job: string;
}
