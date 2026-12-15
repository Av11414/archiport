"""Build the print portfolio (US Letter landscape) from the website's own assets.

    python3 _print/build.py          -> _print/portfolio.html
    node _print/pdf.js               -> _print/Arav-Jivani-Portfolio.pdf

Drawings are the site's vector SVGs, inlined so they print as vector.
"""
import os, re, html

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, '_print', 'portfolio.html')


def svg(name, cls=''):
    """Inline one of the site's drawings, made safe to sit beside the others."""
    s = open(os.path.join(ROOT, 'assets', 'svg', name + '.svg')).read()
    s = re.sub(r'<\?xml[^>]*>', '', s)
    s = s.replace('<svg ', '<svg preserveAspectRatio="xMidYMid meet" ', 1)
    if cls:
        s = re.sub(r'class="([^"]*)"', lambda m: 'class="%s %s"' % (m.group(1), cls), s, count=1)
    return s


IMG = os.path.join(ROOT, '_print', 'img')
CROP = {  # board plates: keep the drawing, drop the sheet caption
    'images/plates/meditation-02.webp': (110, 240, 1890, 1080),
    'images/plates/meditation-05.webp': (110, 240, 1890, 1060),
    'images/plates/garden-02.webp': (110, 130, 1890, 1180),
}


def jpg(path):
    """A print copy of a site image: JPEG, at most 2400 px, plates cropped."""
    from PIL import Image
    os.makedirs(IMG, exist_ok=True)
    out = os.path.join(IMG, os.path.basename(path).rsplit('.', 1)[0] + '.jpg')
    if not os.path.exists(out) or os.path.getmtime(out) < os.path.getmtime(os.path.join(ROOT, path)):
        im = Image.open(os.path.join(ROOT, path)).convert('RGB')
        if path in CROP: im = im.crop(CROP[path])
        im.thumbnail((2400, 2400), Image.LANCZOS)
        im.save(out, 'JPEG', quality=84, optimize=True, progressive=True)
    return 'img/' + os.path.basename(out)


def img(path, alt, cls='', pos=''):
    style = ' style="object-position:%s"' % pos if pos else ''
    return '<img class="%s" src="%s" alt="%s"%s>' % (cls, jpg(path), html.escape(alt), style)


def plate(path, alt):
    """One of the board plates, cropped to its drawing."""
    return '<div class="plate">%s</div>' % img(path, alt)


def foot_op(project, n):
    return '<footer class="pf"><span>%s</span><span class="pn">%02d</span></footer>' % (project, n)


def foot(project, n):
    return '<footer class="pf"><span>Arav Jivani &nbsp;&middot;&nbsp; Architecture Portfolio 2026</span><span>%s</span><span class="pn">%02d</span></footer>' % (project, n)


def cap(n, text):
    return '<p class="cap"><b>%s</b>%s</p>' % (n, text)


pages = []
P = pages.append

# ── 01 cover
P('''<section class="page cover">
  <div class="cv-l">
    <p class="k">Portfolio &nbsp;&middot;&nbsp; Selected work 2025&ndash;2026</p>
    <h1>Arav<br>Jivani</h1>
    <p class="cv-sub">Architecture</p>
    <div class="cv-b">
      <p>B.F.A. Architecture, Savannah College of Art and Design<br>Expected Spring 2028</p>
      <p>aravjivani@gmail.com &nbsp;&middot;&nbsp; 678-603-8812<br>arav-jivani.com &nbsp;&middot;&nbsp; linkedin.com/in/arav-jivani</p>
    </div>
  </div>
  <div class="cv-r">%s</div>
</section>''' % img('images/bay/exterior.webp', 'Bay Square from the corner of Bay Street and MLK'))

# ── 02 profile, contents, software
P('''<section class="page intro">
  <div class="in-l">
    <p class="k">Profile</p>
    <p class="statement">I design buildings to impact people&rsquo;s lives positively, mentally and physically.</p>
    <p class="body">My work aims to take you out of a world of stimulation, stress and pressure, to live within yourself in peace and harmony. Each project here starts from how a person feels in a space: where they choose to stand, how close they sit to others, and how light moves through the day.</p>
    <div class="sw">
      <p class="k">Software</p>
      <p class="sw-l">Revit&nbsp;&nbsp;&middot;&nbsp; Rhino&nbsp;&nbsp;&middot;&nbsp; Dynamo&nbsp;&nbsp;&middot;&nbsp; Blender&nbsp;&nbsp;&middot;&nbsp; Lumion&nbsp;&nbsp;&middot;&nbsp; Veras&nbsp;&nbsp;&middot;&nbsp; Adobe Photoshop, Illustrator, InDesign</p>
      <p class="k" style="margin-top:14px">Skills</p>
      <p class="sw-s">Plans, sections and elevations&nbsp;&middot; Concept development and spatial sequencing&nbsp;&middot; Massing and solar studies&nbsp;&middot; Site observation and analysis&nbsp;&middot; Schematic structural design&nbsp;&middot; Rendering and visualization&nbsp;&middot; 3D printing and physical models&nbsp;&middot; Presentation boards</p>
    </div>
  </div>
  <div class="in-r">
    <p class="k">Contents</p>
    <ol class="toc">
      <li><span class="n">01</span><span class="t">Bay Square</span><span class="m">Savannah, GA &nbsp;&middot;&nbsp; ARCH 310 studio &nbsp;&middot;&nbsp; Fall 2026</span><span class="p">03</span></li>
      <li><span class="n">02</span><span class="t">The House of Meditation</span><span class="m">Tokyo &nbsp;&middot;&nbsp; Personal project &nbsp;&middot;&nbsp; 2025&ndash;26</span><span class="p">12</span></li>
      <li><span class="n">03</span><span class="t">O1</span><span class="m">Kampala &nbsp;&middot;&nbsp; Built &nbsp;&middot;&nbsp; Aug 2026</span><span class="p">16</span></li>
      <li><span class="n">04</span><span class="t">Garden Intellectual Space</span><span class="m">Kampala &nbsp;&middot;&nbsp; Proposal &nbsp;&middot;&nbsp; 2026</span><span class="p">19</span></li>
    </ol>
  </div>
  %s
</section>''' % foot('Profile', 2))

# ── Bay Square ─────────────────────────────────────────────────
BS = 'Bay Square'
P('''<section class="page opener bay">
  <div class="op-img">%s</div>
  <div class="op-t">
    <div><p class="k num">01</p><h2>Bay Square</h2><p class="lede">Come alone, and leave as part of Savannah.</p></div>
    <dl class="facts"><dt>Location</dt><dd>502 W Bay St, Savannah, GA</dd><dt>Program</dt><dd>Public square, 306-seat theatre, green roof</dd><dt>Course</dt><dd>ARCH 310, SCAD, Fall 2026</dd><dt>Tools</dt><dd>Revit, Dynamo, Rhino, Blender, Lumion, Photoshop</dd></dl>
    <p class="body">Three levels, each shaped around a state of mind and arranged by proxemics, the distances people keep from each other. On the green roof you are alone with yourself above the city. At street level the square draws strangers into one shared room. Down in the theatre you become part of a larger community, all there for the same thing you are.</p>
  </div>
  %s
</section>''' % (img('images/bay/lobby.webp', 'Bay Square, the lobby'), foot_op(BS, 3)))

P('''<section class="page">
  <header class="ph"><p class="k">01 &nbsp;&middot;&nbsp; Observe</p><h3>Where do people choose to be?</h3></header>
  <div class="full">%s</div>
  <div class="row3">
    <p class="body">Five evenings after 5:30pm, 14&ndash;18 September, mapping where people stopped on River Street, what they did and how they moved. Behavioural mapping by zone, from the water back to the shops.</p>
    <div class="stat"><span class="big">66%%</span><span>of everyone who stayed was under the trees, 45&ndash;71 ft from the water</span></div>
    <div class="zones"><p><b>4.3</b>Zone A &middot; quay edge</p><p><b>7.3</b>Zone B &middot; mid plaza</p><p><b>22.7</b>Zone C &middot; tree line</p><p class="z-n">people staying, average evening</p></div>
  </div>
  %s
</section>''' % (img('images/bay/river.webp', 'River Street heat map'), foot(BS, 4)))

P('''<section class="page split site">
  <div class="sp-img">%s</div>
  <div class="sp-t">
    <header class="ph"><p class="k">02 &nbsp;&middot;&nbsp; Read the site</p><h3>One corner, three roads.</h3></header>
    <p class="body">502 W Bay St sits where Bay Street, MLK Jr Blvd and Indian Street meet: a corner of fast traffic with students and tourists passing on foot along Indian Street. The site study traced pedestrian movement, obstructed edges at the gas station, and the sun across a day on 1 October.</p>
    <p class="body">Sunrise in the east at 7:18 am, solar noon at 1:14 pm, sunset in the west at 7:09 pm. The square opens to the south light and to the foot traffic.</p>
    %s
  </div>
  %s
</section>''' % (img('images/bay/site.webp', 'Site map'), cap('Fig.', 'Indian Street &middot; pedestrian movement and sun study &middot; 01 Oct 2026'), foot(BS, 5)))

P('''<section class="page massing">
  <div class="ms-t">
    <header class="ph"><p class="k">03 &nbsp;&middot;&nbsp; Massing</p><h3>From one block to three states of mind.</h3></header>
    <p class="body">Three massing iterations tested how the square, the theatre and the roof stack on a small corner lot.</p>
    <p class="body">The final massing lifts the roof garden over a glazed street level and sinks the theatre below ground, so each level holds one state of mind: alone, among strangers, together.</p>
  </div>
  <div class="mass">
    <figure>%s%s</figure><figure>%s%s</figure><figure>%s%s</figure><figure class="final">%s%s</figure>
  </div>
  %s
</section>''' % (svg('bs-mass-a'), cap('A', 'First iteration'), svg('bs-mass-b'), cap('B', 'Second iteration'), svg('bs-mass-c'), cap('C', 'Third iteration'), svg('bs-mass-final'), cap('Final', 'Roof, square, theatre'), foot(BS, 6)))

P('''<section class="page">
  <header class="ph"><p class="k">04 &nbsp;&middot;&nbsp; Plans</p><h3>Three levels, three distances.</h3></header>
  <div class="plans3">
    <figure>%s%s</figure><figure>%s%s</figure><figure>%s%s</figure>
  </div>
  <div class="row3 tight">
    <p class="small">Green roof. Open lawn under five circular apertures. People spread out, far apart: public distance.</p>
    <p class="small">Street level. Concession stand opening onto Bay St, round planters with seating under the apertures, a stair down along the west wall. Main entry on MLK.</p>
    <p class="small">Theatre, 21 ft below ground. 306 seats on curved rows. A second exit stair rises to a glass box on the Bay St plaza.</p>
  </div>
  %s
</section>''' % (svg('bs-plan-roof'), cap('Fig.', 'Roof plan'), svg('bs-plan-ground'), cap('Fig.', 'Ground floor plan'), svg('bs-plan-theatre'), cap('Fig.', 'Theatre plan, &minus;21&prime;-11&Prime;'), foot(BS, 7)))

P('''<section class="page">
  <header class="ph"><p class="k">05 &nbsp;&middot;&nbsp; Sections</p><h3>Light down, people down.</h3></header>
  <figure class="sec">%s%s</figure>
  <figure class="sec">%s%s</figure>
  %s
</section>''' % (svg('bs-section-a'), cap('Section A', 'North&ndash;south. Light from the roof apertures reaches the lobby; the theatre is 21&prime;-11&Prime; below the street. Voice and reflection, sightlines and field of vision, daylight.'),
                 svg('bs-section-b'), cap('Section B', 'East&ndash;west, through the elevator that runs from the theatre to the roof.'), foot(BS, 8)))

P('''<section class="page split rev">
  <div class="sp-t">
    <header class="ph"><p class="k">06 &nbsp;&middot;&nbsp; Axonometric</p><h3>The building in one drawing.</h3></header>
    <p class="body">The roof garden, the glazed square and the theatre below, stacked on the corner. The five apertures pass daylight from the roof down into the lobby, and the stair and elevator tie the three levels into one walk: down from the street, or up to the roof.</p>
  </div>
  <figure class="sp-dw">%s</figure>
  %s
</section>''' % (svg('bs-axo'), foot(BS, 9)))

P('''<section class="page">
  <header class="ph"><p class="k">07 &nbsp;&middot;&nbsp; Interiors</p><h3>Alone above the city, together below it.</h3></header>
  <div class="ps">
    <figure>%s%s</figure>
    <figure>%s%s</figure>
  </div>
  %s
</section>''' % (img('images/bay/roof.webp', 'Roof'), cap('Roof', 'People spread out across the grass, far apart. Five apertures light the square below.'),
                 img('images/bay/theatre.webp', 'Theatre'), cap('Theatre', 'Everyone close together, facing the same stage, 21 ft below the street.'), foot(BS, 10)))

P('''<section class="page">
  <header class="ph"><p class="k">08 &nbsp;&middot;&nbsp; Physical model</p><h3>Tested by hand.</h3></header>
  <div class="models">%s</div>
  %s
</section>''' % (''.join('<figure>%s%s</figure>' % (img('images/bay/model-%d.webp' % i, 'Model'), cap('%02d' % i, t)) for i, t in enumerate(
    ['Lobby at eye height', 'Roof, with the five apertures', 'Ground floor: planters and seats', 'Theatre: the curved rows', 'Theatre ceiling: wood slats', 'Light study: louvred apertures'], 1)), foot(BS, 11)))

# ── The House of Meditation ────────────────────────────────────
HM = 'The House of Meditation'
P('''<section class="page opener med">
  <div class="op-img">%s</div>
  <div class="op-t">
    <div><p class="k num">02</p><h2>The House of Meditation</h2><p class="lede">One chamber, one opening in the roof. The moving sun is the material.</p></div>
    <dl class="facts"><dt>Location</dt><dd>Tokyo, Japan</dd><dt>Program</dt><dd>Conceptual retreat</dd><dt>Year</dt><dd>2025&ndash;26, personal project</dd><dt>Tools</dt><dd>Revit, Photoshop, Blender</dd></dl>
    <p class="body">A compact retreat defined by compression, vertical release and controlled light. The sequence is compressed on purpose: a low recess carved out of the base, seven-foot rooms, narrow stairs, and then one room fifteen feet tall. Nothing in the chamber moves except the light.</p>
  </div>
  %s
</section>''' % (img('images/meditation-slide-05.webp', 'The House of Meditation, approach'), foot_op(HM, 12)))

P('''<section class="page">
  <header class="ph"><p class="k">Plan and section</p><h3>Compression, then release.</h3></header>
  <div class="row" style="--a:1.354fr 2.048fr">
    <figure>%s%s</figure>
    <figure>%s%s</figure>
  </div>
  %s
</section>''' % (svg('med-plan'), cap('Plan, level 02', 'Light from the aperture on the chamber floor.'), svg('med-section'), cap('Section A', 'Looking north. Seven-foot rooms, then one chamber fifteen feet tall, lit from above.'), foot(HM, 13)))

P('''<section class="page">
  <header class="ph"><p class="k">Elevation and axonometric</p><h3>A black volume, carved at the base.</h3></header>
  <div class="stack">
    <figure>%s%s</figure>
    <figure>%s%s</figure>
  </div>
  %s
</section>''' % (svg('med-elev'), cap('South elevation', ''), plate('images/plates/meditation-02.webp', 'Axonometric'), cap('Axonometric', ''), foot(HM, 14)))

P('''<section class="page">
  <header class="ph"><p class="k">Interior and light</p><h3>Nothing moves but the light.</h3></header>
  <div class="lightp">
    <figure class="big">%s%s</figure>
    <div class="lp-r"><figure>%s%s</figure>
    <p class="body">At midsummer the sun stands 78&deg; high at solar noon and the disc of light lies almost directly under the opening. Through the day it comes down the west wall, crosses the floor between the benches, and climbs the east wall: the day is measured in light.</p></div>
  </div>
  %s
</section>''' % (img('images/renders/meditation-interior.webp', 'The chamber'), cap('The chamber', 'A single timber block, benches 1&prime;-2&Prime; off the floor, lit from the roof aperture.'),
                 plate('images/plates/meditation-05.webp', 'Solar study'), cap('Solar study', 'Summer solstice, Tokyo 35.7&deg;N. Sun path and the aperture light at noon.'), foot(HM, 15)))

# ── O1 ─────────────────────────────────────────────────────────
O1 = 'O1'
P('''<section class="page opener o1">
  <div class="op-img">%s</div>
  <div class="op-t">
    <div><p class="k num">03</p><h2>O1</h2><p class="lede">Sit down in the pit and the lawn arrives at eye level.</p></div>
    <dl class="facts"><dt>Location</dt><dd>Kampala, Uganda</dd><dt>Program</dt><dd>Sunken garden pit for a family home</dd><dt>Year</dt><dd>August 2026</dd><dt>Status</dt><dd>Built, with a local contractor and landscape designer</dd></dl>
    <p class="body">A place for gatherings, and for coffee alone in the morning. Designed and drawn for construction. Everything was sourced locally, and the brick ring was chosen to match the facade of the house. On the first day of site work I caught and corrected a depth error in my own section.</p>
    <div class="dims"><p><b>3&prime;-1&frac12;&Prime;</b>depth of the pit</p><p><b>1&prime;-6&Prime;</b>seat below the lawn</p><p><b>4016 mm</b>across the pebble floor</p></div>
  </div>
  %s
</section>''' % (img('images/o1-hero.webp', 'O1 built, at night'), foot_op(O1, 16)))

P('''<section class="page">
  <header class="ph"><p class="k">Plan and section</p><h3>Stand, and you look over the garden. Sit, and you are inside it.</h3></header>
  <div class="o1ps">
    <figure class="pl">%s%s</figure>
    <figure class="se">%s%s</figure>
  </div>
  %s
</section>''' % (svg('o1-plan'), cap('Plan', 'Four rings, in millimetres.'), svg('o1-section'), cap('Section A', 'Through the pit. Seated, your eye drops to roughly a foot above the grass: the lawn is level with you, all the way round.'), foot(O1, 17)))

P('''<section class="page">
  <header class="ph"><p class="k">From render to ground</p><h3>Intent, and the built pit.</h3></header>
  <div class="ps">
    <figure>%s%s</figure>
    <figure>%s%s</figure>
  </div>
  %s
</section>''' % (img('images/renders/o1-render.webp', 'Design render'), cap('Intent', 'The garden at maturity: friends on the ring seat, the planting grown dense around them.'),
                 img('images/o1-hero.webp', 'Built'), cap('Built', 'Kampala, 2026. Lit from the seat; the planting still young, closing in over the coming year.'), foot(O1, 18)))

# ── Garden Intellectual Space ──────────────────────────────────
GI = 'Garden Intellectual Space'
P('''<section class="page opener garden">
  <div class="op-img">%s</div>
  <div class="op-t">
    <div><p class="k num">04</p><h2>Garden Intellectual Space</h2><p class="lede">Eleven feet square. Four slots that let the morning in as bars.</p></div>
    <dl class="facts"><dt>Location</dt><dd>Kampala, Uganda</dd><dt>Program</dt><dd>Study pavilion</dd><dt>Status</dt><dd>Designed for construction, unbuilt</dd><dt>Year</dt><dd>2026</dd><dt>Size</dt><dd>11&prime;-0&Prime; square</dd></dl>
    <p class="body">A personal test: can I design for purpose? One small room, made to support working conditions and productivity, and to study how materials change an interior. Entered through a sliding glass door from a low deck, with four lounge chairs set around a sunken planter.</p>
  </div>
  %s
</section>''' % (img('images/garden-hero.webp', 'Garden Intellectual Space'), foot_op(GI, 19)))

P('''<section class="page">
  <header class="ph"><p class="k">Plan and elevations</p><h3>Eleven feet, four slots, one oculus.</h3></header>
  <div class="gpe">
    <figure class="gp">%s%s</figure>
    <div class="ge"><figure>%s%s</figure><figure>%s%s</figure></div>
  </div>
  %s
</section>''' % (svg('garden-plan'), cap('Plan', 'Four chairs around the sunken planter; the east wall cut into four tall slots.'), svg('garden-south'), cap('South elevation', ''), svg('garden-east'), cap('East elevation', 'Four slots, seven feet high: at sunrise the light runs across the whole floor.'), foot(GI, 20)))

P('''<section class="page">
  <header class="ph"><p class="k">From line drawing to room</p><h3>Timber inside, light from above and the east.</h3></header>
  <div class="tri">
    <figure>%s%s</figure>
    <figure>%s%s</figure>
    <figure>%s%s</figure>
  </div>
  %s
</section>''' % (plate('images/plates/garden-02.webp', 'Axonometric'), cap('Axonometric', ''), img('images/garden/wire.webp', 'Wireframe'), cap('Wireframe', 'Interior perspective'),
                 img('images/garden/render.webp', 'Render'), cap('Render', 'Developed from the wireframe, Veras AI-assisted'), foot(GI, 21)))

# ── back
P('''<section class="page back">
  <div>
    <h2>Arav Jivani</h2>
    <p class="body">B.F.A. Architecture, Savannah College of Art and Design, expected Spring 2028</p>
    <p class="contact">aravjivani@gmail.com<br>678-603-8812<br>arav-jivani.com<br>linkedin.com/in/arav-jivani</p>
    <p class="k">Full projects, with interactive drawings, at arav-jivani.com</p>
  </div>
</section>''')

CSS = open(os.path.join(ROOT, '_print', 'print.css')).read()
doc = '''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>Arav Jivani — Architecture Portfolio</title>
<style>%s</style></head><body>
%s
</body></html>''' % (CSS, '\n'.join(pages))
open(OUT, 'w').write(doc)
print('wrote', OUT, len(pages), 'pages')
