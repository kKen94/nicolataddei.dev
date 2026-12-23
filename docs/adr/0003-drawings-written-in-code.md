# 0003. The drawings: SVG written by functions, moved by CSS

- **Status:** accepted, 2026-12-23
- **Constraints:** light on a phone, still for those who ask for less motion, readable without JavaScript

## Context

The drawings carry half of what the page says, so they have to be sharp on any screen, follow the light and the dark
theme, speak two languages and move. The spare part is also a small tool: its outline is calculated again while it is
dragged.

## Options

1. **Pictures or video.** Easy to make with a drawing program, but heavy, fixed in one theme and one language, and still
   moving for those who asked for no motion.
2. **An animation library** that moves SVG from the script. More control over time, but the drawing would need the
   library to be complete, and it weighs more than the whole page.
3. **SVG from functions, moved by CSS.** Each drawing is a file with its measures; the movements are named in the
   styles, and the drawing says which one each piece makes, and when.

## Decision

Option 3: the text, the colours and the movement stay in the places made for them, and the browser does the rest.

## Consequences

- A drawing without its movement is complete: that is what shows with less motion, without the script and on paper.
- The script only starts the movements that the browser already knows, when a drawing comes into view or is pointed at.
- The geometry of the spare part is the same code in the build and in the browser, in `src/helpers`.
- Drawing takes longer than with a program for it. Each shape can be tested, but only an eye can say if it is beautiful.
