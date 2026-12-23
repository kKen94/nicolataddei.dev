import type { RoomName } from '#models';

/** The rooms of the home, in the order they light up, which is the order of the list beside the drawing. */
export const ROOMS = [
  'security',
  'private',
  'available',
  'watched',
  'power',
  'containers',
  'storage',
  'automation',
] as const satisfies readonly RoomName[];
