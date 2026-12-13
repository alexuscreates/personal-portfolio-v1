# Portfolio v1 — Creative Brief

_Status: v1, Dec 12, 2026. Blanks marked `___` are still mine to fill._

## 1. One-liner
I'm Alexus Carter, a creative / front-end developer who builds modern, tasteful interfaces with motion and personality, and this site shows studios and agencies that I can take a design from concept to a polished, animated build.

## 2. Goal
- **Primary:** land a full-time Creative Developer or Front-End Developer role at a studio or agency.
- **Secondary:** freelance work.
- **The site itself is proof:** the build (HTML/CSS craft, JS + GSAP motion) is part of the pitch.

## 3. Audience
| Who | What they need in 30 seconds |
| --- | --- |
| Studio / agency recruiters | My role, my best project, how to reach me |
| Creative directors / design leads | Taste, a point of view, a process they'd trust |
| Tech leads / senior devs | Clean code, motion done well, performance and accessibility |

## 4. Content
- **Projects (2):** alexuscarter.com (___ what it is: previous portfolio? client site?), Low End
- **Process:** how I built this site with Claude (works as a third case study)
- **About:** short bio, photo, résumé
- **Footer:** email, LinkedIn, GitHub, résumé PDF

## 5. Personality & tone
**Is:** modern, tasteful, unique
**Never:** cookie-cutter

## 6. Concept — "Everything is a layer" (adopted Dec 12)
The site is a physical stack: **paper → page → objects → windows**. Every interaction picks up a layer:
- **Menu:** lift the page to reveal the paper menu underneath.
- **Projects:** a case study is a new sheet laid on top; going back slides it off and the home page is still there.
- **Objects:** move one aside and find a note underneath with its story.
- **Windows:** the top layer, for things you can work with (stack, contact).

**Motion principle — move like paper, not like software:** weight, a slight settle, shadows that grow as things lift (one `--elev` variable drives scale, rotation and shadow). One easing family; duration grows with distance. One signature moment (page lift), one playful extra (notes under objects), consistent physics everywhere else.

## 6b. Visual direction — "Desktop Scrapbook" (v2, refined from Moodboard 3)
**A Swiss-poster grid that objects from my life break out of, with a computer-like feel throughout.**

- **Feels tech/computer-inspired** everywhere: windows, menu bar, cursor states, file-style labels. Folders are kept small and used only for navigation.
- **Grid vs. scatter:** text and structure lock to a strict grid; PNG cut-outs of objects from my life break it, and text wraps around them and sits between words.
- **Type:** a Swiss grotesk in regular weight (like the Lecture and Filmpodium posters), set very large with tight leading, against small dense paragraphs. (Parentheses) as the label motif.
- **Color:** mostly white, with two pinks (light and dark) as blocks and as text/background pairs. Link-blue means "clickable" and nothing else. Blue/yellow is a rare accent. Paper texture only inside pink blocks.
- **Objects:** real objects from my life (grey circle/square placeholders until they're photographed).
- **v3 rules (Dec 12):** white background · 12-column grid · box shadows for modal-window depth · paper texture under the page, and the menu is that paper (revealed with z-index) · black text and black parentheses, blue only on link hover with an underline effect · tech stack shown as drawn ideas, not logos · inspiration: jackiehu.design (objects frame the edges, OS widgets that actually work).
- **v5.1 type (Dec 12):** Geist (Regular/Medium) for the statement, menu and interface text; Geist Mono for small labels, file names, the project index and the stack. One family with a mono sibling, hierarchy through size, not weight. See D-25.
- **Motion (GSAP):** objects can be dragged, text reflows around them, and windows open from objects. It supports reading and never blocks content; respects `prefers-reduced-motion`.

## 7. Constraints
- Claude: HTML + CSS. Me: JavaScript + GSAP.
- Stack: static HTML/CSS/JS + GSAP, Vite for dev. Hosting: ___ (Netlify / Vercel / GitHub Pages).
- Accessible: WCAG AA contrast, keyboard navigation, and a readable fallback for every scattered layout.
- Fast, and responsive down to 360px: on phones the desktop becomes a stacked list.
- Launch target: ___

## 8. Success looks like
- A recruiter knows what I do and opens my best project in under 30 seconds.
- Someone remembers it afterward as "the pink desktop scrapbook one", not "another portfolio".
- ___
