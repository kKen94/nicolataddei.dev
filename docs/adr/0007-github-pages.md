# 0007. The site is on GitHub Pages, at an address of its own

- **Status:** accepted, 2026-12-23
- **Constraints:** a push to `main` reaches the site by itself; no password and no key to keep; no money spent but for
  the address

## Context

With [ADR 0005](0005-image-and-release.md) the site became an image, which a machine of mine would come to take. The
image worked, and it was never put to use. A CV has to open also on the day that machine or its line is off, and two
pages that change only with a push do not need a server to look after.

## Options

1. **The image, on a machine of mine or on a rented one.** Every answer of the server is ours to write. It is also a
   server to update and to defend, and when it stops the site stops with it.
2. **GitHub Pages.** Free for a public repository, with HTTPS, and published by the same CI that checks the site. The
   headers of the answers are GitHub's.
3. **Another free host, which lets a site choose its headers,** such as Cloudflare. No protection is lost, but GitHub
   has to keep a key of that account to publish there.

## Decision

Option 2: nothing to look after, and no key to keep.

## Consequences

- The image, its server and their tests are gone.
- What the browser may do is written in the page itself (`SECURITY_POLICY`). There a page cannot forbid other sites to
  show it in a frame, nor give up the camera or the microphone: with nothing to sign in to and nothing to send, a
  visitor loses nothing.
- A browser keeps each file for ten minutes, not for a year. After that it asks again, and what has not changed does not
  travel twice.
- The end-to-end tests run on the build, served by the machine they run on. After every deploy the `@smoke` ones run on
  the published site, and look at the answers of its server too.
- Going back means reverting a commit: the older version goes through the checks again, and is online a few minutes
  later.
- The address is a domain of the site alone, so the site can move again without changing it. It is written in `SITE_URL`
  and in the settings of GitHub Pages; the tests on the published site compare the two.
