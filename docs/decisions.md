# Build & Styling Decisions Log

Running log of HTML/CSS decisions Claude made while building, written so I can explain them in an interview.
Each entry: **what** we chose, **why**, **what we traded off**, and a one-line **interview answer**.

---

## Template

### D-00 · Title
- **Date:**
- **Decision:**
- **Why:**
- **Alternatives considered:**
- **Tradeoff:**
- **Interview answer (1–2 sentences):**

---

## Decisions

### D-01 · Stack: static HTML + CSS + vanilla JS + GSAP (with Vite)
- **Date:** Dec 12, 2026
- **Decision:** Hand-written semantic HTML and modern CSS, no framework. Vanilla JS + GSAP for motion. Vite as a dev server/bundler. TypeScript, React and Next.js left out of v1.
- **Why:** A 4–6 page site with 2–3 projects has no state or data problems a framework solves. Plain HTML/CSS shows craft directly, keeps GSAP code simple (no React lifecycle cleanup), and ships fast.
- **Alternatives considered:** Next.js (routing, image optimization, MDX case studies); Astro (static, component-based, zero JS by default).
- **Tradeoff:** Repeated markup (header/footer) across pages with no components. Vite partials or a later move to Astro fixes this if it hurts.
- **Interview answer:** "I matched the tool to the problem: a small, motion-heavy static site doesn't need a framework, so I spent my learning budget on GSAP and solid JavaScript instead."

### D-02 · Information architecture: 4 page types + footer contact
- **Date:** Dec 12, 2026
- **Decision:** Home, Work (one case study template used 2–3 times), About, Process. Contact lives in the footer, not its own page.
- **Why:** With few projects, depth beats breadth. One shared template keeps case studies consistent and cuts CSS.
- **Tradeoff:** No separate contact form page; email link only (no backend needed).
- **Interview answer:** "With only three projects, every page had to earn its place, so I designed one strong case study template instead of many thin pages."

### D-04 · Visual concept: "Desktop Scrapbook" (proposed)
- **Date:** Dec 12, 2026
- **Decision:** Give each moodboard its own job. iOS Core sets the shell (white canvas, folders, windows); Bold Editorial sets the content (pink magazine spreads, paper texture, layered collage).
- **Why:** Mixing both everywhere would make the site busy. When each board has one job, the home page stays clean and the case studies carry the personality.
- **Tradeoff:** Desktop-OS portfolios are a known trope. The editorial layer and the parentheses type motif are what keep it from looking cookie-cutter.
- **Interview answer:** "My two moodboards pulled in opposite directions, so I gave each one a job: the OS look is the navigation and the editorial look is the storytelling."

### D-05 · Scattered layouts need a real fallback (proposed)
- **Date:** Dec 12, 2026
- **Decision:** The scattered desktop is built in HTML as an ordinary list of links (`<ul>` of folders). CSS positions the items on large screens, and phones and `prefers-reduced-motion` get a clean stacked list.
- **Why:** Screen readers, keyboard users and small screens get a normal reading order. GSAP Draggable only enhances what already works.
- **Tradeoff:** Absolute positioning means some layout values get tuned by hand at each breakpoint.
- **Interview answer:** "The free-form desktop is a progressive enhancement over a plain list, so it's accessible and still works if the JavaScript fails."

### D-06 · Text wrapping with CSS `shape-outside` (proposed)
- **Date:** Dec 12, 2026
- **Decision:** For the magazine-style "words wrapping around objects", use floated cut-out images with `shape-outside` (alpha-channel PNG/WebP) instead of absolutely positioned text.
- **Why:** It's real editorial flow in plain CSS: text reflows when you resize, with no JavaScript measuring.
- **Tradeoff:** It only works on floats, and images must be same-origin or served with CORS for alpha shapes. On narrow screens it's turned off.
- **Interview answer:** "I used shape-outside so the editorial text wrap is real CSS layout, not a faked image."

### D-07 · Hero concept prototyped in code, not Figma
- **Date:** Dec 12, 2026
- **Decision:** The first hero concept (`concepts/hero-v1.html`) was written straight in HTML/CSS and screenshotted with headless Chrome.
- **Why:** The concept depends on layering, paper texture, blur and responsive collapse, which are faster to judge in a browser. The code also becomes the start of the real build.
- **Tradeoff:** It's slower to try wild variations than in Figma. Big layout explorations may still happen there.
- **Interview answer:** "For an interaction-heavy concept, I prototype in the browser so what I approve is what ships."

### D-08 · Hero layout techniques
- **Date:** Dec 12, 2026
- **Decision:**
  - Each scattered item gets its position from inline custom properties (`--x`, `--y`, `--r`), read by one rule: `left: var(--x); top: var(--y); rotate: var(--r)`.
  - Paper grain is one inline SVG `feTurbulence` noise as a `::before` layer with `mix-blend-mode: multiply`. No image request.
  - The torn edge of the note is a `clip-path: polygon()`. The menu bar uses `backdrop-filter: blur()` for the iOS glass look.
  - The headline uses `clamp()` for fluid type (3.5rem → 9.5rem) with tight negative tracking.
  - Decorative scrapbook items sit in a separate `aria-hidden` group. The folders are real links in a `<ul>`, and the headline is the page's only `<h1>`.
- **Why:**
  - Custom properties give GSAP one clear place to read and write positions.
  - The noise texture costs zero network requests.
  - Screen readers hear only the meaningful content.
- **Tradeoff:** Percent-based positions need tuning at in-between widths (about 900–1200px). Below 760px everything collapses to a grid.
- **Interview answer:** "Each object's position is a CSS variable, so layout lives in CSS and GSAP only animates. Decoration is hidden from assistive tech, and the folders are a real list of links."

### D-09 · Direction v2: Swiss grid + objects that break it
- **Date:** Dec 12, 2026
- **Decision:**
  - The base is a strict typographic grid (Swiss-poster style).
  - The personality comes from PNG objects from my life that sit off the grid.
  - The OS metaphor shrinks to windows, a menu bar and small folder nav.
  - Color is mostly white, with light/dark pink blocks. Link-blue is reserved for interactive things only.
- **Why:**
  - My refined moodboard (19 references) chose editorial over desktop. No folders survived the cut.
  - Grid vs. scatter came up in 4 of the 19 comments.
  - Keeping one color for "clickable" makes the playful layout easier to use.
- **Tradeoff:** The scattered objects need careful z-index and overlap rules so they never cover text you need to read.
- **Interview answer:** "The grid makes it readable and the objects make it mine. Blue always means clickable, so playing with the layout never costs usability."

### D-10 · Typeface: Inter Tight 400 (stand-in for Neue Haas Grotesk) — superseded by D-25
- **Date:** Dec 12, 2026
- **Decision:** I set my name in 4 free Swiss grotesks next to Helvetica Neue and compared them against my two poster references. Inter Tight was the closest, so it's the working font. I use one family in regular weight only, at very large and very small sizes, with tight tracking (-0.055em) and leading (0.84) on display text.
- **Why:** The posters get their impact from size contrast, not weight. Using one weight keeps it Swiss and cuts font payload to one or two files.
- **Alternatives:** Neue Haas Grotesk Display is the real thing (Adobe Fonts, needs Creative Cloud). Geist has a Mono sibling for tech labels. Host Grotesk and Hanken Grotesk were less poster-like.
- **Tradeoff:** Inter Tight is a little rounder than Helvetica. Swapping to Neue Haas later is a one-line token change.
- **Interview answer:** "I matched my poster references with a free grotesk and created hierarchy through size, not weight. The font is one token, so upgrading it is trivial."

### D-11 · Color themes as CSS custom-property slots
- **Date:** Dec 12, 2026
- **Decision:**
  - Components only use role tokens (`--bg`, `--text`, `--block-bg`, `--block-text`, `--accent`).
  - A `data-theme` attribute on `<body>` remaps those roles to colors.
  - The three options (white, gradient, two-tone) are the same HTML with one attribute changed.
- **Why:**
  - Comparing color directions costs nothing.
  - The final theme is one attribute.
  - Case study pages could even switch themes (white home, two-tone case studies).
- **Accessibility:** dark pink (#c20058) on light pink (#fbd3e4) is about 4.8:1, which passes WCAG AA for body text. Link-blue (#2340ff) is reserved for links and passes on all three backgrounds.
- **Interview answer:** "Components only know roles like 'block background', never actual colors, so a whole theme is one attribute."

### D-12 · Inline objects and text wrap
- **Date:** Dec 12, 2026
- **Decision:**
  - Objects that sit between words are inline `<img>` sized in `em` (1.8em), with negative vertical margins so they don't push lines apart.
  - The about paragraph wraps around a floated object using `shape-outside: circle()`.
- **Why:**
  - Sizing in `em` keeps the objects scaled to the type at every breakpoint.
  - A `circle()` shape works without CORS. Image-based `shape-outside` needs same-origin images, which `file://` previews don't provide.
- **Tradeoff:** Line-height had to go up to 1.48 so the objects don't collide with the lines above and below.
- **Interview answer:** "Inline objects are em-sized so they scale with the text, and the wrap is real CSS layout."

### D-13 · The menu is paper underneath the page (z-index layers)
- **Date:** Dec 12, 2026
- **Decision:**
  - The body is pink paper: a fixed layer at `z-index: 0` that holds the menu bar and the full menu.
  - The page is a white "sheet" at `z-index: 1` that starts 44px down, so a strip of paper always shows above it.
  - Opening the menu toggles `.is-menu-open`. The sheet then moves down 360px and tilts -1.4deg from its top-right corner, so it reads as a page being lifted.
- **Why:**
  - This is the "position property experimentation" from my stacked-paper reference, done with real stacking instead of a fake image.
  - A plain class toggle already animates through a CSS transition. GSAP can take over the same transform for a richer motion.
- **Accessibility:** while closed, the menu is `visibility: hidden`, so keyboard and screen reader users can't land on links they can't see. The toggle carries `aria-expanded` and `aria-controls`. Reduced-motion users get the slide without the tilt and with no transition.
- **Tradeoff:** the sheet uses `overflow: hidden`, which means `position: sticky` won't work inside it. Sticky elements would need a different wrapper.
- **Interview answer:** "The menu isn't an overlay, it's a layer underneath. The page itself moves out of the way, which I built with z-index stacking and one transform."

### D-14 · Black links, blue only on hover
- **Date:** Dec 12, 2026
- **Decision:** All text is black, including the parentheses. Links turn link-blue only on hover or focus, and an underline draws in from the left. The underline is a `background` gradient whose width animates from 0 to 100%, at 0.06em thick so it scales with the text.
- **Why:**
  - I don't want black and blue competing at rest.
  - The underline is drawn as a background rather than with `text-decoration`, so it can animate and its thickness matches each text size.
- **Interview answer:** "Blue is a reward for interacting, not decoration. The underline is a background gradient so it can animate."

### D-15 · Tech stack drawn as ideas, not logos
- **Date:** Dec 12, 2026
- **Decision:** Each skill is a hand-drawn inline SVG of what it does:
  - HTML: nested boxes (structure)
  - CSS: stacked layers (the cascade)
  - JavaScript: braces around a play button (logic that runs)
  - GSAP: an easing curve with its handles (motion)
  - Figma: a vector path with anchors (design)
  - Git: a branch merging back (history)

  The icons sit in a window as a 3×2 grid of tiles.
- **Why:** Brand logos would bring 6 clashing color palettes onto a black-and-white page. The drawings show that I understand each tool, and they're inline SVG with `currentColor`, so they're tiny and can be themed.
- **Tradeoff:** they're less instantly recognizable than logos, so every tile carries the tool's name.
- **Interview answer:** "I drew each skill as the idea it represents, like an easing curve for GSAP. It shows understanding, not just logos."

### D-16 · Depth from shadows, placeholders for objects
- **Date:** Dec 12, 2026
- **Decision:**
  - Three shadow levels as tokens: `--shadow-window` (open modals), `--shadow-sheet` (the page lifting off the paper) and `--shadow-object` (things resting on the page).
  - Grey circles and squares stand in for my object PNGs. They use the same sizes and positions, so swapping in real images later doesn't change the layout.
- **Why:** A consistent shadow scale makes the layers read as real depth (paper, then page, then objects, then windows). Placeholders let us judge the composition before the photography exists.
- **Interview answer:** "Depth follows a three-step shadow scale that matches the layer order, so a window always reads as above an object, which reads as above the page."

### D-17 · Concept: "Everything is a layer"
- **Date:** Dec 12, 2026
- **Decision:** One idea ties the site together: a physical stack of paper → page → objects → windows. Navigation, the menu, objects and modals are all "picking up a layer".
- **Why:** The v3 critique found three metaphors (OS, scrapbook, Swiss poster) sitting side by side. The paper menu already used layering, so the whole site was extended from it. Shadows, z-index, texture and windows now all have one explanation.
- **Interview answer:** "My first drafts mixed three metaphors. I found the one mechanism that worked, the page lifting off paper, and made it the rule for everything."

### D-18 · Figma file set up like code: tokens, an elevation scale, components
- **Date:** Dec 12, 2026
- **Decision:**
  - The Figma designs (section "Portfolio v1 — Designs") use a "Portfolio tokens" color variable collection: ink, ink-quiet, sheet, paper, placeholder, link-hover and hairline.
  - The shadows are effect styles named as an elevation scale: 1 Object, 2 Sheet, 3 Window, 4 Sheet lifted.
  - Repeated pieces are components: Window/Bar, Object/Circle, Object/Square and Paper/Menu bar.
  - The frames:
    - 01 Home
    - 02 Home, menu open
    - 03 Case study (Low End)
- **Why:** The variable names match the CSS custom properties, and the elevation numbers match `--elev`, so design and code describe the same system. Changing a token or component updates every frame.
- **Interview answer:** "My Figma file uses the same names as my CSS. A shadow in Figma is 'Elevation 3', and in code it's the same level, so handoff is just reading names."

### D-19 · Motion system: one `--elev` number, one easing family, duration by distance
- **Date:** Dec 12, 2026
- **Decision:**
  - `--elev` is registered with `@property` as a number, so it can be animated. CSS turns it into scale, how much the object straightens, and shadow size and opacity. JS (GSAP) only ever tweens that one number.
  - The rest states:
    - 0: at rest
    - 0.6: hover
    - 1.6: held
    - 2.2: "being placed" during the intro
  - Eases come from GSAP's power family only:
    - `power4.out`: settle
    - `power3.inOut`: travel
    - `power2.out`: lift
  - Duration = 0.3s + distance/1400, clamped to 0.35–1.1s.
  - GSAP owns transforms. The CSS transform transition on `.sheet` was removed.
- **Why:** One number keeps lift consistent everywhere (objects, windows, work thumbnails). Two engines animating one property fight each other. Short hops feel snappy, full-screen moves feel heavy, like paper.
- **Interview answer:** "Every lift on the site is one variable. CSS decides what 'higher' looks like, JavaScript only decides how high. That kept the motion consistent and made reduced motion easy: I just skip the tween."

### D-20 · Case study = a sheet laid on top, not a page load
- **Date:** Dec 12, 2026
- **Decision:**
  - The case study is a fixed, scrollable `<article>` that slides up over home, while home recedes slightly (scale 0.985).
  - It has its own scroll container, so ScrollTrigger uses `scroller: caseSheet`.
  - "Next" turns the current sheet aside and lays the next one down.
  - Esc and (Close) put it back, and focus returns to the link that opened it.
  - It is `aria-hidden` while closed.
- **Why:** This is the concept made literal: the work is placed on top of the home page, so you never lose your place. For the real build this needs a URL per case study: History API, or a multi-page build with View Transitions.
- **Interview answer:** "Opening a project lays a new sheet over the homepage. Closing it lifts the sheet away, and you're exactly where you left off."

### D-21 · Demo JS written by Claude, as a reference
- **Date:** Dec 12, 2026
- **Decision:** I asked Claude to write the motion demo's JavaScript (`concepts/demo/demo.js`) so I could feel the motion before committing to it. It's commented section by section as a reference. The production JS is mine to write.
- **Why:** Motion is hard to judge from static frames. A playable prototype answered "does this feel like paper?" faster than describing it.
- **Interview answer:** "I prototyped the motion with AI to validate the feel, then rebuilt it myself so I understand every line."

### D-22 · Iteration v4: a modern iOS take on a retro Paint window
- **Date:** Dec 12, 2026
- **Decision:** On Figma Page 2 there are two new frames ("iOS v4 — 01 Hero" and "02 Hero, menu open"). They reinterpret an MS Paint sky screenshot and my alexus-creates neocities site with today's Apple UI language:
  - The page stays white.
  - The hero is one large app window, alexus.paint, with a pink gradient toolbar. Its window controls are pink, rose and lilac instead of the standard red, yellow and green.
  - The Paint toolbox became a tool rail of my tech stack: hovering GSAP shows "I make things move".
  - The Paint canvas holds the sky gradient (periwinkle → orchid → pink → peach), soft clouds with a cream rim, and sparkles behind my name in white.
  - The Paint color palette is the site's real color tokens, plus a status bar ("Draws a portfolio with the selected style.").
  - Projects live in an iOS dock.
  - The neocities widgets became iOS widgets: music.exe and learning-now.exe.
  - The menu is a glass popover from the toolbar's Menu button, grouped like the neocities sidebar: website tiles, a creations list, elsewhere pills.
  - New color variables: ios/pink-50 to 600, ios/lilac, the sky/* stops and the cloud/* colors.
- **Why:** It keeps "computer" (windows, toolbars, dock, status bar) and adds girliness through the pink chrome and the sky, while white space and modern radii keep it from feeling like a 90s pastiche. The neocities site already shows my personality, so this ties the portfolio to it.
- **Open:** Fonts are still to be decided. Inter is a stand-in for SF Pro-like UI text, and the display font for the name is still open.
- **Interview answer:** "I took two nostalgic references, MS Paint and my own neocities site, and asked: what if Apple designed this today? The metaphor stays, the execution is modern."

### D-23 · v4 rejected; v5 is restrained macOS windows on paper
- **Date:** Dec 12, 2026
- **Decision:** I rejected v4 (pink Paint app, sky gradient, dock and widgets) because it didn't say "mature and tasteful". For v5 I limited the references to four: a plain browser mockup, a Safari window with an object grid, a Finder-style "Spring Basics" window and stefanietam's minimal site. Kept from my Figma comments:
  - the date and time
  - the (Stack) window and the about_me.txt window
  - the object-and-note idea
  - the case study page
- **What v5 is:**
  - Neutral grey paper (`mac/paper` #ECECEA) holds the menu strip.
  - A white Finder-style window is the page (sheet). It has red, yellow and green window controls (`mac/close`, `mac/minimize`, `mac/zoom`), back/forward, a title, and more/search.
  - Inside: a centered lowercase statement, a row of objects with lowercase file-like labels, one object lifted to reveal its note, and a numbered project index in small caps.
  - (Stack) and about_me.txt are small windows on the top layer, using a new `mac/Title bar` component.
  - Menu open: the window sheet lifts and tilts off the paper, revealing the menu (v3's mechanism).
- **Why:** Restraint reads as confidence. Personality now comes from the layer mechanism, the objects and the writing, not from color. The window controls are the only color, so they carry the "computer" feeling.
- **Open:** Fonts (Inter is a stand-in). Whether any pink returns: the paper is grey for now.
- **Interview answer:** "My louder iteration looked fun but young. I cut the references down to four and let structure, objects and copy carry the personality."

### D-24 · The paper layer becomes a desktop (v5.1)
- **Date:** Dec 12, 2026
- **Decision:** I put a sky gradient (periwinkle → lilac → orchid → peach) on the layer under the page, so lifting the page reveals a colorful desktop. Claude's critique led to these fixes:
  - Menu links stay black; hover is the underline alone (no blue on blue).
  - Secondary text on the gradient is ink at 65%, not flat grey, so it stays readable everywhere on it.
  - Shadows over color are tinted plum (`desktop/shadow`) instead of neutral grey, which turned muddy. New effect styles: `Elevation/On color/*`.
  - Fine monotone grain on the gradient: it prevents banding and keeps it feeling like a physical layer.
  - The revealed note is pale peach (`desktop/peach-50`), so the warm end of the gradient shows up on the page layer too.
  - On home, the gradient sits under a 40% white wash, so it's soft; it appears at full strength only when the menu opens.
- **Why:** The home stays mature; the playful color is something you discover by lifting the page. The gradient also makes the computer metaphor obvious (a wallpaper under a window).
- **Interview answer:** "The color is a reward for interacting, not decoration. And I checked contrast across the whole gradient, not just one point."

### D-25 · Typeface: Geist + Geist Mono (replaces D-10)
- **Date:** Dec 12, 2026
- **Decision:** I compared three pairings on the same v5.1 frames: A Geist + Geist Mono, B Host Grotesk, C Newsreader + Geist. I picked A.
  - Geist Regular for the statement (30px) and the menu links (60px), Geist Regular/Medium for interface and body text.
  - Geist Mono for small labels only: (parentheses) labels, file-style names, the project index, the stack icons. Longer text such as the object notes stays in Geist, because mono wrapped badly in narrow notes.
  - Figma text styles: `Type/Display 60`, `Type/Statement 30`, `Type/Body 13`, `Type/Body 13 Medium`, `Type/Label 11 Mono`.
- **Why:** It says "creative developer": a calm, modern grotesk for the voice, and a mono sibling that makes the file names and the computer metaphor feel native. One superfamily keeps it consistent and keeps font payload small (both are free, variable, and self-hostable).
- **Alternatives:** Newsreader + Geist read the most editorial, but a serif pulled it toward "magazine" rather than "computer". Host Grotesk was the most Swiss but also the most neutral. Inter Tight (D-10) was dropped; Geist was its runner-up.
- **Rule:** Mono is a seasoning: labels only, never paragraphs.
- **Interview answer:** "I tested three pairings on the real layout, not on a specimen sheet. Geist and Geist Mono let the type itself carry the computer idea."

### D-26 · v6 homepage: real objects, phone = contact, no index row
- **Date:** Dec 12, 2026
- **Decision:**
  - The hero row uses six real-object PNGs: pink Rubik's cube, CD-R, index cards, crayon, pink Nokia, watercolor paints.
  - The pink phone is the contact link. It shows a "say hi" tooltip on hover, and clicking it opens a contact window that scales out of the phone.
  - The numbered index row (and its "1 2 3 4 5 ABC") is removed. It came from a reference and had no job on the page.
  - Projects get a proper Work section. About uses the guest check as "today's order". The contact footer repeats the phone.
  - Supporting objects fill the gaps where the layout needs an accent: binder clip, magazine stack, sushi, sticky note (now the note under the lifted object).
- **Why:** Every element should do a job. The objects now carry meaning (the phone calls me, the sticky note is the note, the guest check lists what I offer), instead of decorating.
- **Variant:** a radial "aura" desktop (blue → cyan → lime → orange → red → pink, `aura/*` tokens) with navy-tinted shadows, as an alternative to the lilac → peach desktop.
- **Open:** lilac or radial desktop; real project images; my own photos instead of found PNGs before launch (licensing).
- **Interview answer:** "I removed a row I couldn't explain. If I can't say what an element is for, a visitor won't know either."

### D-27 · Homepage = hero only; work and contact open as windows (B) (Dec 12)
**Context:** v6 felt empty below the hero. Figma note: homepage is just the hero, an obvious CTA for work and contact, a new way to link to work above the fold, Git → Claude in the stack, maybe a panel that switches content sideways. Comments kept about_me.txt and call_alexus.app.
**Built two interactive prototypes** on a design canvas (https://claude.ai/artifact/7sxmcmYRzZnsJFaEzu2CBZ), both on the lilac→peach gradient (not the radial one):
- **A · Panels:** one window, three panels (intro · work · contact) that slide sideways; segmented tabs, working ‹ › arrows, arrow keys.
- **B · Windows:** the hero never moves; the index cards / "see my work" open a draggable work window, the phone / "say hi" opens call_alexus.app scaling out of the phone. Red dot closes.
**Shared ideas:** work shown as fanned index cards (the object becomes the navigation); front card opens a case-study sheet laid on top; objects are draggable with alpha-true shadows; the menu lifts the whole page like paper; Esc always steps back one layer; reduced motion respected.
**Why it matters in interviews:** A is clearer and more linear (good for recruiters skimming). B is more memorable and closer to the desktop metaphor, but asks more of the visitor.
**Decision (Dec 12):** B · Windows. The hero stays still and the objects open the work and contact windows.

### D-28 · B refined: no gates, one interaction, real Low End case study, mobile as sheets (Dec 12)
**No preloader and no click-through intro page:** the site is light, and a gate costs visitors. A short staggered text reveal is still an option for the build, played once per visit.
**One signature interaction:** objects tilt slightly toward the cursor (perspective tilt plus a 5px lean, fading out with distance; off for reduced motion and while dragging). Sound, a custom cursor, scroll-jacking and page-transition curtains are ruled out.
**Cube stands alone:** the sticky note is gone. Its line ("i like problems that end with a satisfying click.") became the cube's hover tooltip, the same pattern as "say hi ↗" on the phone.
**Menu:** guest check and sushi removed; the lift transition is unchanged. The magazines are gone from the work window.
**Low End case study:** the horizontal-wall GIF is the hero, and the full page sits in a scrollable browser window with four supporting shots below. The images are converted to WebP (the 16 MB full-page PNG became 290 KB).
**Mobile:** draggable windows don't fit a phone, so they become bottom sheets with a grabber and a red-dot close. The objects become a swipeable row; the case study pushes in from the right; Stack folds into about_me.txt; the menu keeps the same paper lift.

### D-29 · One project, in depth (Dec 12)
**Decision:** Low End is the only project and case study. The work window says "one project, in depth." and shows one centered card, with two blank index cards behind it so the card-file idea survives. "Process" is removed from the menu (Work, About, Contact). The case study ends in "say hi" instead of "next project".
**Why:** one well-told case study beats three thin ones; a recruiter only needs to see how I think once. alexuscarter.com / "How I built this site" can come back as a second case study once the site ships, using the process log.
**Update (Dec 12):** "My Process with AI" is back as case study 02 (green tab, behind Low End), with "Process" restored in the menu. Two case studies, each with a "next case study" footer and a "say hi" exit.
**Dark mode: no.** The identity is the lilac→peach paper and white windows; a dark version would mean a second palette for the gradient, the plum shadows, the cut-out objects and every screenshot, for a site most people visit once. Instead, set `color-scheme: light` so a dark-mode OS doesn't invert controls or scrollbars.

### D-30 · The HTML/CSS build: BEM, data-* hooks, works without JS
**Date:** 2026-12-13
**Decision:** The site is built as static HTML/CSS in `site/`: `index.html`, `work/low-end.html`, `work/process-with-ai.html`, with `css/base.css` (tokens), `css/components.css` (BEM blocks) and `css/case-study.css`. CSS styles BEM classes only; JS hooks are `data-*` attributes only, listed in `docs/js-hooks.md`. Until `main.js` adds `html.has-js`, every page is a working stacked document: menu visible, windows in the flow, index cards are links, the video has native controls.
**Case study:** laid out exactly like the kept frame "03 Case study — Low End" (nav row, title + meta, cover, (01) to (04), pull quote, In my words, next card), with the object placeholders removed.
**Why:** progressive enhancement keeps it accessible and crawlable, and the hook contract lets me write the JS without touching markup or styles.
**Open:** verify role/year/link, replace placeholder copy, self-host the fonts.
**Correction (same day):** I first gated the finalized layout behind `html.has-js`, so with `main.js` still empty the site showed the no-JS fallback (menu open, a long stacked page). Alexus caught it: the site must match the Windows board exactly. Now the board's design is the default; the fallback only loads inside `<noscript>` (`css/no-js.css`); `:target` opens the windows before any JS. The homepage scales as one 1440 × 900 composition (`zoom: var(--fit)`) so it never collides on smaller laptops. Removed the "(This menu is paper…)" note from the menu.

### D-31 · Portfolio case study redesign: editorial, still a computer
**Date:** 2026-12-13
**Decision:** The "Everything Is a Layer" case study is redesigned in Figma (page "Case study v2") as a magazine layout that keeps the window theme. The brief is a flat `brief.md` window: it sits in the page flow and only its box-shadow suggests depth (no z-index, no absolute position), with the four goals in a 2 × 2 grid. v1 and the final design share one split window, both panes landscape. The two highlighted quotes are big and type in on scroll; the other two quotes are tilted yellow Notes windows with text wrapping around them. Two-photo moments are overlapping windows. Code is a dark terminal (snippet 1) and a TextEdit file (snippet 2).
**Why:** a case study is read, not used, so it can be more editorial than the homepage. Keeping every visual inside a window ties it back to "everything is a layer", and using a different treatment for each kind of quote gives the page rhythm without adding new colors.
**Tradeoff:** the typing quotes and the text wrap around the notes need JS and `shape-outside`. Reduced motion shows the full quote at once.
**Interview answer:** "The homepage is a desktop you play with; the case study is a magazine you read. I kept the windows as the frame for every image, so it still feels like the same computer."
**Built (same day):** `work/process-with-ai.html` rebuilt to the Figma page, styles added to `case-study.css` under "EDITORIAL" (`.page--editorial`), so Low End's styles are untouched. The white sheet keeps the desktop gradient visible on both sides, and big windows hang past the sheet edge onto it (`--bleed`, up to 80 px, only on wide screens). The prototype GIFs became looping MP4s with posters, using the same `data-video` pattern as Low End. Fix along the way: the homepage's `zoom: var(--fit)` was also shrinking case studies on short laptop screens; case pages now opt out (`.desktop:has(.page--case)`), since a document should scroll, not scale. The typed quotes are complete in the HTML; JS only animates them (js-hooks §9).

### D-32 · Keyboard-key CTAs and Notes on the objects
**Date:** 2026-12-14
**Decision:** The hero CTAs are keyboard keys with their shortcut printed on them (W: see my work, H: say hi), chosen from six options on a lab page. The keys really work (js-hooks §3). The hero intro is one color and types in on load. The objects that aren't links (cube, CD, guest check) plus the crayon, now a link to my Neocities page, open a small yellow Notes window on hover and focus, telling what each object means to me. The guest check replaced the paint palette. The case-study Notes windows sit straight. "Low End" is now "Low End Magazine" everywhere on the site.
**Why:** keys fit "it's a computer" better than generic pills, and a shortcut that actually works rewards people who notice it. The notes reuse the case study's Notes window, so the homepage and the case study share one component and one voice.
**Tradeoff:** touch screens have no keys or hover: the letters hide on touch, and notes open on tap in window mode (JS to-do). Phones keep the plain labels.
**Interview answer:** "The buttons are keys because the whole site is a desktop. Press W and the work window opens, so the metaphor isn't only visual."

### D-03 · JS hook convention (pending)
- **Decision (proposed):** CSS styles use classes; JavaScript/GSAP targets `data-*` attributes (e.g. `data-reveal`, `data-split`). Styling and behavior never share a selector.
- **Why:** I can restyle without breaking animations, and the handoff between Claude's HTML/CSS and my JS is explicit.
