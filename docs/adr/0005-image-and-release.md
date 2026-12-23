# 0005. The site is an image, which its machine comes to take

- **Status:** proposed, 2026-12-23
- **Constraints:** a push to `main` reaches the site by itself; GitHub neither enters the network of the machine that
  serves the site nor knows a password of it

## Context

The site was once copied to a hosting service by FTP at every push. GitHub knew the user and the password of that
server, the files were replaced one at a time, and going back meant copying the old ones again. Now a machine of mine
will serve the site, behind a proxy that takes care of HTTPS.

## Options

1. **The CI copies the files to the machine,** by FTP or SSH. It is immediate, but the machine must have a door open to
   the internet, and GitHub its key.
2. **The CI publishes an image, and the machine comes to take it.** Nothing enters the network: the machine asks the
   registry every few minutes, as a browser would. The site changes a few minutes after the push.

## Decision

Option 2. The CI publishes on the GitHub container registry an image with the files that passed the checks and nginx to
serve them. It takes the name of its commit; the name `main`, the one the machine follows, moves to it only after the
published image has answered.

## Consequences

- The image is public like the code, so the machine needs no password to take it.
- The container can do little harm: it has no privileges, cannot write, has limits of memory and CPU, and publishes no
  port. The way to it stays on the machine, in a file that git does not see.
- The server tells the browser to run only what comes from the site itself; `e2e/server.spec.ts` checks every answer,
  errors included.
- Going back is one line: the image of an older commit (CONTRIBUTING.md, "Release and rollback").
- nginx is fixed by digest, so its security updates arrive only by hand, with a commit.
- If the machine or its line stops, so does the site.
