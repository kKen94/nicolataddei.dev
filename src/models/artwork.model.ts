/** What a small illustration is: its class, the size of its canvas and how it is read aloud. */
export interface Artwork {
  readonly name: string;
  readonly width: number;
  readonly height: number;
  /** What a screen reader says; without it the drawing is decoration, and stays silent. */
  readonly label?: string;
  /** Where the drawing stands when its box has another shape, as in `preserveAspectRatio`. */
  readonly align?: string;
}
