# Madina Sakpanova — Personal website

Personal website for the course assignment **TSIS #01 – Software Engineering** (KBTU).
It is a one-page static website in three languages: Kazakh, Russian and English.

- Author: Sakpanova Madina, 3rd-year Information Systems student, KBTU
- Technologies: plain HTML, CSS and JavaScript (no frameworks, no build tools)
- Hosting: InfinityFree (static files, HTTPS)

## Features

- Design (iteration 3): dark "developer tool" style — near-black background, grid pattern, thin borders, blue/violet accents, Inter + IBM Plex Mono fonts
- Sections: Home (with a terminal-style facts block), Education (timeline + 11 subjects), Hobbies and achievements, Projects, Future plans, Skills playground, Contact
- Language switcher ҚАЗ | РУС | ENG in the header; the choice is saved in `localStorage` (key `lang`)
- Responsive design from 360 px to 1920 px; hamburger menu below 768 px
- Interactive world map: about 40 countries light up on hover or tap and show "Country – Capital" in KK/RU/EN; the same countries are a keyboard-friendly button list
- Photos of KBTU and School No.15 (own photos, WebP, lazy loading, translated alt text)
- Subject and hobby cards with "Show more" / "Hide" (accordion), "More details" windows for projects (`<dialog>`)
- Contact form with validation; on success it opens the visitor's email app (`mailto:`). No data is sent to a server or stored. Message limit: 300 characters
- Skills playground: skill blocks fall with real physics (Matter.js) and can be dragged and thrown with the mouse or a finger (21 skills); a normal text list of the same skills is shown below
- Grid lines glow around the mouse cursor (desktop only) and sections fade in on scroll; both are switched off with "reduce motion"
- Accessibility: semantic HTML, one `h1`, skip link, visible focus, `aria-expanded`, `aria-pressed`, correct `lang` attribute, contrast at least 4.5:1

## File structure

```
index.html            page structure (all sections, default texts in English)
css/style.css         colors, layout, responsive design, animations
js/translations.js    all texts in kk, ru, en (one place for translations)
js/i18n.js            language switching and saving the language
js/nav.js             hamburger menu on small screens
js/form.js            contact form validation and mailto link
js/world-map.js       interactive world map (hover, tap, country list)
js/effects.js         grid glow around the mouse + fade-in on scroll
js/skills-physics.js skills playground (physics, drag and throw, reset)
js/vendor/matter.min.js  Matter.js 0.20.0 physics library (MIT License), saved locally
js/accordion.js       "Show more" / "Hide" on subject and hobby cards
js/modal.js           "More details" windows for projects
images/kbtu.webp      photo of the KBTU main building (own photo, 68 KB)
images/school.webp    photo of School No.15 (own photo, 29 KB)
images/world-map.svg  simplified world map (Natural Earth 1:110m, public domain), 110 KB
images/unity.webp     screenshot of my own Unity scene (in the "Making my own small games" card)
favicon.svg           browser tab icon ("MS")
.htaccess             HTTPS redirect (301) and security headers for InfinityFree
README.md             this file
AGENTS.md             rules and acceptance criteria for AI agents and developers
```

## How to run locally

1. Download or clone this folder.
2. Open `index.html` in a browser (double-click).

Or start a small local server (recommended, works the same way as hosting):

```
python -m http.server 8000
```

Then open http://localhost:8000 in the browser.

## How to deploy to InfinityFree

1. Create a free account and a website on InfinityFree.
2. Open the File Manager (or use FTP, for example FileZilla).
3. Upload all files and folders into the `htdocs` folder (keep the same structure).
4. Turn on the free SSL certificate in the control panel. After that, `.htaccess` sends every `http://` visitor to `https://`.
   Note: `.htaccess` starts with a dot, so some file managers hide it. Make sure it is uploaded too.

## How to add or change a text

1. In `index.html` give the element a key: `<p data-i18n="my.key">English text</p>`.
2. In `js/translations.js` add `"my.key"` with the text to **all three** languages (`en`, `ru`, `kk`).

Texts are inserted with `textContent`, so HTML tags inside translations are not used.

## Privacy and security

- No phone number, address, grades, ID numbers or documents are published.
- The contact form does not send or store data. It only builds a `mailto:` link.
- User input is never inserted as HTML.
- No passwords, keys or other secrets are in this repository.
- `localStorage` stores only the chosen language (`kk`, `ru` or `en`).
- Fonts are loaded from Google Fonts (the privacy statement on the site says this).
- `.htaccess` forces HTTPS and sends `X-Content-Type-Options: nosniff` and `Referrer-Policy: strict-origin-when-cross-origin`.

## Third-party resources and licenses

| Resource | Use | License |
|---|---|---|
| Inter (Google Fonts) | Main font, supports Kazakh Cyrillic letters | SIL Open Font License 1.1 |
| IBM Plex Mono (Google Fonts) | Monospace font for labels, tags and code, supports Kazakh Cyrillic letters | SIL Open Font License 1.1 |
| Matter.js 0.20.0 | Physics in the skills playground (`js/vendor/matter.min.js`) | MIT License |
| Natural Earth 1:110m countries | Country shapes in `images/world-map.svg` | Public domain |
| world-atlas 2.0.2 (TopoJSON of Natural Earth) | Source file for the map (only used to generate the SVG, not on the site) | ISC License |
| d3-geo 3.1.2, topojson-client 3.1.0 | Projection and conversion when generating the SVG (not on the site) | ISC License |
| Lucide Icons | Interface and hobby icons (inline SVG) | ISC License |
| Simple Icons | GitHub logo (inline SVG) | CC0 1.0 (GitHub logo is a trademark of GitHub) |

The two photos in `images/` are the author's own photos.
All other design parts (colors, grid pattern, avatar with initials, terminal block) are made in CSS/JS for this website.
No real anime characters, logos or copyrighted images are used.
