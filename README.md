# Neon — Corporate Export & Import Homepage

A responsive corporate homepage for **Neon**, an international export and import business.
Built with plain HTML, CSS and JavaScript — no frameworks, no build step, no dependencies.

Submitted for the **Klanvision Full-Stack Developer Internship** assignment.

## Quick start

No installation required.

```bash
git clone https://github.com/YadavSuyash17/neon-export-import-homepage.git
cd neon-export-import-homepage
```

Open `index.html` in a browser, or serve it locally:

## What's in it

| | |
|---|---|
| **17 sections** | Every section the brief requires, in navigation order |
| **Fully responsive** | Tested at 390, 768, 1024, 1280 and 1600px — no horizontal overflow |
| **Scroll animations** | Replay in both directions, driven by `IntersectionObserver` |
| **Working form** | Real validation on five fields, inline errors, focus management |
| **Original artwork** | Six hand-drawn SVG illustrations, ~15 KB for the set |
| **Accessible** | WCAG AA contrast, keyboard navigable, screen-reader labelled |
| **No dependencies** | Zero npm packages, zero build tooling |

---

## Project structure

```
neon-export-import-homepage/
├── index.html              All 17 sections
├── css/
│   ├── style.css           Design tokens, layout, components
│   ├── theme.css           Editorial treatment and hover states
│   └── animations.css      Scroll animation engine
├── js/
│   └── main.js             Navigation, slideshow, animation, validation
├── assets/
│   └── images/             SVG illustrations (drop photos here to replace them)
├── favicon.svg
└── README.md
```

Three stylesheets rather than one, so each has a single job. Delete `animations.css`
entirely and the page still works — it just stops moving.

---

## Features

**Navigation** — sticky header that gains a shadow on scroll, active link tracking the
section in view, slide-in mobile menu closing on link click or `Escape`.

**Hero** — three-slide rotation with dot controls, pausing on hover, with a parallax drift
on the image and a scrolling strip of live trade lanes.

**Enquiry form** — validates name, email, transport mode, origin and destination. Errors
appear inline, are tied to their input with `aria-describedby`, and focus jumps to the
first invalid field. A personalised confirmation replaces the form on success.

**Scroll animations** — headlines assemble word by word, cards stagger in, photos clip
open, a reading-progress bar tracks the page.

---

## Scroll animation system

Animations **replay every time**. Elements animate in when they enter the viewport and
reset when they leave, so scrolling back up and down again plays them again — and the
entrance follows your direction of travel.

| Attribute | Values |
|---|---|
| `data-anim` | `rise` `fall` `slide` `wipe` `clip` `skew` `flip` `pop` `words` |
| `data-from` | `right` — flips the slide direction |
| `data-delay` | milliseconds before animating |
| `data-stagger` | children arrive 65ms apart |
| `data-parallax` | pixels of vertical drift |
| `data-spin` | degrees of rotation |

**Performance.** All scroll work runs in one `requestAnimationFrame`-throttled handler
registered `{ passive: true }`. Only `opacity`, `transform`, `clip-path` and `filter`
animate, so the browser never re-runs layout.

## Accessibility

- Semantic landmarks, one `<h1>`, skip-to-content link
- Every input has a `<label>`; errors linked by `aria-describedby` and `aria-invalid`
- Real `<button>` and `<a>` elements throughout, with visible focus rings
- Touch targets at least 44 × 44px
- WCAG AA contrast — 4.5:1 body text, 3:1 large text
- Decorative SVG marked `aria-hidden`; icon-only buttons carry `aria-label`
- `prefers-reduced-motion` disables every animation
- **Works without JavaScript** — animation rules are scoped to a `.js` class set in
  `<head>`, so with scripts blocked the page renders fully visible

Two oranges are deliberate. `#EA580C` is vivid but falls below 4.5:1 against white at body
size, so small text and buttons use the darker `#C2410C`.

**Type** — Space Grotesk for headings, Inter for body, sized with `clamp()` so they scale
smoothly between mobile and desktop.

**Layout** — grids use `auto-fit` with `minmax()`, so most of the page reflows with no
media query at all. Breakpoints at 900px and 560px handle the rest.

---

## Adding your own photos

Put photos in `assets/images/` with these names. **No code changes needed.**

| Filename | Appears in | Shape |
|---|---|---|
| `hero-1.jpg` | Hero slide 1 | Portrait 4:5 |
| `hero-2.jpg` | Hero slide 2 | Portrait 4:5 |
| `hero-3.jpg` | Hero slide 3 | Portrait 4:5 |
| `product-agri.jpg` | Product portfolio | Landscape 4:3 |
| `quality.jpg` | Quality assurance | Wide 16:9 |

## Browser support

Tested in current Chrome, Firefox, Edge and Safari. Uses `IntersectionObserver`, CSS custom
properties, `clamp()` and CSS Grid — supported in every current browser.

---

## Author

**Suyash Yadav**
suyashyadav1708@gmail.com · YadavSuyash17(https://github.com/YadavSuyash17/neon-export-import-homepage)
