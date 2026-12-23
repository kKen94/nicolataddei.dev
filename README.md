# nicolataddei.dev

![The first screen of the page: my name, what I do, my portrait and the places I have worked at](src/assets/preview.jpg)

My CV as a web page, in English and Italian: **[nicolataddei.dev](https://nicolataddei.dev)**. Most of it moves, because
a system is easier to understand when you can see it at work: pick a problem and watch how the design holds, or drag a
hole of the spare part and see its outline and its measure follow.

## How it is made

- **No framework.** TypeScript functions write the pages, Node.js runs them as they are, and what goes online is two
  static HTML files. The [reasons](docs/adr/0002-static-pages-without-a-framework.md) are written down, as for every
  other [decision](docs/adr/README.md).
- **Every drawing is code.** They are SVG written by functions and moved by CSS, with no picture and no animation
  library.
- **Light.** A first visit downloads about 260 kB, and almost nine tenths of them are the portrait and the font. Nothing
  comes from other sites, and nothing is counted or stored.
- **For everybody.** It can be read without JavaScript, with letters twice as large and in high contrast. It stands
  still for those who ask for less motion, and what the mouse can drag, the keyboard or a tap can move too.
- **Easy to find.** Search engines get a title, a description and a profile made of what the page shows. Lighthouse
  gives it 100 for performance, accessibility, best practices and SEO.
- **Checked.** The layers of the code, the texts of the two languages, the styles and the weight of the page have their
  tests; Chromium, Firefox, WebKit and an emulated iPhone try the result. What passes goes online by itself, and is
  tried once more there.

## Run it

Only Node.js 26 is needed (the exact version is in `.nvmrc`).

```sh
npm ci
npm start  # http://127.0.0.1:4320, built again at every change
```

[CONTRIBUTING.md](CONTRIBUTING.md) says how it is built, checked and published.

## Licence

The code is under the [MIT](LICENSE) licence: take what is useful to you. The texts about me, my portrait and the NT
monogram are not part of it, and all rights on them are reserved. The font is
[Mona Sans](https://github.com/github/mona-sans), under the SIL Open Font License, which is published with it.
