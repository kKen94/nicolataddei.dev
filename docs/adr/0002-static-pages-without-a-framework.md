# 0002. Static pages written in TypeScript, without a framework

- **Status:** accepted, 2026-12-23
- **Constraints:** readable without JavaScript, light on a phone, one maintainer

## Context

The site is one page in two languages. It takes no input and keeps no state. Its heavy part is the drawings: hundreds of
shapes, whose places are calculated. The script only plays them, picks a problem and moves a spare part.

## Options

1. **HTML by hand, one file per language.** Nothing to build, but every change is made twice, and the shapes are numbers
   that nobody can read or test.
2. **A framework that writes static pages,** such as Angular or Astro. Components and tools come ready, together with
   their own versions to follow, and more to download or to configure than the page needs.
3. **TypeScript functions that return HTML,** run by Node.js as they are, with esbuild for the styles and the script.
   The build is a page of code to keep, and there are no components.

## Decision

Option 3: what the page needs is functions and tests, and both are there without a framework.

## Consequences

- The only package that reaches the visitor is the font. The script is about 3 kB compressed.
- TypeScript does not see mistakes inside a piece of HTML. The specs read the pages as a browser does, and html-validate
  checks what the build has written.
- `html` escapes nothing, because every text is ours. The day a text comes from outside, this has to change first.
- The styles use `light-dark()` and `:has()`, so the page looks right from Chrome 123, Firefox 121 and Safari 17.5 on.
  Older browsers still get the text.
