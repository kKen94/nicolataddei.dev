# 0004. Two languages from one model, each at its address

- **Status:** accepted, 2026-12-23
- **Constraints:** English first, Italian one click away, readable without JavaScript

## Context

Most of the people the page is for read English; some of the Italian ones prefer Italian. The drawings hold text too.

## Options

1. **One page that changes its words in the browser.** One address, but a search engine sees only one language, and
   without the script there is no other.
2. **Two pages from the same sections,** `/` in English and `/it/` in Italian. Each one is complete, and each has its
   own address to share.

For the first visit, the site could also choose by itself, from the language of the browser. But then the same link
would open differently for two people, and who shares it would not know.

## Decision

Option 2, always in English at `/`: a flag in the menu leads to the other language, at the section being read.

## Consequences

- Sections, drawings and styles are written once. The texts are in `src/texts`, one file per language with the same
  keys: TypeScript refuses a key that does not exist, and a spec compares the two files.
- A text that is the same in both languages has to be listed in that spec, so a forgotten translation is seen.
- Each page tells the search engines where the other one is.
- A third language is one more file, and one more line in `src/constants/languages.constants.ts`; the flag, which today
  leads to the other language, would become a list.
