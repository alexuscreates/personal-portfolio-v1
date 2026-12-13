/* =========================================================
   Motion demo — "Everything is a layer"
   paper (menu) → page (sheet) → objects → windows

   This file is a REFERENCE for the motion system, written so the
   ideas are easy to read and rebuild. Alexus writes the real JS.

   Rules this code follows:
   1. Move like paper, not like software: things slide, settle, lift.
   2. One easing family (power*): out to settle, inOut to travel.
   3. Duration grows with distance (see dur()).
   4. Height is one number, --elev. CSS turns it into scale, tilt, shadow.
   5. Reduced motion: nothing travels, things just appear.
   ========================================================= */

gsap.registerPlugin(SplitText, Draggable, ScrollTrigger);

/* ---------- Motion tokens ---------- */
const EASE = {
  settle: "power4.out",   // something landing on the page
  travel: "power3.inOut", // something moving from A to B
  lift: "power2.out",     // something being picked up
};

// Duration grows with distance: 0.35s for small hops, up to 1.1s for a full screen.
const dur = (px) => gsap.utils.clamp(0.35, 1.1, 0.3 + Math.abs(px) / 1400);

const ELEV = { rest: 0, hover: 0.6, held: 1.6, placing: 2.2 };

/* ---------- State ---------- */
const state = { menuOpen: false, caseOpen: false, slow: false, forceReduce: false, busy: null };
const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
const reduced = () => mq.matches || state.forceReduce;
const isSmall = () => window.matchMedia("(max-width: 760px)").matches;

/* ---------- Elements ---------- */
const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];

const body = document.body;
const sheet = $("[data-sheet]");
const paperBar = $(".paper__bar");
const menuToggle = $("[data-menu-toggle]");
const menuLabel = $("[data-menu-label]");
const menuLinks = $$(".menu__links li, .menu__aside");
const heroName = $("[data-split]");
const windows = $$(".hero [data-window]");
const objects = $$(".objects > .ph");
const rises = $$(".hero [data-rise]");
const caseSheet = $("[data-case-sheet]");
const caseTitle = $("[data-case-title]");

const cssNumber = (name) =>
  parseFloat(getComputedStyle(document.documentElement).getPropertyValue(name)) || 0;

/* =========================================================
   1. Intro: the page slides onto the paper and settles,
      the name rises line by line, windows and objects are set down.
   ========================================================= */
let nameSplit;
let introTl;

function buildIntro() {
  nameSplit?.revert();
  nameSplit = SplitText.create(heroName, { type: "lines", mask: "lines" });

  const tl = gsap.timeline({ defaults: { ease: EASE.settle } });

  tl.from(paperBar, { autoAlpha: 0, y: -8, duration: 0.5 })

    // the sheet arrives from below, tilted, and settles flat
    .fromTo(sheet,
      { y: window.innerHeight, rotation: 2.5, transformOrigin: "50% 0%" },
      { y: 0, rotation: 0, duration: dur(window.innerHeight) + 0.2 }, "<0.1")

    // the name rises out of its own line masks
    .from(nameSplit.lines, { yPercent: 110, duration: 0.9, stagger: 0.08 }, "-=0.55")

    .from(rises, { y: 24, autoAlpha: 0, duration: 0.7, stagger: 0.1 }, "-=0.6")

    // windows are set down: they start lifted (big soft shadow) and drop to rest
    .fromTo(windows,
      { "--elev": ELEV.placing, y: -28, autoAlpha: 0 },
      { "--elev": ELEV.rest, y: 0, autoAlpha: 1, duration: 0.8, stagger: 0.12 }, "-=0.6")

    // objects are placed one by one: shadows tighten as they touch the page
    .fromTo(objects,
      { "--elev": ELEV.placing, y: -36, autoAlpha: 0 },
      { "--elev": ELEV.rest, y: 0, autoAlpha: 1, duration: 0.7, stagger: 0.07 }, "-=0.55");

  return tl;
}

function playIntro() {
  introTl?.kill();
  resetDraggables();
  body.classList.remove("is-loading");
  if (reduced()) {
    gsap.set([paperBar, sheet, ...windows, ...objects, ...rises], { clearProps: "transform,opacity,visibility,--elev" });
    return;
  }
  introTl = buildIntro();
}

/* =========================================================
   2. Menu: the page is lifted off the paper and set down lower,
      tilted from its top-right corner, revealing the menu beneath.
   ========================================================= */
function openMenu() {
  if (state.menuOpen || state.caseOpen) return;
  state.menuOpen = true;
  body.classList.add("is-menu-open");
  menuToggle.setAttribute("aria-expanded", "true");
  menuLabel.textContent = "(Close)";
  window.scrollTo({ top: 0 });

  const depth = cssNumber("--menu-depth");
  state.busy?.kill();

  if (reduced()) {
    gsap.set(sheet, { y: depth, rotation: 0 });
    return;
  }

  state.busy = gsap.timeline()
    // 1. pick it up: a tiny lift before it travels
    .to(sheet, { y: -6, scale: 1.004, duration: 0.18, ease: EASE.lift, transformOrigin: "100% 0%" })
    // 2. carry it down and tilt it, pivoting on the top-right corner
    .to(sheet, { y: depth, rotation: -1.4, scale: 1, duration: dur(depth) + 0.15, ease: EASE.travel })
    // 3. the menu was always there: its links settle as they are uncovered
    .from(menuLinks, { y: 18, autoAlpha: 0, duration: 0.5, stagger: 0.05, ease: EASE.settle }, "-=0.45");
}

function closeMenu() {
  if (!state.menuOpen) return;
  state.menuOpen = false;
  menuToggle.setAttribute("aria-expanded", "false");
  menuLabel.textContent = "(Menu)";
  state.busy?.kill();

  const depth = cssNumber("--menu-depth");
  gsap.to(sheet, {
    y: 0, rotation: 0, scale: 1,
    duration: reduced() ? 0 : dur(depth),
    ease: EASE.travel,
    onComplete: () => body.classList.remove("is-menu-open"),
  });
}

menuToggle.addEventListener("click", () => (state.menuOpen ? closeMenu() : openMenu()));
// while lifted, clicking the page puts it back
sheet.addEventListener("click", (e) => {
  if (!state.menuOpen) return;
  e.preventDefault();
  e.stopPropagation();
  closeMenu();
}, true);
$$("[data-menu-link]").forEach((a) => a.addEventListener("click", closeMenu));

/* =========================================================
   3. Elevation on hover and drag (--elev drives the CSS)
   ========================================================= */
const lift = (el, elev, d = 0.25) =>
  gsap.to(el, { "--elev": elev, duration: reduced() ? 0 : d, ease: EASE.lift, overwrite: "auto" });

let zTop = 10;
let draggables = [];

function makeDraggable(el) {
  el.addEventListener("pointerenter", () => !el.classList.contains("is-dragging") && lift(el, ELEV.hover));
  el.addEventListener("pointerleave", () => !el.classList.contains("is-dragging") && lift(el, ELEV.rest, 0.4));

  return Draggable.create(el, {
    type: "x,y",
    // windows drag by their title bar only, so text inside stays selectable
    trigger: el.matches("[data-window]") ? el.querySelector(".window__bar") : el,
    zIndexBoost: false,
    onPress() {
      el.style.zIndex = ++zTop;           // the thing you pick up comes to the top
      el.classList.add("is-dragging");
      lift(el, ELEV.held, 0.2);
      if (el.matches("[data-has-note]")) el.removeAttribute("aria-label");
    },
    onRelease() {
      el.classList.remove("is-dragging");
      lift(el, ELEV.rest, 0.55);          // set it down: the shadow tightens as it lands
    },
  })[0];
}

function initDraggables() {
  draggables.forEach((d) => d.kill());
  draggables = isSmall() ? [] : $$("[data-draggable]").map(makeDraggable);
}

function resetDraggables() {
  gsap.set($$("[data-draggable]"), { x: 0, y: 0, "--elev": 0, clearProps: "zIndex" });
  draggables.forEach((d) => d.update());
}

/* =========================================================
   4. Stack tiles act out their skill on hover
   ========================================================= */
function drawPath(path) {
  const len = path.getTotalLength();
  return { strokeDasharray: len, strokeDashoffset: len };
}

const skillAnims = {
  // HTML: the structure is built, box by box
  html: (svg) => gsap.timeline({ paused: true })
    .fromTo(svg.querySelectorAll(".s-in"), { scale: 0.2, autoAlpha: 0 },
      { scale: 1, autoAlpha: 1, duration: 0.4, stagger: 0.08, ease: "back.out(2)", immediateRender: false }),

  // CSS: the cascade fans out, layer over layer
  css: (svg) => gsap.timeline({ paused: true, defaults: { duration: 0.4, ease: EASE.travel } })
    .to(svg.querySelector(".s-a"), { x: -4, y: -4 }, 0)
    .to(svg.querySelector(".s-c"), { x: 4, y: 4 }, 0),

  // JavaScript: the braces open and the code runs
  js: (svg) => gsap.timeline({ paused: true, defaults: { duration: 0.35, ease: EASE.lift } })
    .to(svg.querySelector(".s-l"), { x: -3 }, 0)
    .to(svg.querySelector(".s-r"), { x: 3 }, 0)
    .to(svg.querySelector(".s-play"), { scale: 1.25, x: 1 }, 0),

  // GSAP: a ball travels along its own easing curve
  gsap: (svg) => {
    const curve = svg.querySelector(".s-curve");
    const ball = svg.querySelector(".s-ball");
    const len = curve.getTotalLength();
    const p = { t: 0 };
    return gsap.timeline({ paused: true })
      .fromTo(curve, drawPath(curve), { strokeDashoffset: 0, duration: 0.6, ease: EASE.travel, immediateRender: false }, 0)
      .to(p, {
        t: 1, duration: 0.6, ease: EASE.travel,
        onUpdate: () => {
          const pt = curve.getPointAtLength(p.t * len);
          ball.setAttribute("cx", pt.x);
          ball.setAttribute("cy", pt.y);
        },
      }, 0);
  },

  // Figma: the bezier handles are pulled
  figma: (svg) => gsap.timeline({ paused: true, defaults: { duration: 0.4, ease: EASE.travel } })
    .to(svg.querySelector(".s-d1"), { x: -3, y: -5 }, 0)
    .to(svg.querySelector(".s-d2"), { x: 3, y: -5 }, 0)
    .to(svg.querySelectorAll(".s-h1, .s-h2"), { autoAlpha: 0.3 }, 0),

  // Git: the branch is drawn and the commit lands
  git: (svg) => {
    const branch = svg.querySelector(".s-branch");
    return gsap.timeline({ paused: true })
      .fromTo(branch, drawPath(branch), { strokeDashoffset: 0, duration: 0.6, ease: EASE.travel, immediateRender: false }, 0)
      .fromTo(svg.querySelector(".s-commit"), { scale: 0 }, { scale: 1, duration: 0.3, ease: "back.out(2.5)", immediateRender: false }, 0.25);
  },
};

$$(".tile[data-skill]").forEach((tile) => {
  const tl = skillAnims[tile.dataset.skill](tile.querySelector("svg"));
  tile.addEventListener("pointerenter", () => !reduced() && tl.restart());
  tile.addEventListener("pointerleave", () => (reduced() ? tl.progress(0) : tl.reverse()));
});

/* =========================================================
   5. Work rows: the cover sheet lifts as you hover the row
   ========================================================= */
$$(".work__row").forEach((row) => {
  const thumb = row.querySelector(".work__thumb");
  row.addEventListener("pointerenter", () => lift(thumb, 1, 0.35));
  row.addEventListener("pointerleave", () => lift(thumb, 0, 0.5));
});

/* =========================================================
   6. Case study: a new sheet laid on top of home
   ========================================================= */
const CASES = ["Low End", "alexuscarter.com", "How I built this site"];
let caseIndex = 0;
let caseSplit;
let lastFocus;

function setCase(i) {
  caseIndex = (i + CASES.length) % CASES.length;
  caseSplit?.revert();
  caseTitle.textContent = CASES[caseIndex];
  $("[data-case-index]").textContent = String(caseIndex + 1).padStart(2, "0");
  $$("[data-case-next-label]").forEach((el) => (el.textContent = CASES[(caseIndex + 1) % CASES.length]));
  caseSplit = SplitText.create(caseTitle, { type: "lines", mask: "lines" });
}

function caseContentIn() {
  return gsap.timeline({ defaults: { ease: EASE.settle } })
    .from(caseSplit.lines, { yPercent: 110, duration: 0.9, stagger: 0.08 })
    .from($$("[data-rise-case]", caseSheet), { y: 30, autoAlpha: 0, duration: 0.8, stagger: 0.1 }, "-=0.7")
    .fromTo($$(".case__obj", caseSheet),
      { "--elev": ELEV.placing, y: -30, autoAlpha: 0 },
      { "--elev": ELEV.rest, y: 0, autoAlpha: 1, duration: 0.7, stagger: 0.1 }, "-=0.4");
}

function openCase(i) {
  if (state.caseOpen) return;
  if (state.menuOpen) closeMenu();
  state.caseOpen = true;
  lastFocus = document.activeElement;
  setCase(i);

  caseSheet.scrollTop = 0;
  caseSheet.classList.add("is-open");
  caseSheet.setAttribute("aria-hidden", "false");
  body.classList.add("case-open");
  caseSheet.focus({ preventScroll: true });
  ScrollTrigger.refresh();

  if (reduced()) {
    gsap.fromTo(caseSheet, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2 });
    return;
  }

  const distance = window.innerHeight;
  gsap.timeline()
    // home recedes a touch: it is now one layer further down
    .to(sheet, { scale: 0.985, y: 8, transformOrigin: "50% 0%", duration: dur(distance), ease: EASE.travel }, 0)
    // the new sheet is laid on top: in from below, tilted, then flat
    .fromTo(caseSheet,
      { yPercent: 100, rotation: 1.5, transformOrigin: "0% 0%", autoAlpha: 1 },
      { yPercent: 0, rotation: 0, duration: dur(distance) + 0.1, ease: EASE.settle }, 0)
    .add(caseContentIn(), "-=0.55");
}

function closeCase() {
  if (!state.caseOpen) return;
  state.caseOpen = false;
  const done = () => {
    caseSheet.classList.remove("is-open");
    caseSheet.setAttribute("aria-hidden", "true");
    body.classList.remove("case-open");
    lastFocus?.focus?.({ preventScroll: true });
  };
  if (reduced()) {
    gsap.set(sheet, { clearProps: "scale,y" });
    gsap.to(caseSheet, { autoAlpha: 0, duration: 0.2, onComplete: done });
    return;
  }
  const distance = window.innerHeight;
  gsap.timeline({ onComplete: done })
    // pick the sheet up and take it away the way it came
    .to(caseSheet, { yPercent: 100, rotation: 1.5, duration: dur(distance), ease: EASE.travel }, 0)
    .to(sheet, { scale: 1, y: 0, duration: dur(distance), ease: EASE.travel }, 0.1);
}

function nextCase() {
  if (!state.caseOpen) return;
  const go = () => {
    setCase(caseIndex + 1);
    caseSheet.scrollTop = 0;
  };
  if (reduced()) return go();
  // the current sheet slides off to the left like a page turned aside,
  // and the next one is laid down in its place
  gsap.timeline()
    .to(caseSheet, { xPercent: -8, rotation: -2, autoAlpha: 0, duration: 0.45, ease: EASE.travel })
    .add(go)
    .set(caseSheet, { xPercent: 0, rotation: 1.5, yPercent: 100, autoAlpha: 1 })
    .to(caseSheet, { yPercent: 0, rotation: 0, duration: dur(window.innerHeight), ease: EASE.settle })
    .add(caseContentIn(), "-=0.55");
}

$$("[data-case]").forEach((a) =>
  a.addEventListener("click", (e) => {
    e.preventDefault();
    openCase(CASES.indexOf(a.dataset.case));
  })
);
$("[data-case-close]").addEventListener("click", closeCase);
$$("[data-case-next]").forEach((b) => b.addEventListener("click", nextCase));

// sections inside the case study settle in as you scroll the sheet
$$("[data-reveal]", caseSheet).forEach((el) => {
  gsap.from(el, {
    y: 40, autoAlpha: 0, duration: 0.8, ease: EASE.settle,
    scrollTrigger: { trigger: el, scroller: caseSheet, start: "top 90%", toggleActions: "play none none reverse" },
  });
});
// and on the home sheet
$$(".work [data-reveal]").forEach((el) => {
  gsap.from(el, {
    y: 40, autoAlpha: 0, duration: 0.8, ease: EASE.settle,
    scrollTrigger: { trigger: el, start: "top 92%", toggleActions: "play none none reverse" },
  });
});

/* ---------- Keyboard ---------- */
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return;
  if (state.caseOpen) closeCase();
  else if (state.menuOpen) closeMenu();
});

/* ---------- Live clock in the paper bar ---------- */
const clock = $("[data-clock]");
function tick() {
  const d = new Date();
  const day = d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" }).replace(",", "");
  const time = d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  clock.innerHTML = `${day}&nbsp;&nbsp;${time}`;
}
tick();
setInterval(tick, 15000);

/* =========================================================
   Demo controls (not part of the site)
   ========================================================= */
const controls = {
  intro() {
    if (state.caseOpen) closeCase();
    if (state.menuOpen) { state.menuOpen = false; body.classList.remove("is-menu-open"); menuLabel.textContent = "(Menu)"; }
    gsap.set(sheet, { clearProps: "transform" });
    window.scrollTo({ top: 0 });
    playIntro();
  },
  menu() { state.menuOpen ? closeMenu() : openMenu(); },
  case() { state.caseOpen ? closeCase() : openCase(0); },
  slow(btn) {
    state.slow = !state.slow;
    gsap.globalTimeline.timeScale(state.slow ? 0.25 : 1);
    btn.setAttribute("aria-pressed", state.slow);
    btn.textContent = `Slow motion: ${state.slow ? "on (¼×)" : "off"}`;
  },
  reduce(btn) {
    state.forceReduce = !state.forceReduce;
    btn.setAttribute("aria-pressed", state.forceReduce);
    btn.textContent = `Reduced motion: ${state.forceReduce ? "on" : "off"}`;
  },
};
$$("[data-demo]").forEach((btn) =>
  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    controls[btn.dataset.demo](btn);
  })
);

/* ---------- Start: wait for the font so the line split is measured correctly ---------- */
document.fonts.ready.then(() => {
  initDraggables();
  playIntro();
});
let resizeTimer;
window.addEventListener("resize", () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(initDraggables, 200);
});
