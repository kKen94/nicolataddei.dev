# Architecture decisions (ADR)

An ADR (Architecture Decision Record) is one page per decision: the context, the options, the choice and the
consequences. It avoids reopening, or silently undoing, a choice whose reason has been lost.

- **The number never changes.** A decision that changes is not rewritten: a new one is written, and the old one becomes
  "superseded by NNNN".
- **Statuses:** _proposed_ (waiting for a yes), _accepted_, _superseded by NNNN_, _rejected_.
- **The code cites the decision where it matters,** for example `(ADR 0007)`.

| No.                                              | Decision                                                | Status               |
| ------------------------------------------------ | ------------------------------------------------------- | -------------------- |
| [0001](0001-development-method.md)               | The development method: checks from the first commit    | accepted, 2026-12-23 |
| [0002](0002-static-pages-without-a-framework.md) | Static pages written in TypeScript, without a framework | accepted, 2026-12-23 |
| [0003](0003-drawings-written-in-code.md)         | The drawings: SVG written by functions, moved by CSS    | accepted, 2026-12-23 |
| [0004](0004-two-languages-from-one-model.md)     | Two languages from one model, each at its address       | accepted, 2026-12-23 |
| [0005](0005-image-and-release.md)                | The site is an image, which its machine comes to take   | superseded by 0007   |
| [0006](0006-base-versions.md)                    | The base versions: Node 26, TypeScript 6.0              | accepted, 2026-12-23 |
| [0007](0007-github-pages.md)                     | The site is on GitHub Pages, at an address of its own   | accepted, 2026-12-23 |

## Template for a new ADR

Copy it into the file `NNNN-short-title.md`, with the next number, and add a row to the table.

```markdown
# NNNN. Short title, as a sentence

- **Status:** proposed, YYYY-MM-DD
- **Constraints:** the ones the decision touches

## Context

The problem and the constraints that matter, with numbers where there are any.

## Options

1. **The simplest one that meets the constraints.** Pros and cons.
2. **Another one.** Pros and cons.

## Decision

Which option, and why in one line.

## Consequences

- What becomes easier and what becomes harder.
- What is checked, and with which test or rule.
```
