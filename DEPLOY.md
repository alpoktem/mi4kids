# Deploying the download site

The site lives in this `web-mi4kids/` folder:

```
web-mi4kids/
  index.html        page structure + English text
  css/style.css     all styles
  js/locales.js     Spanish & Turkish text (English lives in index.html)
  js/main.js        download links, GoatCounter events, language switcher
  assets/img/       logos, covers, icons (web-optimized)
```

The big PDFs are **not** committed — they're served from a GitHub **Release**, so the
repo stays small.

## 1. One-time edit: point the buttons at your repo

Open `web-mi4kids/js/main.js` and set the two lines near the top:

```js
const REPO = "your-username/monkey-island";   // ← your GitHub user/repo
const TAG  = "v1.2";                           // ← your release tag
```

Every download button builds its link as:
`https://github.com/<REPO>/releases/download/<TAG>/<filename>`

## Editing the text

- **English** — edit it directly in `index.html` (the visible text). It is written
  **once** here; there is no English copy anywhere else.
- **Spanish / Turkish** — edit `js/locales.js`. Each entry has a key (e.g. `p2syn`)
  that matches a `data-i18n="p2syn"` in `index.html`; you can use `<b>`, `<i>`, `<br>`.
- **The three book cards** (names + download-button labels) are plain HTML in
  `index.html`, not in the locale file.

Because `index.html` loads `css/style.css` and the `js/` files, open the page through a
local server to preview it, e.g. from `web-mi4kids/`:
`python3 -m http.server` then visit `http://localhost:8000`. (Opening `index.html`
straight from disk works in most browsers too.)

## 2. Upload the PDFs as a Release

Create a release tagged exactly `v1.2` (or whatever you put in `TAG`) and attach these
**six** files from `output/` as assets — keep the filenames exactly as they are.
The site's **"Read on screen"** buttons point at the small ~9 MB *lite* PDFs; the
**"Print-at-home booklet"** buttons point at the full-resolution booklets.

| Language | Read on screen (lite, ~9 MB) | Print booklet (full, ~38 MB) |
|----------|------------------------------|------------------------------|
| English  | `monkey_island_english_v1.2_lite.pdf` | `monkey_island_english_v1.2_booklet.pdf` |
| Spanish  | `isla_de_monos_spanish_v1.2_lite.pdf` | `isla_de_monos_spanish_v1.2_booklet.pdf` |
| Turkish  | `maymun_adasi_turkish_v1.2_lite.pdf`  | `maymun_adasi_turkish_v1.2_booklet.pdf` |

With the GitHub CLI (`gh`), from the project folder:

```bash
gh release create v1.2 \
  output/monkey_island_english_v1.2_lite.pdf \
  output/monkey_island_english_v1.2_booklet.pdf \
  output/isla_de_monos_spanish_v1.2_lite.pdf \
  output/isla_de_monos_spanish_v1.2_booklet.pdf \
  output/maymun_adasi_turkish_v1.2_lite.pdf \
  output/maymun_adasi_turkish_v1.2_booklet.pdf \
  --title "Books v1.2" --notes "English, Spanish & Turkish — lite reading PDF + print booklet."
```

Or just drag the six files onto the release page in the GitHub web UI.

> The full-resolution reading PDFs (`*_v1.2.pdf`, ~38 MB) aren't linked by the site, so
> you don't need to upload them. Add them to the release too if you'd like them available.
>
> To regenerate the lite PDFs: `python3 build_book.py book_en.yaml --dpi 150` (etc.) —
> or re-run the lite build script used here (150 dpi, quality 80, reading PDF only).

## 3. Turn on GitHub Pages

> ⚠️ GitHub Pages' simple **"Deploy from a branch"** only offers the repo **root** or a
> **`/docs`** folder — *not* a custom folder like `web-mi4kids`. So pick one of these:

**Option A — dedicated site repo (simplest).** Create a repo just for the site and put
the **contents** of `web-mi4kids/` at its root (so `index.html` is at the top). Then
**Settings → Pages → Source: Deploy from a branch → `main` / `/ (root)`**. Live at
`https://your-username.github.io/<repo>/`.

**Option B — keep it as a subfolder, deploy with an Action.** If this whole project is
the repo and you want to keep `web-mi4kids/` where it is, add
`.github/workflows/pages.yml`:

```yaml
name: Deploy site
on:
  push:
    branches: [main]
permissions:
  contents: read
  pages: write
  id-token: write
jobs:
  deploy:
    runs-on: ubuntu-latest
    environment: github-pages
    steps:
      - uses: actions/checkout@v4
      - uses: actions/upload-pages-artifact@v3
        with:
          path: web-mi4kids          # the folder to publish
      - id: deployment
        uses: actions/deploy-pages@v4
```

Then **Settings → Pages → Source: GitHub Actions**. Every push to `main` republishes.

## Later: adding Catalan

When the Catalan PDF + cover are ready:
1. Add the two Catalan PDFs to the release.
2. Make a web cover: `sips -s format jpeg -Z 760 --setProperty formatOptions 82 cover/catalan.png --out web-mi4kids/assets/img/cover_ca.jpg`
3. In `index.html`, swap the `#ca` "coming soon" card for a real one (copy an existing
   card, set `data-file` to the Catalan filenames, remove the `.soon` class and the seal),
   and add a Catalan block to `js/locales.js` plus a `CA` button to the `.langbar`.

## Updating to a new version

Bump `TAG` in `js/main.js`, create a release with that tag, attach the new PDFs. Done.
(If you also change the `_v1.2` in filenames, update each `data-file` in `index.html`.)
