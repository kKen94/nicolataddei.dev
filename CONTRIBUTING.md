# Contributing

This is a personal page, so new content is mine to write. If something does not work or cannot be read,
[open an issue](https://github.com/kKen94/nicolataddei.dev/issues). Issues are public, so leave personal data out.

The rest of this page is for those who work on the code.

## Development

Requirements: Node.js 26 (the exact version is in `.nvmrc`) and npm.

```sh
npm ci              # install the exact versions of package-lock.json
npm start           # the site at http://127.0.0.1:4320, built again at every change
npm run verify      # every check the CI runs before the end-to-end tests, in the same order
```

| Command                  | What it does                                                                            |
| ------------------------ | --------------------------------------------------------------------------------------- |
| `npm run typecheck`      | TypeScript on the code of the browser (without Node's types) and on every other file    |
| `npm run lint`           | ESLint and Stylelint; `npm run lint:fix` corrects what they can, then formats           |
| `npm run format:check`   | Prettier; `npm run format` rewrites the files and sorts the texts                       |
| `npm run secrets`        | secretlint: no keys or tokens in the files                                              |
| `npm run check:circular` | madge: no circular imports                                                              |
| `npm run knip`           | Knip: no unused files, exports or dependencies                                          |
| `npm run audit:deps`     | npm audit on the packages that ship                                                     |
| `npm test`               | Vitest, with the coverage thresholds; `npm run test:watch` while working                |
| `npm run test:arch`      | only the architecture specs                                                             |
| `npm run build`          | the site in `dist`; it stops if a kind of file weighs more than its budget              |
| `npm run lint:pages`     | html-validate on the pages of `dist`                                                    |
| `npm run e2e`            | Playwright on the site, which it builds and serves by itself                            |
| `npm run smoke`          | only the `@smoke` tests; with `BASE_URL=http://…` they run against that address instead |
| `npm run pictures`       | the icon as a PNG and the picture a link to the page shows, with the Chrome installed   |

The first `npm run e2e` on a machine needs the browsers: `npx playwright install` (about 300 MB).

## How it is built

- **One folder per role** in `src`: `models` (every type, one per file), `constants` (values only), `helpers`
  (functions), `drawings` (one drawing per file, with its own measures), `page` (one section per file) and `client` (the
  little code that runs in the browser). A layer imports only the layers before it, by its alias (`#models`,
  `#constants`, `#helpers`, `#drawings`, `#page`: they are in `package.json`). The specs in `src/__tests__/architecture`
  check it, with the file names and the declarations.
- **The build** is `scripts/build.ts`: esbuild puts together the styles and the script, gives every file a name with the
  hash of its content, and the page of each language is written with those names. The same sources always give the same
  files.
- **Two languages:** `src/texts/en.json` and `src/texts/it.json`, flat keys such as `lab.title`. Both have the same
  keys, in alphabetical order (`npm run format` puts a new one in its place); a new text goes into both in the same
  change ([ADR 0004](docs/adr/0004-two-languages-from-one-model.md)).
- **The drawings** are SVG written by functions. How they move is in `src/styles/keyframes.css` and
  `src/styles/motion.css`: the script only says when ([ADR 0003](docs/adr/0003-drawings-written-in-code.md)).
- **Tests:** unit and architecture tests in `src/__tests__`, with the same folders as `src`; end-to-end tests in `e2e`,
  which import `test` from `e2e/fixtures.ts`: a request for another site, an error of the script or something the
  security policy stops fails the test. Only `e2e/server.spec.ts`, which opens no browser, does without it.
- **What the page has to do** is in [docs/idea-criteria-constraints.md](docs/idea-criteria-constraints.md), and the
  decisions are in [docs/adr](docs/adr/README.md), one page each.

## Facts on the page

- **Dates** are in `src/constants/jobs.constants.ts` and in the texts. The script counts the years and the months of the
  job by itself; the texts have the count of the day they were written, for browsers without JavaScript.
- **The names of products** in the main drawing come from one system, except in an answer that comes from another job:
  there the list beside the drawing names the job. Without a job to name, write what the part does, such as "queue".
- **The home** is told by what each part does: no names of programs, no versions, no addresses.
- **The first screen** is also the picture a link to the page shows. When it changes, or the icon does, run
  `npm run pictures` and look at `src/assets/preview.jpg` and `src/assets/icon.png` before the commit.
- **What search engines read** is made of the same texts. The title and the description are `meta.title` and
  `meta.description`; the profile (`src/page/profile.page.ts`) takes its skills from the words in bold. Google ignores a
  list of keywords, so there is none: the words people look for go in the texts.

## Commits

Commit messages follow [Conventional Commits](https://www.conventionalcommits.org/), such as
`fix(map): Keep the label inside its box`. Before each commit the hooks format the staged files with Prettier, then
check them and the message; the CI runs `npm run verify` and the end-to-end tests on every push to `main` and on every
pull request.

## Release and rollback

Every push to `main` that passes the checks and the end-to-end tests goes to GitHub Pages: the CI publishes the same
files it has checked, then runs the `@smoke` tests on the published site ([ADR 0007](docs/adr/0007-github-pages.md)).

To go back, revert the commit and push: the older version goes through the same checks, and is online a few minutes
later.

The address of the site is written in two places, which must agree: `SITE_URL` in `src/constants/links.constants.ts`,
and the custom domain in the settings of GitHub Pages.
