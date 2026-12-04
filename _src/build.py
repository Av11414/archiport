"""Stamp the shared head / nav / footer into each page.
Source pages live next to this file; output goes to the repo root."""
import re, os, sys
SRC = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.dirname(SRC)
V = '20261204'

def mark(cls='', tag='span', track=False):
    t = ' data-track' if track else ''
    return ('<span class="mark %s"%s aria-hidden="true"><span class="mark-face">Arav Jivani</span>'
            '<span class="mark-refl">Arav Jivani</span></span>') % (cls, t)

def head(title, desc, theme, css_extra='', og_img='images/bay/exterior-sm.webp', page=''):
    extra = ''.join('<link rel="stylesheet" href="assets/css/%s.css?v=%s">' % (c, V) for c in css_extra.split() if c)
    return f'''<!DOCTYPE html>
<html lang="en" class="no-js">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta name="author" content="Arav Jivani">
<meta name="theme-color" content="{theme}">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:type" content="website">
<meta property="og:url" content="https://arav-jivani.com/{page}">
<meta property="og:image" content="https://arav-jivani.com/{og_img}">
<meta name="twitter:card" content="summary_large_image">
<link rel="canonical" href="https://arav-jivani.com/{page}">
<link rel="icon" href="assets/favicon.svg" type="image/svg+xml">
<link rel="preload" href="assets/fonts/courier-prime-400.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="assets/fonts/fira-code.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="assets/css/site.css?v={V}">{extra}
<script>(function(d){{d.className=d.className.replace('no-js','js')+(matchMedia('(prefers-reduced-motion: reduce)').matches?' rm':'')}})(document.documentElement)</script>
</head>'''

LINKS = [('portfolio.html', 'Work'), ('monolith.html', 'Monolith'), ('about.html', 'About'), ('resume.html', 'Resume')]

def nav(cur, progress=False):
    li = ''.join('<li><a href="%s"%s>%s</a></li>' % (h, ' aria-current="page"' if h == cur else '', t) for h, t in LINKS)
    mli = ''.join('<a href="%s">%s</a>' % (h, t) for h, t in [('index.html', 'Index')] + LINKS)
    return f'''<a class="skip" href="#main">Skip to content</a>
<div class="curtain" aria-hidden="true"></div>
{'<div class="progress" aria-hidden="true"></div>' if progress else ''}
<header class="nav">
  <a href="index.html" aria-label="Arav Jivani, home">{mark()}</a>
  <nav aria-label="Primary"><ul class="nav-links">{li}<li><a href="mailto:aravjivani@gmail.com">Contact</a></li></ul></nav>
  <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="menu">Menu</button>
</header>
<div class="menu" id="menu">{mli}<a href="mailto:aravjivani@gmail.com">Contact</a><p class="label">Instagram &nbsp;<a style="display:inline;font-size:inherit" href="https://www.instagram.com/monolithbyarav/" target="_blank" rel="noopener">@monolithbyarav</a></p></div>'''

FOOT = f'''<footer class="foot">
  <div class="wrap">
    <div class="foot-grid">
      <div><a href="index.html" aria-label="Arav Jivani, home">{mark()}</a></div>
      <div><p class="label">Work</p><ul><li><a href="baysquare.html">Bay Square</a></li><li><a href="meditation.html">The House of Meditation</a></li><li><a href="o1.html">O1</a></li><li><a href="garden.html">Garden Intellectual Space</a></li></ul></div>
      <div><p class="label">Contact</p><ul><li><a href="mailto:aravjivani@gmail.com">aravjivani@gmail.com</a></li><li><a href="https://www.instagram.com/monolithbyarav/" target="_blank" rel="noopener">Instagram &nbsp;@monolithbyarav</a></li><li><a href="https://www.linkedin.com/in/arav-jivani/" target="_blank" rel="noopener">LinkedIn</a></li><li><a href="resume.html">Resume</a></li></ul></div>
    </div>
    <div class="foot-base"><span class="label">B.F.A. Architecture, SCAD &nbsp;&middot;&nbsp; Savannah, Georgia</span><span class="label">&copy; 2026 Arav Jivani</span></div>
  </div>
</footer>'''

def scripts(extra=''):
    s = ''.join('<script src="assets/vendor/%s" defer></script>' % f for f in ('gsap.min.js', 'ScrollTrigger.min.js', 'lenis.min.js'))
    s += '<script src="assets/js/site.js?v=%s" defer></script>' % V
    for e in extra.split():
        s += '<script src="assets/js/%s.js?v=%s" defer></script>' % (e, V)
    return s

def build(name):
    src = open(os.path.join(SRC, name)).read()
    meta, body = src.split('\n---\n', 1)
    m = dict(l.split(':', 1) for l in meta.strip().splitlines())
    m = {k.strip(): v.strip() for k, v in m.items()}
    html = head(m['title'], m['desc'], m.get('theme', '#0a0a0b'), m.get('css', ''), m.get('og', 'images/bay/exterior-sm.webp'), name if name != 'index.html' else '')
    html += '\n<body class="%s">\n' % m.get('body', '')
    html += nav(m.get('nav', ''), m.get('progress') == '1') + '\n'
    html += body.replace('{{MARK_TRACK}}', mark('', track=True)).replace('{{MARK}}', mark())
    if m.get('foot', '1') == '1':
        html += '\n' + FOOT
    html += '\n' + scripts(m.get('js', '')) + '\n</body>\n</html>\n'
    open(os.path.join(OUT, name), 'w').write(html)
    print('built', name, len(html))

if __name__ == '__main__':
    names = sys.argv[1:] or [f for f in os.listdir(SRC) if f.endswith('.html')]
    for n in names: build(n)
