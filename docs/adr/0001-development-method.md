# 0001. The development method: checks from the first commit

- **Status:** accepted, 2026-12-23
- **Constraints:** one maintainer, a public repository, no money spent on services

## Context

The page is small, but it is a sample of how I work, and it will be opened again only now and then: whoever changes it a
year from now will have forgotten the details. The question is how much of the usual set of checks a single page
deserves.

## Options

1. **A few checks, chosen for a small page.** Less to maintain, but each one left out is a mistake that a visitor would
   find first.
2. **The same checks as my other projects.** More tools than code at the start, but they are known, and their rules come
   ready made.

## Decision

Option 2. The checks, all run by `npm run verify` on a machine and by the CI on every push and pull request:

- TypeScript in strict mode, the code of the browser apart from the rest;
- ESLint, Stylelint, Prettier for every file type, Markdown included;
- secretlint, madge for circular imports, Knip for unused files, exports and dependencies, npm audit;
- Vitest with coverage thresholds, and architecture specs for the layers, the names, the texts, the styles, the
  workflows and the documents;
- the build with weight limits, and html-validate on the pages it writes.

Then Playwright runs on the image of the site, in Chromium, Firefox, WebKit and an emulated iPhone, with axe.

Conventional commits, checked by a commit hook with the staged files.

Two checks of the usual set are left out. Comparing screenshots would fail for a different drawing of the same font on
another machine, more often than for a mistake. Semgrep looks for unsafe use of what comes from outside, and nothing
comes from outside here.

## Consequences

- Every check is seen failing once, by breaking a rule on purpose, before its green is trusted.
- The coverage thresholds are at 100%, because the first commit reaches it, and they do not go down.
- A size limit holds for every file and function: 400 and 75 lines, without blanks and comments.
- A change that alters only the look of a drawing is not caught by any check: it has to be looked at.
