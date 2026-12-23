/** The spare part, drawn from its two centres: every value is ready for the attribute of its shape. */
export interface SparePartLines {
  readonly outline: string;
  readonly axes: string;
  readonly limits: string;
  readonly measure: string;
  readonly levers: string;
  readonly ends: string;
  /** The transform of the number, which sits on the line of the measure. */
  readonly value: string;
  /** The transform of the knob, on the centre that moves. */
  readonly knob: string;
  /** The distance between the two centres, rounded, as the drawing writes it. */
  readonly distance: number;
}
