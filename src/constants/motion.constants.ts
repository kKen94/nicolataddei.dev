/** A drawing starts when its tile is this far into the screen. A share of the tile would not do: some are taller. */
export const START_LINE = '0px 0px -25% 0px';

/** Under the pointer a drawing goes back to its start faster than it plays. */
export const REWIND_RATE = -3;

/** The tiles whose drawing has its own way to play again, from the list beside it. */
export const OWN_PLAY = '.lab, .home';

/** How long the mouse has to stay on a problem to pick it, in milliseconds: crossing the list picks nothing. */
export const HOVER_DELAY = 160;

/** How close to the end of the page, in pixels, counts as the end: browsers round the scroll in different ways. */
export const END_MARGIN = 4;
