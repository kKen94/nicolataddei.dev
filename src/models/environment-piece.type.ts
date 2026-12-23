/** A piece of the environment that is built again: when it is ready, the line it hangs from, its plan and itself. */
export type EnvironmentPiece = readonly [ready: number, line: string, plan: string, built: string];
