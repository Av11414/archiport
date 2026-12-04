# archiport

Architecture portfolio of Arav Jivani — https://arav-jivani.com

Static HTML, CSS and JS on GitHub Pages. No build step is needed to serve the site.

## Editing pages

Page sources live in `_src/`. Each file has a short header (title, description, theme,
stylesheet, scripts), then `---`, then the page body. The shared head, navigation,
Index overlay and footer are stamped in by:

```
python3 _src/build.py            # rebuild every page
python3 _src/build.py o1.html    # rebuild one
```

Edit the source, run the build, commit both. After changing CSS or JS, bump `V` in
`_src/build.py` so browsers fetch the new files.

## Layout

- `assets/css/site.css`, `assets/js/site.js`: shared system (type, steel wordmark, nav, Index, motion, drawing inspector, 3D viewer)
- `assets/css/bay.css`, `assets/js/baysquare.js`: Bay Square case study
- `assets/css/project.css`, `assets/js/project.js`: Meditation, O1, Garden (sun and eye-line simulations)
- `assets/css/home.css`, `assets/js/home.js`: home page
- `assets/css/pages.css`, `assets/js/pages.js`: Monolith, Work, About, Resume, 404
- `assets/svg/`: drawings, vector, one line-weight standard
- `studio310.html` redirects to `baysquare.html`
