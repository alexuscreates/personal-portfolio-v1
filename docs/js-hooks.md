# JS hooks: what the markup expects from `site/js/main.js`

The HTML and CSS are done; the behavior is yours. This file is the contract between them.

**Rules (D-03):**
- JS finds elements by `data-*` attributes only. Never select by a BEM class; those can change with the design.
- JS reports state with **state classes** (`is-open`, `is-front`, …), **ARIA** (`aria-expanded`, `hidden`, `inert`) and **CSS custom properties** (`--drag-x`, …). CSS turns those into visuals.
- JS never sets `style.transform` or colors directly. If you need a new visual state, add a class or variable here and ask for the CSS.
- Everything must work by keyboard. Every motion respects `prefers-reduced-motion: reduce`.

The behavior and timing to match is in the prototypes on the design canvas: https://claude.ai/artifact/7sxmcmYRzZnsJFaEzu2CBZ (board B · Windows, plus the mobile board).

---

## 0. Boot and layout

Nothing to switch on: the finalized design (the Windows board) is the default, with or without JS. Visitors with JavaScript turned off get `css/no-js.css` through `<noscript>` (menu shown in the flow, windows stacked under the hero).

**Layout modes** (match these in `matchMedia`):
- `(min-width: 1100px)`: **window mode**. The homepage is one composed 1440 × 900 screen. On smaller screens CSS scales the whole `.desktop` with `zoom: var(--fit)`, so **divide pointer movement by `--fit`** when dragging (`parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--fit'))`, or `desktop.getBoundingClientRect().width / desktop.offsetWidth`).
- `(max-width: 1099px)`: **sheet mode**. Work and contact open as bottom sheets; nothing drags.

**Before JS:** the `#work` / `#contact` links already open their windows through CSS `:target`. Once your JS handles them, `preventDefault()` the links, and on close clear any hash with `history.replaceState(null, '', location.pathname)` so `:target` doesn't keep a window open.

---

## 1. Menu (every page)

| Hook | Element |
| --- | --- |
| `[data-menu-toggle]` | The (Menu) button. Has `aria-controls="site-menu"`. |
| `[data-menu-toggle-label]` | Text inside the button. |
| `[data-menu]` | The paper menu (`#site-menu`). |
| `[data-desktop]` | The layer that lifts (page + windows). |

**Open:** `body.classList.add('is-menu-open')`, `aria-expanded="true"`, label → `(Close)`, set `inert` on `[data-desktop]`, move focus to the first menu link.
**Close:** the reverse; return focus to the toggle.
**Close triggers:** the toggle, `Escape`, a click on `[data-desktop]` while open (remove `inert` first or listen on the document), and clicking any menu link.
**Menu links with `data-window-open`** (home page only): close the menu, then open that window after the lift finishes (~950 ms; 0 with reduced motion).
CSS already handles: the lift (0.95 s), tilt, shadow, wash fade and the staggered links.

---

## 2. Clock

| Hook | Do |
| --- | --- |
| `[data-clock]` | Fill with e.g. `Sat Dec 13   3:24 PM` (`toLocaleDateString` + `toLocaleTimeString`), refresh every 15 s, set `datetime` to an ISO string. Not a live region. |

---

## 3. Windows: work and contact (home page)

| Hook | Element |
| --- | --- |
| `[data-window="work"]`, `[data-window="contact"]` | The windows (`#work`, `#contact`). |
| `[data-window-open="work"]` / `="contact"` | Openers: hero buttons, the index cards object, the phone object, menu links. They're real links (`href="#work"`), so `preventDefault()`. |
| `[data-window-close]` | Red-light close buttons and the `[data-scrim]`. |
| `#work-title`, `#contact-title` | Headings with `tabindex="-1"`, the focus target on open. |

**Open:**
1. Window mode only: set `--origin-x` / `--origin-y` on the window to the opener's center, relative to the window's own box, so it scales out of the object. Menu links and buttons with no object can leave the default (center).
2. Add `is-open`. Bring it to the front: set `style.zIndex` higher than the other window (this is the one inline style allowed, since z-order is state, not design).
3. Sheet mode only: `body.classList.add('is-sheet-open')` (shows the scrim), and set `inert` on `[data-desktop]`'s other content if you want it modal.
4. Move focus to the window's heading. Remember the opener.
5. Opening contact: ring the phone (section 6).

**Close:** remove `is-open` (and `is-sheet-open`), return focus to the opener.
**Escape:** close the frontmost open window; if none, close the menu.
**Deep links:** on load, if `location.hash` is `#work` or `#contact`, open that window (case-study menus link to `../index.html#work`).

CSS already handles: scale-in (0.7 s settle), scale-out (0.5 s), bottom-sheet slide (0.65 s), the scrim fade.

---

## 4. Dragging (window mode only)

| Hook | Element |
| --- | --- |
| `[data-draggable]` | Objects, the stack/about windows, work/contact windows. |
| `[data-drag-handle]` | Inside windows: only the title bar starts a drag. Objects drag from anywhere. |

Use Pointer Events (`pointerdown` on the element/handle, `pointermove`/`pointerup` on `window`). Divide movement by any canvas scale if you add one.
- While dragging: add `is-dragging`; write `--drag-x` and `--drag-y` (px) on the element. Bring windows to the front (z-index as above).
- On release: remove `is-dragging`. **Objects only:** set `--drag-rotate` to a small tilt from the distance moved (prototype: `clamp(-8, dx * 0.03, 8)` deg) and add `is-moved` once it's more than 6px from home.
- **A drag is not a click.** If the pointer moved less than 4px, treat it as a click (follow the link, open the window, wiggle the cube). If it moved more, cancel the click (`preventDefault` on the following `click`).
- Ignore drags on buttons inside windows (the close light), and on `pointerType === 'touch'` in sheet mode.

---

## 5. Tilt toward the cursor (window mode, fine pointer only)

| Hook | Do |
| --- | --- |
| `[data-tilt]` | On `pointermove` over the page (throttle with `requestAnimationFrame`), for each object write `--tilt-x`, `--tilt-y` (deg) and `--lean-x`, `--lean-y` (px). |

Prototype math, per object, with `(vx, vy)` from the object's center to the cursor and `d` the distance:
```
k = max(0, 1 - d / 650)                       // fades out with distance
--tilt-y =  clamp(-1, vx / 260, 1) * 12 * k   // deg
--tilt-x = -clamp(-1, vy / 260, 1) *  9 * k   // deg
--lean-x =  vx / d * 5 * k                    // px
--lean-y =  vy / d * 5 * k                    // px
```
Reset all four to `0` on `pointerleave`, while dragging that object, while the menu is open, and never run it with reduced motion or `(pointer: coarse)`.

---

## 6. Small moments

| Hook | Do |
| --- | --- |
| `[data-wiggle]` | The cube. On click (not drag): add `is-ringing`, remove it on `animationend`. |
| `[data-ring]` | The desk phone and the phone in the contact sheet. When contact opens: add `is-ringing` after ~500 ms, remove on `animationend`. |
| `[data-copy]` | Copy button. `navigator.clipboard.writeText(el.dataset.copy)`. Swap `[data-copy-label]` to `Copied ✓` for 1.8 s (or `Press ⌘C` if it fails), and write the same text into `[data-copy-status]` (a polite live region) so screen readers hear it. |

CSS already has the `ring` keyframes; reduced motion shortens them to nothing.

---

## 7. Index cards (work window)

| Hook | Element |
| --- | --- |
| `[data-card-file]` | The card file. |
| `[data-card]` | Each card. Exactly one has `is-front`; the others have `is-back`. |

**Window mode:** a click on an `is-back` card (anywhere, including its title link) does **not** navigate: `preventDefault()`, then swap `is-front` / `is-back`. A click on the `is-front` card follows its link. Keyboard: the title links stay real links; Enter on a back card's link can simply navigate (don't trap keyboard users in the pull-forward step).
**Sheet mode:** every card is a plain link; don't intercept.
CSS already handles the fan, the swap transition, the clip moving to the front card and the hints.

---

## 8. Case-study video

| Hook | Do |
| --- | --- |
| `[data-video]` | Remove the `controls` attribute (they're the no-JS fallback). If reduced motion is on, `pause()` it and leave the poster. |
| `[data-video-toggle]` | Remove `hidden`. On click, toggle play/pause; update `[data-video-toggle-label]` to `Pause` / `Play` and `aria-pressed`. |

This satisfies WCAG 2.2.2 (anything that moves for more than 5 s can be paused).

---

## State reference

| State | Where | Set by |
| --- | --- | --- |
| `.is-menu-open` | `<body>` | menu |
| `.is-sheet-open` | `<body>` | windows, sheet mode |
| `.is-open` | `[data-window]` | windows |
| `.is-dragging` | `[data-draggable]` | drag |
| `.is-moved` | objects | drag |
| `.is-front` / `.is-back` | `[data-card]` | cards |
| `.is-ringing` | `[data-wiggle]`, `[data-ring]` | small moments |
| `--drag-x/y`, `--drag-rotate` | `[data-draggable]` | drag |
| `--tilt-x/y`, `--lean-x/y` | `[data-tilt]` | tilt |
| `--origin-x/y` | work/contact windows | windows |
