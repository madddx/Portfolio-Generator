# Generate It! — the portfolio website generator

Visitors fill in a form, pick a style and a colour mode, and download a ready-to-publish portfolio site. The site comes with its own
`admin.html`, so they can edit it later without coming back. **You** add a new theme by dropping one folder into `themes/`.

Everything runs in the browser. There is no server, database or account.

![The welcome page](docs/img/landing.jpg)

**Contents:** [1. Put it online](#1-put-it-online-with-vercel) · [2. What visitors do](#2-what-your-visitors-do) · [3. Change theme later](#3-changing-the-theme-of-a-site-you-already-made) · [4. The themes](#4-the-themes) · [5. Ship a new theme](#5-ship-a-new-theme-the-weekly-routine) · [6. 3D and interactive themes](#6-3d-and-interactive-themes) · [7. Repo layout](#7-repo-layout) · [Troubleshooting](#troubleshooting-windows)

![How it fits together](docs/img/diagram-flow.png)

## 1. Put it online with Vercel

About ten minutes. You need a free [GitHub](https://github.com) account and a free [Vercel](https://vercel.com) account.

1. **Extract the zip.** On Windows, right-click the `.zip` → **Properties** → tick **Unblock** → **OK**, then **Extract All**.
2. **Upload the folder to a new GitHub repository.** On github.com choose **New repository**, then **uploading an existing file**, and drag in the *contents* of the extracted folder (`package.json`, `build.mjs`, `themes/`, `src/` and so on). Do not upload `node_modules`.
3. **Import it in Vercel.** **Add New… → Project** → choose the repository → **Deploy**. Change nothing: `vercel.json` already sets the build command (`npm run build`) and the output folder (`dist`).
4. Open the address Vercel gives you. Visitors land on the welcome page (`index.html`) and press **Start generating** to reach the generator (`generate.html`). Your own domain goes under **Settings → Domains**.

No GitHub? Run `npm install` then `npm run build` on your computer and drag the **`dist`** folder onto vercel.com/new. New themes then need another build and upload.

## 2. What your visitors do

**Step 1. Tell us about you.** Name, headline, photo, contact links, about text, experience, projects, skills, education and more. Every section can be left empty or hidden. The preview on the right updates as they type, and a draft is kept in their browser.

![Filling in the form with a live preview](docs/img/generator-you.jpg)

Lists (projects, jobs, skills…) have up and down arrows, remove with undo, and photo upload that shrinks images automatically.

![Adding projects](docs/img/generator-projects.jpg)

**Step 2. Pick a style.** Every style has light and dark, an accent-colour picker and a reorder/hide list for sections. The preview switches instantly, and Phone shows the mobile layout.

![Choosing a style](docs/img/generator-style.jpg)

**Step 3. Download.** The generator checks for missing basics, then downloads a zip.

![The download step](docs/img/generator-download.jpg)

**What is in the zip**

| File | Purpose |
| --- | --- |
| `index.html` | The site. Reads `portfolio-data.js` and renders it. |
| `admin.html` | Editor with live preview. Saves by downloading a new `portfolio-data.js`. |
| `portfolio-data.js` | All content, settings and photos (images are resized and stored inline). |
| `css/`, `js/` | Shared layout, the renderer, every theme that existed at download time, and the scripts of the 3D themes. |
| `README.txt` | Plain instructions for the visitor, including the Windows Unblock tip. |

Works from `file://` too, because the data is a script file and not a `fetch`ed JSON. To publish, put the folder on any static host (Netlify Drop, Vercel, GitHub Pages…).

**Editing later.** Open `admin.html`. It is the same editor with the site's own content loaded. **Save** downloads a new `portfolio-data.js`; replace the old one on the host. The admin page cannot change a live site by itself, so it is safe to leave published.

![The admin page](docs/img/admin.jpg)

## 3. Changing the theme of a site you already made

Visitors never lose their work when you launch new themes.

1. Open your generator website.
2. **Project → Open my site (.zip)…**, or the *Upload it to change the style* button on the first step, and choose the zip they downloaded earlier. A lone `portfolio-data.js` also works.
3. Their content and photos load and the **Design** step opens with every current theme.
4. Pick a theme, check the preview, **Download website**, and publish the new folder in place of the old one.

Words, photos, section order and colours are kept.

![The Project menu](docs/img/generator-menu.png)

## 4. The themes

16 themes, each in light and dark. The three newest carry a **New** badge for 30 days. Compare them all side by side on `/gallery.html` of your live site. Themes marked **3D** also move: see section 6.

![All themes, light](docs/img/themes-light.jpg)

![All themes, dark](docs/img/themes-dark.jpg)

| Theme | Light | Dark |
| --- | --- | --- |
| **Deck** (3D)<br>Sections are sheets in a 3D stack. Scroll and each one folds back while the next tilts up into place.<br>`themes/deck/` | ![Deck light](docs/img/themes/deck-light.jpg) | ![Deck dark](docs/img/themes/deck-dark.jpg) |
| **Orbit** (3D)<br>A planet-and-rings hero that tilts with your cursor, and projects on a 3D carousel you can drag.<br>`themes/orbit/` | ![Orbit light](docs/img/themes/orbit-light.jpg) | ![Orbit dark](docs/img/themes/orbit-dark.jpg) |
| **Flux** (motion)<br>A kinetic poster: floating panes built from your own content, letters that light up near the cursor, sections that slide in.<br>`themes/flux/` | ![Flux light](docs/img/themes/flux-light.jpg) | ![Flux dark](docs/img/themes/flux-dark.jpg) |
| **Signal**<br>The look of Madhesh's own portfolio: navy with cyan and green glow, a grid backdrop and a profile card with a gradient edge.<br>`themes/signal/` | ![Signal light](docs/img/themes/signal-light.jpg) | ![Signal dark](docs/img/themes/signal-dark.jpg) |
| **Rail**<br>A fixed profile sidebar on the left while the sections scroll past on the right.<br>`themes/rail/` | ![Rail light](docs/img/themes/rail-light.jpg) | ![Rail dark](docs/img/themes/rail-dark.jpg) |
| **Prism** (3D)<br>Glass panes floating in 3D. The scene follows your cursor, the photo and cards tilt toward you.<br>`themes/prism/` | ![Prism light](docs/img/themes/prism-light.jpg) | ![Prism dark](docs/img/themes/prism-dark.jpg) |
| **Cinema**<br>A film title sequence. A full-screen opening still, credit-style headings and projects that scroll sideways like a film strip.<br>`themes/cinema/` | ![Cinema light](docs/img/themes/cinema-light.jpg) | ![Cinema dark](docs/img/themes/cinema-dark.jpg) |
| **Bento**<br>A grid of colourful tiles in different sizes with a floating pill menu. Feels like a dashboard made just for you.<br>`themes/bento/` | ![Bento light](docs/img/themes/bento-light.jpg) | ![Bento dark](docs/img/themes/bento-dark.jpg) |
| **Swiss**<br>A modernist poster. Giant black headlines, hard rules and one red circle that ties it all together.<br>`themes/swiss/` | ![Swiss light](docs/img/themes/swiss-light.jpg) | ![Swiss dark](docs/img/themes/swiss-dark.jpg) |
| **Blueprint**<br>Drafting-sheet precision. Graph-paper background, ruled cards and every title drawn like a dimension line.<br>`themes/blueprint/` | ![Blueprint light](docs/img/themes/blueprint-light.jpg) | ![Blueprint dark](docs/img/themes/blueprint-dark.jpg) |
| **Slate**<br>Clean and professional. Each section is a tidy panel on a soft grey page, like a well-kept profile.<br>`themes/slate/` | ![Slate light](docs/img/themes/slate-light.jpg) | ![Slate dark](docs/img/themes/slate-dark.jpg) |
| **Aurora**<br>Glowing, technical and dark-first. A grid of light behind a rounded profile card.<br>`themes/aurora/` | ![Aurora light](docs/img/themes/aurora-light.jpg) | ![Aurora dark](docs/img/themes/aurora-dark.jpg) |
| **Folio**<br>Quiet and typographic. Your name stays pinned on the left while the work scrolls past.<br>`themes/folio/` | ![Folio light](docs/img/themes/folio-light.jpg) | ![Folio dark](docs/img/themes/folio-dark.jpg) |
| **Brutal**<br>Thick outlines, hard shadows and flat colour. Loud on purpose.<br>`themes/brutal/` | ![Brutal light](docs/img/themes/brutal-light.jpg) | ![Brutal dark](docs/img/themes/brutal-dark.jpg) |
| **Bloom**<br>Soft, round and friendly. Pastel surfaces with a centred introduction.<br>`themes/bloom/` | ![Bloom light](docs/img/themes/bloom-light.jpg) | ![Bloom dark](docs/img/themes/bloom-dark.jpg) |
| **Terminal**<br>Everything in monospace, each section a shell window. For people who live in the console.<br>`themes/terminal/` | ![Terminal light](docs/img/themes/terminal-light.jpg) | ![Terminal dark](docs/img/themes/terminal-dark.jpg) |

![The theme gallery page](docs/img/gallery.jpg)

## 5. Ship a new theme (the weekly routine)

All themes live in **`themes/`**, one folder each.

![A theme is one folder](docs/img/diagram-theme-folder.png)

**Add a theme:** put its folder in `themes/` and upload it to GitHub. Vercel rebuilds by itself and the theme appears in the generator, the gallery and the welcome page a minute later. No code changes.

**Remove a theme:** delete its folder. It disappears after the next deploy. Sites people already downloaded keep working and keep their style.

Making the theme on your computer:

```bash
npm install
npm run new-theme -- sunrise "Sunrise"     # creates themes/sunrise/ from the template (add  --from slate  to start from an existing one)
npm run dev                                # rebuilds on every save; keep dist/gallery.html open and refresh
npm run check-themes                       # contrast, both modes, scoping, theme.js rules. Must pass
```

1. Edit `theme.css` (the look), `theme.json` (name, one-line blurb, fonts, accent, **release date**) and `thumb.svg` (the small picture on the theme cards).
2. Set `"released"` to the launch date. Themes are listed newest first and the 3 newest get the **New** badge.
3. Upload the folder.

**A theme that fails the check fails the deploy, and the old version stays live.** Nothing broken reaches visitors; read the Vercel build log.

How the sync works: `npm run build` runs the checks, then writes `dist/themes/index.json` (every theme with its CSS and script). The hosted generator downloads that file when it opens, so it always shows exactly what is in `themes/`. If the download fails, or the file is opened from disk, it falls back to the themes built into the page.

## 6. 3D and interactive themes

A theme folder may also contain **`theme.js`**. It adds behaviour that CSS cannot do: tilt toward the cursor, scroll-driven 3D, a draggable carousel. Prism, Deck, Orbit and Flux are the examples to copy.

```js
PFThemes.register('sunrise', function (ctx) {
  if (ctx.reduceMotion) return null;            // required: people who turn motion off get a still page
  function onMove(e) { ctx.root.style.setProperty('--px', e.clientX / innerWidth); }   // CSS reads the variable
  document.addEventListener('pointermove', onMove, { passive: true });
  return function stop() { document.removeEventListener('pointermove', onMove); };      // called when the theme is switched
});
```

How it works: the script only sets CSS variables or inline styles; `theme.css` decides what they look like. Look elements up when you need them (the page is re-rendered when content changes) or use event delegation on `document`.
Rules enforced by `npm run check-themes`: it must call `PFThemes.register('<folder name>', …)`, respect `ctx.reduceMotion`, stay under 30 KB, and must not use network calls, `eval`, storage or cookies, external URLs or `innerHTML`. Scripts travel inside the generator preview, the catalog and the downloaded zip automatically.

## 7. Repo layout

```
themes/          ONE FOLDER PER THEME  (theme.json, theme.css, thumb.svg, optional theme.js). The only place you add or remove themes
src/site/        the generated website (index.html, renderer, base.css)
src/editor/      the editor used by BOTH the generator and the admin page, plus preview and UI css
src/generator/   generator shell (zip export, import, drafts), theme catalog loader, sample content
src/admin/       admin shell (load / save / drafts)
src/gallery/     the theme gallery page
src/landing/     the welcome page (live demo cycling through the themes)
src/brand/       favicon (SVG + PNG). Replace these to change the icon; the tab title is in each page's <title>
tools/           new-theme scaffold, theme checker, dev watcher, docs-shots (regenerates the pictures in this README: `npm run build && node tools/docs-shots.mjs`)
build.mjs        checks themes, then writes dist/ (index.html, generate.html, gallery.html, themes/index.json, icons)
vercel.json      tells Vercel how to build and serve
test/            end-to-end, mobile, gallery, catalog, landing and interactive tests (node test/<name>.mjs)
docs/img/        the pictures used here
```

Because the editor is shared, a new field added in `src/editor/editor.js` appears in the generator and in every admin page at once.

## Add a section

1. `SECTIONS` in `src/site/js/schema.js`, and the empty value in `emptyData()`.
2. A builder in `BUILD` and a filter in `FILTER` in `src/site/js/renderer.js`.
3. A panel in `PANELS` and `CONTENT` in `src/editor/editor.js`.

## Troubleshooting (Windows)

- **Zip won't extract, or "Windows found that this file is potentially harmful":** Windows marks downloads as untrusted.
  Right-click the `.zip` → **Properties** → tick **Unblock** → **OK**, then extract again. Use **Extract All**, not drag-out.
- **Never double-click `portfolio-data.js`.** Windows tries to run `.js` files as programs. It is only content.
  Open `index.html` (the site) or `admin.html` (the editor) instead. Right-click → Properties → Unblock also works for a freshly saved data file.
- Still stuck? Extract with [7-Zip](https://www.7-zip.org).

## Notes

- Updating a site means replacing `portfolio-data.js`. The admin page can't change a live site by itself, so it is safe to leave published.
- Fonts come from Google Fonts and icons from Font Awesome 6.5 on cdnjs.
- Tests need Playwright (globally installed), plus the `@fontsource/*` and Font Awesome devDependencies to serve fonts offline. Vercel skips those.
- A client's own admin page only knows the themes in their zip. To get newer ones they re-open their zip in the generator (section 3).
