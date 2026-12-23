/** The addresses of the files the page asks for, each with the hash of its content in the name. */
export interface PageAssets {
  readonly styles: string;
  readonly script: string;
  readonly font: string;
  readonly icon: string;
  /** The icon as a picture, for who reads no SVG. */
  readonly iconPicture: string;
  readonly portrait: string;
  readonly preview: string;
}
