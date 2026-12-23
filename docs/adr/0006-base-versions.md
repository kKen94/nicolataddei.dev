# 0006. The base versions: Node 26, TypeScript 6.0

- **Status:** accepted, 2026-12-23
- **Constraints:** few upgrades, one maintainer

## Context

Node.js runs the TypeScript of the build as it is, so its version decides how the code may be written. The page is
opened again only now and then, and a version without support is a chore waiting.

## Options

1. **Node 26 and TypeScript 6.0,** the versions of my other projects, with long-term support ahead.
2. **The previous long-term versions,** older and with a shorter life left.

## Decision

Option 1: the first upgrade is as far away as possible, and what is learned in one project holds in the others.

## Consequences

- `.nvmrc` holds the exact version of Node, and the CI reads it; `engines` and `engine-strict` stop an install on an
  older one.
- Node removes the types and changes nothing else, so what needs a transformation is out: enums, namespaces, parameter
  properties. `erasableSyntaxOnly` refuses them.
- Updates are made by hand, one package at a time, each checked by `npm run verify`. The weekly run of the CI audits the
  package that ships for new advisories.
