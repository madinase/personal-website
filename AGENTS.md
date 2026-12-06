# AGENTS.md

Instructions for AI coding agents (and people) who work on this project.
Read this file before you change any code.

## 1. Project scope

Personal website of **Sakpanova Madina**, 3rd-year Information Systems student at KBTU.
Course assignment: **TSIS #01 – Software Engineering** (vibe-coded website). Deadline: 06.12.2026.

**In scope**
- One static page with sections: Home, Education (timeline + subjects), Hobbies and achievements
  (with an interactive world map), Projects, Future plans, Skills playground, Contact
- Three languages: Kazakh (`kk`), Russian (`ru`), English (`en`), with a switcher in the header
- Responsive design from 360 px to 1920 px; hamburger menu below 768 px
- Contact form with validation that opens the visitor's email app (`mailto:`)
- Hosting on InfinityFree with HTTPS

**Out of scope (do not add)**
- Login, database, backend code, admin panel
- Blog, comments
- Paid domain, paid services
- Frameworks (React, Vue, Bootstrap, jQuery, Tailwind) and build tools (npm scripts, Webpack, Vite)
- Analytics, trackers, cookies

## 2. File structure

```
index.html            page structure; default texts in English with data-i18n keys
css/style.css         colors, layout, responsive design, focus styles, animations
js/translations.js    ALL texts in kk, ru, en (window.TRANSLATIONS)
js/i18n.js            language switcher, saves language in localStorage (window.I18n)
js/nav.js             hamburger menu (aria-expanded, Esc to close)
js/form.js            contact form validation + mailto link
js/world-map.js       interactive world map: loads images/world-map.svg, hover/tap tooltip, country button list
js/effects.js         grid glow around the mouse + fade-in on scroll (off with reduced motion)
js/skills-physics.js  skills playground: Matter.js blocks, drag/throw, walls, reset
js/vendor/matter.min.js  Matter.js 0.20.0 (MIT), local copy — never load it from a CDN
js/accordion.js       "Show more" / "Hide" on subject and hobby cards (aria-expanded, aria-controls)
js/modal.js           project "More details" windows (<dialog>, Esc, X, background click)
images/               own photos (kbtu.webp, school.webp, unity.webp, WebP, max 200 KB each)
                      + world-map.svg (generated from Natural Earth 1:110m, public domain; 110 KB)
favicon.svg           browser tab icon ("MS")
.htaccess             server settings: http → https redirect (301), security headers
README.md             project description for people
AGENTS.md             this file
```

Script order (all with `defer`) must stay:
- in `<head>`: a tiny inline script (adds class `js`, sets `<html lang>` from localStorage), then `translations.js` → `i18n.js`;
- at the end of `<body>`: `nav.js` → `form.js` → `world-map.js` → `accordion.js` → `modal.js` → `vendor/matter.min.js` → `skills-physics.js` → `effects.js`.

## 3. How to run locally

Option A: double-click `index.html`.

Option B (closer to real hosting):

```
python -m http.server 8000
```

Open http://localhost:8000.

Deploy: upload all files and folders to the `htdocs` folder on InfinityFree, keep the same structure,
turn on the free SSL certificate.

There is no build step. The files in the repository are exactly the files on the server.

## 4. Coding conventions

### General
- Plain HTML5, CSS3 and JavaScript (ES5/ES2015 level, no modules, no build tools).
- Every JS file is wrapped in an IIFE: `(function () { "use strict"; ... })();`
- One JS file = one job. Do not mix menu, form, map and effects code.
- Use only free resources with open licenses. Add every new resource to the license table in `README.md`.
- Keep comments short and in simple English.

### Texts and translations
- **All visible texts live in `js/translations.js`.** Never hard-code a text only in JS.
- Every key must exist in **all three** languages: `en`, `ru`, `kk`. Same key names in each.
- Words that are the same in all languages (game titles, skill names) are written only in `index.html`
  with `lang="en"` and no `data-i18n`.
- Key names: `section.item` style, for example `projects.p2.title`, `form.err.emailEmpty`.
- In HTML, mark text with `data-i18n="key"` and write the English text as default content.
- Translated attributes: `data-i18n-aria-label`, `data-i18n-alt`, `data-i18n-title`, `data-i18n-content`.
- If an element contains an icon, put the text in an inner `<span data-i18n="...">`
  (otherwise `textContent` removes the icon).
- Variables in texts use `{name}`: `I18n.t("mail.subject", { name: "Aru" })`.
- Scripts that show texts must listen for language changes: `I18n.onChange(function () { ... })`.

### Security
- **Use `textContent` only. Never use `innerHTML`, `outerHTML`, `insertAdjacentHTML` or `document.write`**
  for translated texts or user input.
- Build new elements with `document.createElement` / `createElementNS`.
- External links: `target="_blank" rel="noopener noreferrer"` plus hidden text "(opens in a new tab)".
- No secrets (passwords, API keys, tokens) in the repository.
- The form must not send data to any server. Only `mailto:`. Message limit: 300 characters
  (a longer `mailto:` link can be cut by some email apps).
- `.htaccess` must keep the HTTPS redirect, `X-Content-Type-Options: nosniff` and
  `Referrer-Policy: strict-origin-when-cross-origin`. Do not add a Content-Security-Policy:
  InfinityFree injects its own security-check script and a strict CSP could break the site.

### Privacy (NFR-04)
- Do not publish: phone, home address, date of birth, grades, GPA, ID numbers,
  certificate scans, names or photos of teammates.
- Certificates and online courses: titles only, no scans, no links. No exam scores or grades in the timeline.
- `localStorage` stores only the language (`lang` = `kk` | `ru` | `en`).
  Always wrap `localStorage` in `try/catch`.
- Fonts come from Google Fonts; the privacy statement says this. If you self-host the fonts, update the statement.

### Accessibility (NFR-03)
- Semantic tags: `header`, `nav`, `main`, `section`, `article`, `footer`. Only **one `h1`**.
- Headings go in order (`h2` for sections, `h3` inside, `h4` inside cards).
- Every section has `aria-labelledby` pointing to its heading.
- Keep the skip link ("Skip to main content") as the first focusable element.
- Every interactive element is a real `<a>` or `<button>` and works with Tab and Enter.
- Focus must always be visible (`:focus-visible` outline). Never remove it.
- Text contrast at least **4.5:1**. Use the colors from `:root` in `style.css`; check new colors.
- Decorative icons: `aria-hidden="true" focusable="false"`. Meaningful images: `role="img"` + `aria-label`.
- Hamburger uses `aria-expanded` and `aria-controls`; language buttons use `aria-pressed`.
- `<html lang>` must match the current language (`i18n.js` does this; the inline script in `<head>` sets it early).
- Text in another language inside the page gets its own `lang` (for example `lang="en"` on English titles).
- An accessible name must start with the visible text (for example `aria-label="ҚАЗ – Қазақ тілі"`).
- Form fields: `<label for>`, error text connected with `aria-describedby`, `aria-invalid` on errors.
- Respect `prefers-reduced-motion`: no grid glow, no fade-in, no blinking cursor; skill blocks are placed already lying (no falling) but can still be dragged.
- Touch targets at least 44 × 44 px.
- Toggle buttons (subject and hobby cards) are real `<button>`s with `aria-expanded` and `aria-controls`.
  If the label changes ("Show more" → "Hide"), change the `data-i18n` key of the label, not only the text.
- Hidden content must not be focusable: use the `hidden` attribute or `visibility: hidden`.
- Modal windows: `<dialog>` + `showModal()`, `aria-labelledby`, a close button with a translated `aria-label`,
  Esc closes, background click closes, focus returns to the button that opened the window.
- The physics canvas is decorative (`aria-hidden="true"`, not focusable). The same skills must stay in the text list `#skills-list`; the block labels are read from that list.
- The world map SVG is decorative (`aria-hidden="true"`). The same ~40 countries must stay as a list of
  `<button aria-pressed>` under the map, hidden behind the toggle "Show all countries (40)"
  (`aria-expanded`, `aria-controls`, uses accordion.js). The result ("Country – Capital") goes to a
  visually hidden `role="status"` line, so screen readers still announce it.
  The SVG is inserted with `DOMParser` + `importNode`, never with `innerHTML`.
- The grid glow works only with a mouse (`hover: hover` and `pointer: fine`), never on touch screens.
- Without JavaScript all texts stay readable: opened card texts are shown, and controls that need JS
  (language switcher, playground, world map, "Show more" buttons) are hidden.

### CSS
- Mobile first: base styles for small screens, `@media (min-width: ...)` for bigger ones.
- Breakpoint for the hamburger menu: **768 px**.
- Use CSS variables from `:root`. Do not add new colors without a contrast check.
- Style (iteration 3): dark background, thin borders, radius 8 px, accents only `--accent` (blue) and `--accent-2` (violet).
- Fonts: Inter (text) and IBM Plex Mono (labels, tags, code). Check Kazakh letters (ә ғ қ ң ө ұ ү һ і) before changing a font.
- No horizontal scroll at 360 px.

### Performance (NFR-06)
- Images at most 200 KB, prefer WebP or SVG. Every `<img>` has `width`, `height`, `loading="lazy"` and translated `alt` (`data-i18n-alt`).
- Only the author's own photos. No covers, posters, logos or screenshots of games or books.
- No new external libraries. Load fonts with `display=swap`.
- Lighthouse Performance at least 80.

## 5. Requirements added during development

- FR-11 The Hobbies section has an interactive world map: when the visitor points at or taps one of about 40 highlighted countries, its name and capital appear in the current language.
- FR-12 Subject cards and hobby cards open more details ("Show more" / "Hide"); project cards open a modal window with details. All texts in KK/RU/EN.
- FR-13 The Education section shows my own photos of KBTU and my school with translated alt text.
- FR-14 The site has a "skills playground": skill blocks fall with physics and the visitor can drag and throw them; the same skills are also shown as a text list.

## 6. Acceptance criteria (must pass before every release)

| ID | User story | Test | Expected result |
|---|---|---|---|
| AC-01 | US-01 Change language | Click "ҚАЗ" | All texts, buttons, form labels, map texts and the page title change to Kazakh |
| AC-02 | US-01 Change language | Choose "РУС", reload the page | The page stays in Russian |
| AC-03 | US-02 Teacher sees education | Click "Education" in the menu | Section shows KBTU, Information Systems, 3rd year, School No.15 named after K. Azerbayev |
| AC-04 | US-03 Recruiter sees projects | Open "Projects" | At least 3 projects with descriptions; links are safe (`noopener noreferrer`) |
| AC-05 | US-04 Mobile layout | Width 360 px | No horizontal scroll; menu is a hamburger |
| AC-06 | US-05 Contact Madina | Submit empty form or wrong email | Error messages appear in the current language |
| AC-07 | US-05 Contact Madina | Fill all fields correctly, submit | Email app opens with a prepared message to m_sakpanova@kbtu.kz |
| AC-08 | US-06 Accessible navigation | Use only the Tab key | Every link and button is reached; focus is visible |
| AC-09 | US-06 Accessible navigation | Use a screen reader | Avatar, icons, photos and the map have meaningful labels or are hidden as decoration |
| AC-10 | US-07 Privacy info | Open "Contact" | Short privacy statement is shown in the current language |
| AC-11 | US-08 World map | Point at Kazakhstan on the map | "Kazakhstan – Astana" appears in the current language |
| AC-12 | US-08 World map | Use only the keyboard; open the country list and press a country | The country is highlighted and its name and capital are shown |
| AC-13 | US-09 More details | On a subject, hobby or project card, click "Show more" / "More details" or press Enter | The details open |
| AC-14 | US-09 More details | A project window is open; press Esc or click X | The window closes and focus returns to the button |
| AC-15 | US-10 Skills playground | The playground is on screen; drag a block | It moves, falls back with gravity and never leaves the box |
| AC-16 | US-10 Skills playground | Reach the playground with a screen reader or the keyboard | The same skills can be read as a text list |

User stories:
- US-01 As a visitor, I want to change the language, so that I can read the site in KK/RU/EN.
- US-02 As a teacher, I want to see Madina's education.
- US-03 As a recruiter, I want to see Madina's projects.
- US-04 As a mobile user, I want the site to work on my phone.
- US-05 As a visitor, I want to contact Madina safely.
- US-06 As a keyboard or screen-reader user, I want to navigate the site.
- US-07 As a visitor, I want to know how my data is used.
- US-08 As a visitor, I want to explore an interactive world map, so that I can see one of Madina's hobbies (geography) in an interactive way.
- US-09 As a visitor, I want to open more details about subjects, hobbies and projects, so that the page stays short but I can learn more.
- US-10 As a visitor, I want to play with my skill blocks, so that I can see the owner's skills in an interactive way.

## 7. Manual test checklist

1. Open the site at 360, 768, 1280 and 1920 px in Chrome, Firefox and Edge (and a phone if possible).
2. Switch to each language; look for any English text left in KK/RU (missing key).
3. Reload the page; the language must stay the same.
4. Open browser DevTools → Console: there must be no errors.
5. Run Lighthouse (Performance ≥ 80, Accessibility ≥ 90).
6. Turn on "reduce motion" in the OS settings; animations must stop and the skill blocks must not fall.
7. Skills playground: blocks stay inside the box after hard throws; Reset drops them again; works with a finger on a phone.
8. Turn JavaScript off: all texts are readable; the language switcher and the playground are hidden.
9. Check all AC-01 … AC-16 from the table above.

## 8. How to add a new text or section

1. Add the HTML in `index.html` with `data-i18n` keys and English default text.
2. Add the keys to `en`, `ru` and `kk` in `js/translations.js`.
3. For a new section: add `id`, `aria-labelledby`, class `section reveal`, and a menu link in the header.
4. Check the AC table and the manual test checklist again.
5. Update `README.md` (and this file) if the structure changes.
