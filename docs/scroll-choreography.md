# Scroll Choreography — Arabic RTL Portfolio (Vite + Vanilla JS)

> **Status:** Spec only. No implementation code in this document beyond illustrative integration snippets. Selector names are the contract the code must follow (or rename consistently everywhere).
> **Stack:** GSAP 3.13+ (`ScrollTrigger`, `DrawSVGPlugin`, `MotionPathPlugin`), Lenis (exact pinned version in the lockfile — never `^`/`~` ranges), Vite, vanilla JS/CSS, full RTL Arabic.

---

## 0. Golden Rule (applies to every row below unless marked “time-based exception”)

| Rule | Meaning |
|---|---|
| **Scrubbed, always** | Every scroll animation uses `scrub: 0.6` (tolerance band 0.5–0.8). Timeline progress = scroll progress. When the user stops scrolling, the picture freezes exactly where it is. |
| **Perfectly reversible** | Scrolling up plays the identical timeline backwards, frame for frame: up = reverse. No `toggleActions` play-on-enter animations, no one-shot reveals, no `once: true` on story timelines. |
| **Allowed properties only** | `transform` (x/y/z, xPercent/yPercent, rotation/rotationX/rotationY, scale, skew), `opacity`, `clip-path`, SVG attributes (`attr`, `stroke`, `fill`, `fill-opacity`), `stroke-dashoffset` / DrawSVG progress. **Never** animate width/height/top/left/margin/padding/font-size. Shadows are separate elements animated with scale/opacity (see §5). |
| **Mobile = same story, recomposed** | Below 768px nothing is disabled. Layout, distances, origins and SVG paths are recomposed per breakpoint via `gsap.matchMedia()`. The beats, order and direction logic are identical. |
| **Reduced motion = final tableau** | `prefers-reduced-motion: reduce` → no pins, no scrub. Each section is set once to a hand-picked static end-state (see §11). |
| **Time-based exceptions (complete list)** | #1 Loader (§1) · #2 Form-submit plane flight (§8) · #3 Tools marquee velocity loop (§7) · #4 Header hide/show micro-tween (§10). Everything else is scrubbed. |

### 0.1 Direction conventions — read this before touching any `x` value

This is an RTL (`dir="rtl"`) page, but **GSAP coordinates are physical, not logical**:

- `x: +100` always moves **physically right**, regardless of `dir`. `x: -100` always moves **physically left**.
- Inline-start edge in RTL = **right** edge. Inline-end edge = **left** edge. So “slides out toward inline-end” = physical left = negative `x`.
- `transformOrigin: "100% 50%"` = physical **right-center** of the element (never flipped by RTL).
- ScaleX progress bar anchored `right: 0`, `transformOrigin: "100% 50%"` grows right→left as you read/scroll (see §10).
- Every “from the right/left” claim in this document is **physical** unless it says “inline-start/inline-end”.

### 0.2 What “% of timeline” means

Segments are percentages of **ScrollTrigger progress** (0–100% of the pin distance), not seconds and not percentages of viewport height. A pinned section with `end: "+=200%"` and a 100vh trigger is pinned for 200vh of scroll; 40% on its timeline = 80vh of scrolling.

---

## 1. Loader (Time-based exception #1, ≤ 1.5 s total)

Trigger/end are time-based, not scroll-based. Lenis is stopped (`lenis.stop()`) until the loader finishes, then `lenis.start()`.

| Section | Trigger/start | End/pin distance | Timeline segments (% of timeline) | What moves (selector concept) | From → To (exact values) | scrub | Notes / risks |
|---|---|---|---|---|---|---|---|
| 1. Loader | Page load (time-based exception #1); no ScrollTrigger | Hard cap 1.5 s; failsafe force-hide at 2.5 s | 0–60% (0–0.90 s) name draws | `.loader__name-stroke` (single continuous `<path>`); `.loader__pencil` (SVG group, tip at path start) | DrawSVG progress `"0% 0%" → "0% 100%"`, ease `none`; pencil `motionPath: { path: same path, align: same path, alignOrigin: [0.5, 1] }` (tip = pencil's bottom-center follows the stroke exactly); pencil `rotation: 0` held, slight `rotation: -6` constant tilt baked into the artwork | n/a — time-based, **the only** drawing beat allowed to run on a clock | **Single pencil stroke:** the Arabic name must be one continuous path (connected Arabic script makes this natural). Two paths = two pencil lifts = broken illusion. Pencil tip must be the MotionPath anchor (`alignOrigin [0.5, 1]`), or the tip visibly misses the line by a few px. |
| 1. Loader | (same timeline) | (same) | 60–70% (0.90–1.05 s) pencil lifts | `.loader__pencil` | `y: 0 → -26px; rotation: -6 → -18; opacity: 1 → 0`, ease `power2.out` | n/a — time-based | Lift = pencil leaves the paper. Do not fade the name yet; the filled name must sit still while the panel slides. |
| 1. Loader | (same timeline) | (same) | 63–100% (0.95–1.50 s) page slides up | `.loader` (full-viewport fixed panel); hero content revealed underneath | `.loader: yPercent: 0 → -100`, ease `power3.inOut`; `.loader__name-stroke` opacity `1 → 0` over the first 40% of this segment only (name fades *as* the panel leaves, never before) | n/a — time-based | Total timeline duration must be ≤ 1.5 s end-to-end. Hero's own ScrollTrigger timeline starts at progress 0 underneath — do not pre-play any hero tween during the loader. |
| 1. Loader | Return visit | — | — | `.loader` | `display: none` immediately, no timeline | n/a | `sessionStorage` key e.g. `mst-loader-seen`: read/set inside `try/catch` (Safari private mode throws on `setItem`). If storage throws, treat as “not seen” and show the loader. Set the key when the slide-up *starts*, not on load, so a mid-loader refresh replays it once. Reduced-motion: skip entirely (see §11). |

**Loader risks:** (a) If fonts switch late, the drawn name (SVG path) is immune — good — but the hero headline underneath may swap font mid-slide; preload the display font before starting the loader timeline. (b) `lenis.stop()` must be released even on the failsafe path, or the page is permanently unscrollable. (c) The 2.5 s failsafe must also call `lenis.start()`.

---

## 2. Hero Desk (pinned, `+=200%`)

Scene layout contract (so every sign below is unambiguous): the desk is a flat illustration; the **teapot sits center-right (inline-start), its spout pointing physically left-down toward the cup**, which sits down-left of the spout. The **notebook lies down-left** of the desk centre. The headline block sits inline-start (right side) over the desk.

| Section | Trigger/start | End/pin distance | Timeline segments (% of timeline) | What moves (selector concept) | From → To (exact values) | scrub | Notes / risks |
|---|---|---|---|---|---|---|---|
| 2. Hero desk | `top top` | `+=200%`, `pin: true`, `pinSpacing: true`, `anticipatePin: 1` | 0–40% teapot tilts, tea flows, cup fills | `.hero__teapot` | `rotation: 0 → -28` (negative = top/spout lean physically left, toward the cup); `transformOrigin: "68% 82%"` (pivot low near the handle/base so the spout dips without the whole pot sliding); `x: 0; y: 0` (position fixed, only rotation) | 0.6 | If the spout artwork points right instead of left in the final SVG, flip the sign to `+28` and mirror the stream path — decide once from the artwork, never both. Rotation is around a low pivot: too high an origin makes the pot translate sideways and the stream detaches from the spout tip. |
| 2. Hero desk | (same pin) | (same pin) | 0–40% tea stream flows | `.hero__stream` (SVG path, spout tip → cup mouth) | DrawSVG progress `"0% 0%" → "0% 100%"` across 2–30% with ease `none`; `stroke: #C8691C` constant; `opacity: 0 → 1` in 0–4%, held. Stream `stroke-width` constant in this segment (thinning is §2 next row) | 0.6 | The stream start point must coincide with the spout tip **at full tilt** (rotation −28°), not at rest — author the path against the tilted pose, or the stream will visibly disconnect mid-pour. |
| 2. Hero desk | (same pin) | (same pin) | 5–40% liquid level rises to 80%, colour deepens | `.hero__tea-liquid` (inside cup, masked by cup's `clip-path`) | `yPercent: 82 → 18` (liquid surface rises from 18% fill to 82% fill of the cup interior); `attr` fill via CSS stroke/fill tween `#E9B872 → #8A4B12` (pale gold → deep tea); `opacity: 1` constant | 0.6 | “Rises to 80%” = 82% of interior height filled at end of segment — slight headroom so the surface never touches the rim. Animate the liquid rect inside a clipped cup shape; never animate the cup's height. Colour tween on `fill`/`stroke` is an allowed SVG property. |
| 2. Hero desk | (same pin) | (same pin) | 40–55% teapot uprights, stream thins and stops | `.hero__teapot`; `.hero__stream` | Teapot `rotation: -28 → 0`, ease `power1.inOut` (scrubbed, so ease only shapes velocity lightly); stream DrawSVG `"0% 100%" → "100% 100%"` (tail retracts toward the cup end) **and** `stroke-width: 5 → 0.5`, `opacity: 1 → 0` in 40–52%, so thinning and stopping read as one gesture | 0.6 | Retract-from-cup vs retract-from-spout: retracting the *head* (start side) makes the stream snap back to the spout — wrong. Retract the tail + thin + fade together; the eye reads “flow dies at the source.” |
| 2. Hero desk | (same pin) | (same pin) | 40–55% steam curls rise | `.hero__steam--1/2/3` (three SVG curl paths above the cup) | Each: DrawSVG `"0% 0%" → "0% 100%"` staggered starts 40% / 44% / 48%, each ~12% long; `y: 0 → -34px` over the same span; `opacity: 0 → 0.85 → 0` (in over first 25% of its span, out over last 30%) | 0.6 | Steam is pure stroke-dashoffset + transform — stays inside the golden rule. Three staggered curls, not one looping `y` keyframe animation (a CSS loop would break freeze-on-stop). |
| 2. Hero desk | (same pin) | (same pin) | 55–72% headline slides out (physical left) | `.hero__headline` (and its eyebrow/CTA group `.hero__intro`) | `x: 0 → -24vw`; `yPercent: 0 → -6`; `opacity: 1 → 0` in the last 60% of the segment. **Physical left = toward inline-end in RTL** (the trailing edge of Arabic reading direction) — that is why the headline exits left even though it starts on the right | 0.6 | Do not use logical `translateX` thinking here: GSAP `x` is physical. Exit distance −24vw guarantees full clearance at 1440px+desktop; on mobile recompose to −38vw (narrower viewport, headline wider relative to it). Opacity must reach 0 only in the last part of the segment or the text ghosts over the zooming scene. |
| 2. Hero desk | (same pin) | (same pin) | 55–100% camera zoom into notebook | `.hero-scene__world` (whole desk illustration wrapper) | `scale: 1 → 1.45`; `transformOrigin: "30% 72%"` (physical left-lower, where the notebook sits — zoom *into* that point, don't scale about centre); `x: 0 → 3vw; y: 0 → -4vh` as a small correction so the notebook lands centre-frame at 100% | 0.6 | Scaling about the notebook's origin is what sells “camera pushes in” vs “everything grows.” Verify at progress 1 that the notebook cover (next row) fills the lower-left frame without clipping off the left edge — adjust origin/x, not scale, to fix framing. |
| 2. Hero desk | (same pin) | (same pin) | 72–100% notebook cover opens | `.hero__notebook-cover` | `rotationY: 0 → 155`; `transformOrigin: "100% 50%"` — **physical right edge = the spine of an Arabic notebook** (inline-start side). The free (left) edge swings toward the viewer then around to lie flat-left of the spine, exposing the inner page. `opacity: 1` constant | 0.6 | **Spine side is the #1 RTL trap.** A Latin notebook hinges on the left; an Arabic notebook hinges on the right. Origin `"100% 50%"` + positive `rotationY` brings the free left edge toward the viewer first (opens correctly). If QA shows it swinging *behind* the desk, flip to `-155` — decide from a screenshot, then lock it. Needs `perspective` on `.hero-scene__world` (e.g. `1200px`) or the opening reads as flat skew. |
| 2. Hero desk | (same pin) | (same pin) | 0–100% full reverse | everything above | Scrubbing up retraces: cover closes → zoom out → headline returns from physical left → steam sinks/fades → stream re-thickens → teapot re-tilts → liquid drains. No separate reverse timeline exists | 0.6 | This row is a QA requirement, not a tween: scroll to 100%, stop mid-timeline at ~63%, confirm freeze; scroll up slowly and confirm every beat undoes in exact reverse order. |

**Hero mobile recompose (<768px):** desk world `scale` baseline 0.72 about the same notebook origin; teapot tilt `0 → -18`; zoom `scale: 0.72 → 1.15`; headline exit `x: 0 → -38vw`; notebook origin unchanged (`"100% 50%"`); pin distance `+=180%`. The SVG uses a fixed `viewBox` + `preserveAspectRatio="xMidYMid slice"` so the stream/steam paths scale coherently — author one path set, don't author a second mobile path unless the slice crops the cup (see §11.1).

**Hero risks:** stream/spout-tip alignment at full tilt; notebook rotationY sign; headline still partially visible at progress 1 on ultrawide (increase exit to `-30vw` if the intro group is wide).

---

## 3. Sketch → Website (pinned, `+=180%`)

Layout contract: a **laptop** (SVG frame) centre-frame contains the sketch; the **pencil** draws on its screen; a **side stage word** sits inline-end (physical left column on desktop). The sketch strokes and the pencil share one master guide path (see trick below).

| Section | Trigger/start | End/pin distance | Timeline segments (% of timeline) | What moves (selector concept) | From → To (exact values) | scrub | Notes / risks |
|---|---|---|---|---|---|---|---|
| 3. Sketch → website | `top top` | `+=180%`, `pin: true`, `pinSpacing: true`, `anticipatePin: 1` | 0–30% pencil moves, sketch lines draw in sync | `.sketch__pencil` on invisible guide `.sketch__guide`; strokes `.sketch-stroke--1…n` | Pencil: `motionPath: 0 → 1` along guide, `alignOrigin: [0.5, 1]` (tip on path), `autoRotate: false` (pencil holds its drawn tilt; it is a hand tool, not a vehicle). Each stroke: DrawSVG progress `0 → 1` placed at the parametric position where the guide passes that stroke | 0.6 | **The sync trick:** the guide path is authored as the concatenation of all strokes in drawing order. Pencil and strokes are then driven by the *same* 0–30% span, each stroke's tween starting at (its cumulative length ÷ total guide length) × 30%. Synchrony is by construction — no callbacks, no `onUpdate` math, fully reversible. Requires `invalidateOnRefresh: true` on the MotionPath tween so resize rebuilds the path measurements. |
| 3. Sketch → website | (same pin) | (same pin) | 30–55% graphite → ink | `.sketch-stroke--1…n` (all); `.sketch__pencil` exits | Strokes: `stroke: #8A8780 → #121212` (graphite → ink), `stroke-width: 2 → 3.5` (SVG attribute tween); all strokes together 30–50%, then pencil `y: 0 → -30px; opacity: 1 → 0` in 48–55% (lifts away, mirroring the loader) | 0.6 | Colour/width are SVG properties — allowed. Tween `strokeWidth` via GSAP's CSS handling on SVG works, but prefer `attr: { "stroke-width": … }` for exactness and to avoid CSS specificity fights with the stylesheet. |
| 3. Sketch → website | (same pin) | (same pin) | 55–80% colour + real typography fill the blocks, one by one | `.sketch-block--1…5` (fills); `.sketch-type--1…5` (real text inside blocks) | Block *i* (of 5): `fill-opacity: 0 → 1` across its own ~4.5% sub-segment (55–59.5%, 59.5–64%, …), `fill` set per block (tea/paper/ink palette); its typography `.sketch-type--i`: `opacity: 0 → 1`, `y: 8px → 0` in the following 2% sub-segment. Sequential, never overlapping fill + type of the same block | 0.6 | “One by one” is literal: 5 blocks × 5% = the whole 55–80% span. If a block's real type doesn't fit at mobile widths, the block scales with the laptop SVG (viewBox) — type inside an SVG scales as artwork; acceptable here because the final reveal swaps to real HTML (§3 next row). |
| 3. Sketch → website | (same pin) | (same pin) | 80–100% real website wipes in inside the laptop | `.sketch-laptop__real` (HTML site clone inside screen mask); `.sketch__drawing` (all sketch layers) | Real site: `clip-path: inset(100% 0% 0% 0%) → inset(0% 0% 0% 0%)` (wipe upward from the bottom edge, like the site being “pulled up” into the frame); wrapper `y: 26px → 0`, `scale: 0.97 → 1`. Sketch layers: `opacity: 1 → 0` in 82–92% (crossfade under the wipe) | 0.6 | `clip-path` percentages of the *screen* box, not the page. The bottom-up direction matters: `inset(100% 0 0 0)` clips everything except a zero-height strip at the bottom edge, so the reveal grows upward. The real site inside must already be at its final scroll position (progress 0 of its own content) — it does not scroll during the wipe. |
| 3. Sketch → website | (same pin) | (same pin) | 0–100% side stage word crossfades by segment | `.sketch-stageword` × 4: فكرة / تخطيط / تصميم / موقع حقيقي | فكرة visible 0–25% → تخطيط 25–50% → تصميم 50–75% → موقع حقيقي 75–100%. Each swap: outgoing `opacity: 1 → 0`, `yPercent: 0 → -18` over 3%; incoming `opacity: 0 → 1`, `yPercent: 18 → 0` over the next 3%. Words stacked absolutely, only adjacent pair ever partially visible | 0.6 | Words are scrubbed tweens at segment boundaries — **not** `ScrollTrigger.onToggle` swaps (those jump on fast scroll and break reverse). At exactly 25/50/75% both words are mid-crossfade; that midpoint shimmer is correct scrubbed behaviour. Fixed side column on desktop; on mobile it moves to top-centre above the laptop (recompose, §11.1) and does not change timing. |
| 3. Sketch → website | (same pin) | (same pin) | 0–100% full reverse | everything above | Scroll up: real site wipes back down → blocks un-fill in reverse order → ink lightens to graphite → pencil returns and sketch un-draws behind it | 0.6 | The pencil un-drawing in reverse looks like erasing — correct and charming. Confirm the guidepath stays invisible at all progresses (`opacity: 0`, `pointer-events: none`, but NOT `display: none` — MotionPath/DrawSVG need measurable geometry). |

**Sketch risks:** (a) Guide/stroke length bookkeeping breaks if any stroke `d` changes after measurement — rebuild in `ScrollTrigger.refresh()` after fonts/SVG load, with `invalidateOnRefresh`. (b) `alignOrigin` mis-set by even [0.5, 0.5] puts the pencil body-centre on the line and the tip visibly off it. (c) The real-site clone duplicates IDs if pasted from page markup — strip/replace IDs in the clone.

---

## 4. Work × 4 (each panel pinned separately)

**Direction definition (physical, unambiguous):** “From the RIGHT” = the device starts translated toward the **physical right edge** of the screen (`x: "+26vw"` or more, partly off-screen) and travels leftward into place. “From the LEFT” = `x: "-26vw"`, travelling rightward. In the RTL layout grid the text column is physical right (inline-start) and the visual column physical left — device entry directions below are stated physically so no one has to reason about logical properties mid-implementation.

| Panel | Entry (physical) | Laptop `x` | Phone `x` |
|---|---|---|---|
| P1 | laptop from RIGHT, phone from LEFT | `+26vw → 0` | `-20vw → 0` |
| P2 | laptop from LEFT, phone from RIGHT | `-26vw → 0` | `+20vw → 0` |
| P3 | = P1 | `+26vw → 0` | `-20vw → 0` |
| P4 | = P2 | `-26vw → 0` | `+20vw → 0` |

| Section | Trigger/start | End/pin distance | Timeline segments (% of timeline) | What moves (selector concept) | From → To (exact values) | scrub | Notes / risks |
|---|---|---|---|---|---|---|---|
| 4. Work P1–P4 | `top top` (per panel) | P1 `+=175%` · P2 `+=150%` · P3 `+=200%` · P4 `+=175%`; `pin: true`, `pinSpacing: true`, `anticipatePin: 1` — **one timeline per panel, four separate ScrollTriggers** | 0–25% devices enter (alternating sides per table above) | `.work-panel--n .device-laptop`; `.work-panel--n .device-phone` | P1 laptop: `x: 26vw → 0; rotation: 5 → 0; opacity: 0 → 1` over 0–22%. P1 phone: `x: -20vw → 0; rotation: -7 → 0; opacity: 0 → 1` over 6–28% (slight lag so the pair doesn't arrive as one rigid block). P2/P4 mirror the signs; P3 = P1 | 0.6 | `vw` distances (not `%` of self) so entry travel is viewport-relative and identical across panel sizes. Opacity 0 at start prevents a flash of the resting device before its tween engages on first paint — set initial states in CSS/GSAP `set` before creating triggers. |
| 4. Work P1–P4 | (per panel) | (per panel) | 18–48% info lines mask-reveal | `.work-info__line-inner` (each line inside overflow-hidden mask `.work-info__line`) | Line *i* (of 4–5): `yPercent: 110 → 0`, each line a ~6% staggered sub-segment starting at 18%, `opacity: 1` constant (the mask, not a fade, does the reveal) | 0.6 | Mask reveal = `overflow: hidden` wrapper + inner `yPercent`. Never animate the wrapper's height. Lines must be measured after fonts load or the mask clips descenders of Arabic glyphs — `ScrollTrigger.refresh()` post-`document.fonts.ready`. |
| 4. Work P1–P4 | (per panel) | (per panel) | 25–75% screenshots scroll inside devices, synced | `.device-laptop .shot-inner`; `.device-phone .shot-inner` | Laptop inner (content height ≈ 2.2× screen): `yPercent: 0 → -38` over 25–75%. Phone inner (≈2× screen): `yPercent: 0 → -45` over 30–78%. Same direction, same segment, phone slightly deeper/faster — reads as two screens browsing the same site | 0.6 | Both inners are `position: absolute; top: 0` inside `overflow: hidden` screens with reserved aspect ratios (CLS guard). `yPercent` is relative to the *inner's own* height — −38/−45 are chosen against the 2.2×/2× content heights; if stock content height changes, recompute: `-(1 − screenH/contentH) × 100`. |
| 4. Work P1–P4 | (per panel) | (per panel) | 0–100% giant outlined number parallaxes slower | `.work-panel__number` (e.g. “01”, `-webkit-text-stroke`, transparent fill) | `y: 70px → -70px` (`yPercent: -8 → 8` if the number is large) across the **whole** timeline; `opacity: 0.55` constant; no scale | 0.6 | “Slower” is structural: devices travel ~26vw inside 25% of the timeline then stop; the number travels 140px across 100%. The differential is perceptible without any separate speed math. Keep it behind devices (`z-index` below) and `pointer-events: none`. |
| 4. Work P1–P4 | (per panel) | (per panel) | 82–100% exit = entry reversed; next panel takes over | devices + `.work-info__line-inner` + panel background `.work-panel--n` | Devices: exact reverse of entry (P1 laptop `x: 0 → 26vw; rotation: 0 → 5; opacity: 1 → 0` over 85–100%; phone mirrored 82–97%). Info lines: `yPercent: 0 → -30; opacity: 1 → 0` 82–95%. Number: continues `y` drift only. **Background: panel bg colour crossfades to the *next* panel's bg across 88–100%** (or all four panels share one bg — preferred) | 0.6 | **Pin sequencing (no gap/flicker):** each panel is its own pinned ScrollTrigger with `pinSpacing: true`. During a panel's pin, following content is pushed below its spacer, so the panel *cannot* visually overlap the next one — the “exit while next enters” beat is therefore sequential, not simultaneous: this panel exits (82–100%), unpins, and the next panel's trigger starts at `top top` immediately after. The unpin moment is invisible **iff** at progress 1 the panel's resting state equals its exit state (devices/info already gone, bg already matched) — which is why the exit segment exists. `pinSpacing: false` is forbidden here: four simultaneously-fixed full-screen panels fight over stacking and produce flicker at handover. `anticipatePin: 1` absorbs the 1-frame pin jump on fast scroll Lenis can produce. |
| 4. Work P1–P4 | (per panel) | (per panel) | 0–100% full reverse | everything above | Scrolling up inside a panel undoes screenshots → lines → entry. Scrolling up *past* a panel's start unpins it and the previous panel re-pins at progress 1 (its exited state) then reverse-enters as you continue up | 0.6 | Landing exactly on the inter-panel boundary on the way up is the most fragile moment in the page. QA it deliberately: approach each boundary from both directions at slow and fast scroll speeds. |

**Work mobile recompose (<768px):** panels become vertical stacks — devices row (laptop `width: 86vw`, phone overlapping lower-inline-end corner, `width: 44vw`), info below; entry distances shrink (`x: ±14vw` laptop / `∓12vw` phone); pin distances grow to `+=200%` (taller stacked content); number `y: 40px → -40px`, font-size ~38vw. Entry sides and segment % unchanged. Nothing is unpinned on mobile.

**Work risks:** (a) Four pinned full-screen sections = four spacers; total page height grows ~7 viewports — intended, but anchor/`scrollTo` targets must use ScrollTrigger positions, not raw offsets. (b) Screenshot `yPercent` endpoints must be recomputed if a project gets new screenshots. (c) The exit-segment/bg-match trick fails visibly if any panel has a non-shared background image — keep all four bgs flat colour.

---

## 5. Services — Sticky Notes Pile

**Decision: pinned.** Recommendation is a pinned timeline (`+=180%` desktop) over a tall non-pinned section. Reason: the pile must land one-note-at-a-time against a *fixed* stage so “land” = scroll progress, and so reverse peels in exact LIFO order. A tall non-pinned section makes each landing depend on viewport-relative flow position and the notes drift apart on tall screens. On mobile the same pinned timeline is recomposed tighter (below) — still pinned, per the golden rule.

Per-note resting rotations are **fixed constants in code** (`-4`, `3`, `-2` degrees) — pseudo-random in appearance, deterministic in behaviour. Never `Math.random()` at runtime (it would differ between forward/reverse renders and break refresh reproducibility).

| Section | Trigger/start | End/pin distance | Timeline segments (% of timeline) | What moves (selector concept) | From → To (exact values) | scrub | Notes / risks |
|---|---|---|---|---|---|---|---|
| 5. Services sticky notes | `top top` | `+=180%` desktop / `+=170%` mobile; `pin: true`, `pinSpacing: true`, `anticipatePin: 1` | 0–8% stage settles (empty corkboard/paper stage visible) | `.services__stage` | no movement; establishes the landing area. (Segment exists so note 1 never enters in the same frame the pin engages) | 0.6 | — |
| 5. Services sticky notes | (same pin) | (same pin) | 8–28% note 1 lands | `.note--1` (+ `.note--1 .note__shadow`) | `y: -75vh → 0`; `x: -6vw → 0`; `rotation: -14 → -4` (overshoot-style settle baked into the scrubbed tween — as progress passes ~85% of the segment the rotation passes −4 then returns; scrubbed “bounce” without a time-based ease); shadow element: `scaleY: 0.6 → 1; opacity: 0 → 0.32` in the last 35% of the segment (“grows on land”) | 0.6 | The shadow is a separate element under the note, animated by transform/opacity only — `box-shadow` itself is never tweened (not on the allowed list, and layout-thrashing on some engines). Note enters from physically above-left for note 1. |
| 5. Services sticky notes | (same pin) | (same pin) | 30–50% note 2 lands on top | `.note--2` (+ shadow) | `y: -75vh → 0`; `x: 5vw → 0.5vw` (final slight right offset); `rotation: 11 → 3`; `zIndex` above note 1 (set in CSS, constant); shadow `scaleY: 0.6 → 1; opacity: 0 → 0.32` last 35% | 0.6 | Notes enter from alternating physical sides (note 1 from left-above, note 2 from right-above, note 3 from above-centre) so the pile doesn't read as a conveyor belt. |
| 5. Services sticky notes | (same pin) | (same pin) | 52–72% note 3 lands on top | `.note--3` (+ shadow) | `y: -75vh → 0`; `x: 0 → -0.5vw`; `rotation: -10 → -2`; shadow as above, `opacity: 0 → 0.36` (top note casts the darkest shadow) | 0.6 | Final pile: three notes, rotations −4° / +3° / −2°, each offset ≤ 1vw — “random but fixed.” Text on lower notes must stay partially visible by design (offsets chosen so the pile covers ≤40% of the note beneath). |
| 5. Services sticky notes | (same pin) | (same pin) | 72–92% pile settles/spreads a breath | `.note--1/2/3` | Note 1: `x: 0 → -1.2vw; rotation: -4 → -4.6`. Note 2: `x: 0.5vw → 0.8vw; rotation: 3 → 3.4`. Note 3: `y: 0 → -0.6vh; rotation: -2 → -2.3`. Shadows `opacity +0.06` each | 0.6 | A small collective settle sells “the pile has weight” without new beats. Keep amplitudes tiny — this segment must not look like a fourth entrance. |
| 5. Services sticky notes | (same pin) | (same pin) | 92–100% hold | — (nothing moves) | All values held | 0.6 | Hold segment prevents the pin from releasing mid-settle on short scrolls. |
| 5. Services sticky notes | (same pin) | (same pin) | 0–100% reverse peels LIFO | notes in reverse order | Scroll up: settle undoes → note 3 lifts off (rotation/y reverse) → note 2 → note 1. Exact mirror of landing | 0.6 | LIFO peel is automatic in a single scrubbed timeline — no per-note triggers to drift out of sync. This is the main reason for one pinned timeline over three independent reveals. |

**Services mobile recompose (<768px):** notes `width: 80vw`, pile offsets shrink (`±0.5vw`), entry `y: -60vh`, rotations unchanged (−4/3/−2), pin `+=170%`. Stage heading moves above the pile area.

**Services risks:** (a) `y: -75vh` entry start must clear the pinned viewport top on short landscape phones — if a note is visible clipped at segment start, increase to `-90vh`. (b) Shadow elements must be siblings *under* each note, not CSS shadows, or they leak onto the note beneath when stacked.

---

## 6. Paper Plane Journey (pinned, `+=200%`)

Layout contract: one large SVG (fixed `viewBox`, e.g. `0 0 1000 620`, `preserveAspectRatio="xMidYMid slice"`) spans the pinned stage; its path is a loose loop (start inline-start/top → swoops → ends inline-end/bottom). HTML step cards are positioned in % over the same stage, anchored to path fractions ¼/½/¾/end. The **plane artwork points along +x (physical right) at rotation 0** so `autoRotate` aligns it to path tangent correctly.

| Section | Trigger/start | End/pin distance | Timeline segments (% of timeline) | What moves (selector concept) | From → To (exact values) | scrub | Notes / risks |
|---|---|---|---|---|---|---|---|
| 6. Paper plane | `top top` | `+=200%`, `pin: true`, `pinSpacing: true`, `anticipatePin: 1` | 0–85% dotted path draws | `.plane__path-draw` (solid, over guide `.plane__path-guide`) | `.plane__path-draw`: `stroke-dashoffset: <pathLength> → 0` (i.e. DrawSVG-equivalent `"0% 0%" → "0% 100%"` behaviour on this segment) over 0–85%. `.plane__path-guide` (dotted: `stroke-dasharray: 0.1 14; stroke-linecap: round` in CSS): `opacity: 1 → 0.25` over 0–20% | 0.6 | **Two-layer trick (required):** a dotted stroke cannot “draw on” with dashoffset — offsetting a dash pattern only shifts the dots, the full dotted line is always visible. So: guide path renders the dots statically (faint), draw path (solid, same `d`) reveals on top via dashoffset. Reverse works for both layers. Never put the dotted dasharray on the draw path itself. |
| 6. Paper plane | (same pin) | (same pin) | 0–85% plane flies the path | `.plane__craft` (SVG `<g>`, artwork nose at +x) | `motionPath: { path: .plane__path-draw, align: same path, alignOrigin: [0.5, 0.5], autoRotate: true, start: 0, end: 1 }` with **the identical 0–85% span** as the draw tween. `invalidateOnRefresh: true` | 0.6 | Plane and line share span + path, so the plane sits exactly on the drawn frontier at every progress — including when frozen mid-flight. `autoRotate: true` rotates the craft to the path tangent; if the artwork is drawn nose-up instead of nose-right, add a constant `autoRotateRotation` offset baked once and verified by screenshot at progress 0.35. |
| 6. Paper plane | (same pin) | (same pin) | 21.25–27.25% step 1 reveals (plane at ¼ path) | `.plane-step--1` (mask + inner) | Position-based label: tween placed at timeline position of plane-progress 0.25 (0.85 × 0.25 = 21.25% of timeline, since flight spans 0–85%). Inner: `yPercent: 120 → 0; opacity: 0 → 1` over 21.25–27.25% | 0.6 | **Arrival-synced reveals (locked convention):** every step's reveal segment = [arrival, arrival + 6%] of timeline, placed at `flightSpan × arrivalFraction` using timeline labels (e.g. `tl.addLabel("plane25", dur*0.85*0.25)`), not ScrollTrigger callbacks. Scrubbing back past 21.25% hides step 1 exactly when the plane retreats past its anchor — reverse-correct for free. |
| 6. Paper plane | (same pin) | (same pin) | 42.5–48.5% step 2 at plane ½ path | `.plane-step--2` | Same locked pattern: placed at 0.85 × 0.50 = 42.5%; `yPercent: 120 → 0; opacity: 0 → 1` over 42.5–48.5% | 0.6 | Steps alternate physical sides of the path (1: above-left of anchor, 2: below-right…) per the layout doc; only timing is specified here. |
| 6. Paper plane | (same pin) | (same pin) | 63.75–69.75% step 3 at plane ¾ path | `.plane-step--3` | Same locked pattern: placed at 0.85 × 0.75 = 63.75%; `yPercent: 120 → 0; opacity: 0 → 1` over 63.75–69.75% | 0.6 | Verify arrival fractions against final `d` with `getPointAtLength` at refresh; fractions are of path *length*, not of the string. |
| 6. Paper plane | (same pin) | (same pin) | 85–91% step 4 at plane arrival (path end) | `.plane-step--4` | Placed at 85%; `yPercent: 120 → 0; opacity: 0 → 1` over 85–91%. Plane holds at path end (motionPath end=1 reached at 85%, no further travel) | 0.6 | Plane must not keep moving 85–100% — it has arrived; step 4 and the hold own the tail. |
| 6. Paper plane | (same pin) | (same pin) | 91–100% hold | all | Held end tableau: path fully drawn (guide faint under solid), plane parked at end, 4 steps visible | 0.6 | Hold segment; also guarantees the face at progress 1 is pretty if a user lands exactly at unpin. |
| 6. Paper plane | (same pin) | (same pin) | 0–100% full reverse | everything above | Steps hide in reverse order exactly as the plane retreats past each anchor; line un-draws behind the plane; plane returns to start. Plane nose stays tangent-aligned in reverse (autoRotate is progress-derived, not velocity-derived) | 0.6 | QA the mid-flight freeze: stop at ~50% — plane frozen *on* the un-drawn frontier with step 2 half-revealed is correct, not a bug. |

**Plane mobile recompose (<768px):** same `viewBox` path (slice scaling keeps anchors coherent — the reason for one fixed viewBox); step cards shrink (`max-width: 62vw`), repositioned by % to stay inside the sliced frame; pin `+=220%` (vertical travel needs more scroll on a narrow screen); flight span unchanged 0–85%, arrival fractions unchanged. **Do not hand-author a second mobile `d`** unless slice cropping cuts an anchor — if it must be redrawn, recompute arrival fractions from `getPointAtLength` per breakpoint inside the matchMedia callback.

**Plane risks:** (a) `autoRotate` on a `<g>` inside a scaled SVG — verify rotation sign once (tangent flips on the loop's return leg; plane *should* flip nose there, that's correct flight). (b) Step-card % positions must track path anchors after any `d` change; anchor fractions are percentages of *length*, not of the `d` string. (c) Guide-dot layer at `opacity: 0.25` end-state must not read as a second line in screenshots — if it does, fade to 0.12.

---

## 7. Tools — Double Marquee (Time-based exception #3, velocity-reactive)

**Why this does not break the golden rule:** the golden rule governs *scroll-position-driven* story beats (progress = f(scrollY), freeze on stop, exact reverse). The marquee's position is progress = f(∫velocity dt) — it is a *velocity instrument*, not a scroll-position animation, like a speedometer needle. It is classified as time-based exception #3 alongside the loader and the form flight. Its freeze behaviour: when scrolling stops, velocity decays to the base drift (below); direction and speed are always *derived from* Lenis velocity, never from a free-running clock alone. Under reduced-motion it does not move at all.

| Section | Trigger/start | End/pin distance | Timeline segments (% of timeline) | What moves (selector concept) | From → To (exact values) | scrub | Notes / risks |
|---|---|---|---|---|---|---|---|
| 7. Tools marquee | Always mounted when section in/near viewport; rAF loop via `gsap.ticker` | No pin, no ScrollTrigger progress. Section itself scrolls normally | Continuous (time-based exception #3) | `.tool-row--a .tool-track` (row 1); `.tool-row--b .tool-track` (row 2) | Each track `x` integrates per frame: `offset += dir × speed × dt`. Row A base `dir = -1` (content travels physical left); Row B base `dir = +1` (opposite). `speed = clamp(baseSpeed + abs(velocity) × 0.35, baseSpeed, 320)` px/s, `baseSpeed = 42` px/s. Sign of *scroll* velocity flips both rows (scroll up ⇒ Row A travels right, Row B left) | n/a — velocity-reactive (exception #3). Velocity smoothed, not scrubbed | **Implementation without touching scrubbed timelines:** the loop reads `lenis.velocity` (signed px/frame-ish value from Lenis's own scroll handler — see §10.1) each tick, lerps a `smoothedVelocity` toward it (`+= (target − current) × 0.08`), and derives direction = `sign(smoothedVelocity)` when abs(velocity) > threshold, else last direction. Speed uses abs(smoothedVelocity) clamped so a fast flick can't teleport the tracks. The loop must never write scroll position — it only writes track `transform: translateX(px)` via `gsap.set`. |
| 7. Tools marquee | (loop) | (loop) | Continuous seamless wrap | `.tool-track` (content duplicated ×2, second copy `aria-hidden="true"`) | `x` kept modulo `trackWidth / 2`: when `offset ≤ -half` → `offset += half`; when `offset ≥ 0` (for +dir rows) → `offset -= half`. `trackWidth` measured once per refresh (fonts change it!) | n/a | Duplicate content ×2 exactly (×3 only if half-width < viewport width at 1920px — measure, don't guess). Re-measure on `document.fonts.ready` + resize; a stale width = visible jump at wrap. The duplicated half must be `aria-hidden` and non-focusable (it contains no links — tools are text/logos only). |
| 7. Tools marquee | (loop) | (loop) | Pause conditions | both rows | 1) `document.hidden` → rAF stops automatically (gsap.ticker pauses) — correct. 2) Section off-screen → loop still ticks; guard with an IntersectionObserver/`ScrollTrigger` onToggle to skip integration when off-screen (CPU/battery). 3) Reduced-motion → loop never starts (§11) | n/a | Skipping integration off-screen must use the same accumulated `offset` on re-entry (no reset), or rows jump when the section re-enters. |
| 7. Tools marquee | (loop) | (loop) | Direction flip on scroll up | both rows (opposite phases preserved) | When `smoothedVelocity` crosses zero with opposite sign beyond a ±0.5 deadband: flip `dir` for both rows simultaneously; Row B remains `−`Row A always | n/a | Deadband prevents direction chatter near scroll-stop (velocity hovering ±small). Flip is instantaneous in sign but speed passes through the clamp smoothly because speed derives from abs(velocity) — no visual snap. |

**Marquee risks:** (a) `lenis.velocity` units vary by Lenis version/settings (`velocity` option scales it) — calibrate the `×0.35` factor and `320px/s` clamp against the pinned Lenis version by logging velocity during a manual fast scroll in dev, then lock constants. (b) If the two rows' contents have unequal half-widths (different tool counts), measure each track separately — never assume Row A width = Row B width. (c) iOS Safari: rAF-synced transform writes are fine; do **not** use `will-change: transform` permanently on both tracks (see §12) — the loop is cheap enough without it.

---

## 8. Contact (pinned `+=150%`) + Form Paper-Plane Flight (Time-based exception #2)

Layout contract: phone mockup inline-start (physical right on desktop), message bubble above-left of the phone, form inline-end column. Sections: phone flips in (0–25%), vibration segment (60–78%), bubble reveals (78–95%).

| Section | Trigger/start | End/pin distance | Timeline segments (% of timeline) | What moves (selector concept) | From → To (exact values) | scrub | Notes / risks |
|---|---|---|---|---|---|---|---|
| 8. Contact | `top top` | `+=150%`, `pin: true`, `pinSpacing: true`, `anticipatePin: 1` | 0–25% phone flips in | `.contact__phone` (with `.contact__phone-inner` screen) | `rotationY: -115 → 0; y: 70px → 0; opacity: 0 → 1` (opacity completes by 12%, flip continues behind it); `transformOrigin: "50% 50%"`; parent `.contact__stage` needs `perspective: 1100px` | 0.6 | A flip from −115° shows the phone's back edge-on mid-segment — intended. If backface shows mirrored artwork, set `backface-visibility: hidden` on the phone face or author a proper back face; decide from artwork, then lock. |
| 8. Contact | (same pin) | (same pin) | 20–45% contact lines reveal | `.contact-line__inner` (name/channels/CTA lines, mask wrappers) | Each line `yPercent: 110 → 0`, staggered ~6% sub-segments from 20% | 0.6 | Same mask pattern as §4. Lines are links — focusable at all progresses is fine (they're visible from 20% on; before that they're masked but still tabbable — acceptable, but consider `visibility`… no: scrubbed opacity/mask only; keyboard users tabbing to a masked link is an a11y note for REVIEW, not a choreography blocker). |
| 8. Contact | (same pin) | (same pin) | 45–60% phone settles to resting tilt | `.contact__phone` | `rotation: 0 → -3; y: 0 → -2vh` (gentle lean, like a phone propped on the desk) | 0.6 | The lean sets up the vibration: a perfectly upright phone jittering looks wrong; a leaning phone buzzing on a surface reads instantly. |
| 8. Contact | (same pin) | (same pin) | 60–78% vibration (timeline-driven shake) | `.contact__phone` | Keyframed jitter *inside the scrubbed timeline* (array tween on the same timeline, ~9% per keyframe step): `x: 0 → 2.5 → -2 → 2 → -1.5 → 1 → 0` px and `rotation: -3 → -1.8 → -4.2 → -2.2 → -3.6 → -3` deg across the segment, ending exactly at rest values. **Not** a CSS `@keyframes` animation | 0.6 | **Critical:** a CSS shake animation is time-based — it would keep buzzing while scroll is frozen and could never reverse. As timeline keyframes it freezes mid-buzz when the user stops scrolling (a ≤2.5px offset pose — looks like a caught vibration frame, correct scrubbed behaviour) and retraces exactly on scroll-up. Max amplitude 2.5px keeps it a buzz, not a seizure-risk shake. |
| 8. Contact | (same pin) | (same pin) | 78–95% message bubble reveals | `.contact__bubble` (speech bubble above phone) | `scale: 0.55 → 1; opacity: 0 → 1; y: 14px → 0`; `transformOrigin: "85% 100%"` (physical bottom-right corner = bubble's tail anchor toward the phone) | 0.6 | Origin at the tail (bottom-right, closest to phone top) so the bubble visibly *grows out of* the phone rather than scaling from its centre. Bubble text is static content — no typing effect (typing = time-based, forbidden here). |
| 8. Contact | (same pin) | (same pin) | 95–100% hold | all | Held: phone leaning, bubble open | 0.6 | — |
| 8. Contact | form submit (user action) | n/a | Time-based exception #2 (0.9 s flight + success) | `.contact__plane-fly` (fixed-position SVG plane clone) + `.contact__success` | On valid submit: build flight path in a fixed overlay from the submit button's `getBoundingClientRect` centre to the header logo (physical top-left corner target — “sent off the page”); plane `motionPath` along it, `autoRotate: true`, `duration: 0.9`, ease `power2.in`; on complete: plane `opacity → 0` (50 ms), `.contact__success`: `opacity: 0 → 1; y: 12px → 0` (0.35 s). Overlay `pointer-events: none` throughout | n/a — time-based exception #2 | This is the **second** allowed clock in the site (loader is #1; marquee #3, header #4). It is exempt because its trigger is a user action, not scroll. Path is rebuilt at submit time from live rects (never cached across resize). Invalid form → shake the *form* with a scrub-safe equivalent? No — form validation errors are static text + `aria-invalid`; do not reuse the phone vibration. Reduced-motion: skip flight, show success instantly (§11). `preventDefault()` always; real send via the site's endpoint/fetch per app spec. |
| 8. Contact | (same pin) | (same pin) | 0–100% full reverse (scroll beats only) | flip/lines/vibration/bubble | Scroll-up retraces 95→0 exactly. The form-flight plane is not part of the timeline and never replays on scroll | 0.6 | If the user submits, scrolls up through the whole contact timeline, and the success message is still shown — that is correct: submit state is app state, not choreography. |

**Contact mobile recompose (<768px):** stack — phone centre-top (`width: 52vw`), bubble above it full-width-ish (`max-width: 84vw`, origin `"50% 100%"`), lines + form below; pin `+=180%`; vibration amplitudes unchanged (px values are viewport-independent); flip `rotationY: -100 → 0`.

**Contact risks:** (a) `perspective` must be on the stage, not the phone itself, or rotationY flattens. (b) The flight overlay is `position: fixed` inside a pinned section — appending it to `<body>`, not the section, avoids pin-spacer transform surprises.

---

## 9. Footer (no pin)

| Section | Trigger/start | End/pin distance | Timeline segments (% of timeline) | What moves (selector concept) | From → To (exact values) | scrub | Notes / risks |
|---|---|---|---|---|---|---|---|
| 9. Footer | `top 85%` (enters viewport) | No pin; ends at document bottom (`bottom bottom`) | 0–100% of its own short reveal (non-pinned scrub) | `.footer__inner` | `y: 36px → 0; opacity: 0 → 1` across the reveal; ink background (`#121212`) is a static section style, not animated | 0.6 | Footer is the only non-pinned story section besides the marquee — a short scrubbed rise is enough ceremony after six pinned acts. Keep it subtle; the ink block itself is the visual event. |
| 9. Footer | click (user action) | n/a | Time-based (Lenis smooth scroll, not a story tween) | whole page scroll position | `lenis.scrollTo(0, { duration: 1.4, easing: t => 1 - Math.pow(1 - t, 4) })` | n/a | Back-to-top goes through Lenis (not `window.scrollTo`) so ScrollTrigger progress, the progress bar, and any live scrubbed timeline all retrace smoothly during the ride — a native instant jump would desync pinned spacers mid-flight. Button is a real `<button>` (≥44px touch target), label in Arabic. Reduced-motion: `duration: 0` / instant (§11). Keyboard focus: after scroll completes, move focus to the top heading? At minimum don't leave focus on a header that then hides — acceptable default is fine, note in REVIEW. |

**Footer risks:** (a) `lenis.scrollTo(0)` with pinned spacers: Lenis scrolls the native scrollbar, spacers are in-flow height — positions remain correct; verify the ride passes *through* each pin (it will look like a fast rewind of the whole story — intended and delightful). (b) If the flight from §8 targets “the header logo,” the footer back-to-top and the form flight disagree on direction — that's fine, they're different gestures (send away vs return home).

---

## 10. Cross-Cutting: Integration, Chrome, Pinning Pitfalls

### 10.1 Lenis + ScrollTrigger integration (canonical setup)

```js
// Illustrative only — exact versions pinned in package.json/lockfile.
const lenis = new Lenis({ duration: 1.15, smoothWheel: true });
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((time) => lenis.raf(time * 1000));
gsap.ticker.lagSmoothing(0);
```

| Concern | Setting / rule | Why |
|---|---|---|
| Scroll sync | `lenis.on('scroll', ScrollTrigger.update)` — mandatory, every Lenis+ST site | Without it, ST reads native scroll on its own rAF and lags/desyncs from Lenis's transformed scroll by a frame or more — visible as jitter on every pinned section. |
| Single rAF clock | Drive Lenis from `gsap.ticker`; `gsap.ticker.lagSmoothing(0)` | Two clocks (Lenis's own rAF + GSAP's) drift against each other. `lagSmoothing(0)` stops GSAP from “correcting” big frame gaps (tab switch) by jumping timelines — with scrub, a jump = visible teleport. |
| Lenis velocity for §7 | Read `lenis.velocity` (updated by the same scroll handler) | One source of truth; see §7 calibration note. |
| During loader | `lenis.stop()` → `lenis.start()` on slide-up complete (and on failsafe) | Prevents scroll during the 1.5 s exception. |
| Exact pinning | Pin Lenis + GSAP exact versions in `package.json` (no ranges); regenerate lockfile | A minor Lenis/GSAP bump has historically changed pinning/MotionPath math. The choreography numbers above assume the pinned pair. |

### 10.2 Global chrome (progress bar + header)

| Element | Trigger/start | End/pin distance | Timeline segments (% of timeline) | What moves (selector concept) | From → To (exact values) | scrub | Notes / risks |
|---|---|---|---|---|---|---|---|
| Progress bar | `top top` on `body` | `bottom bottom`, no pin | 0–100% of document scroll | `.reading-progress` (fixed top, `right: 0`, height 3px, tea colour) | `scaleX: 0 → 1`; `transformOrigin: "100% 50%"` (physical right — bar fills right→left, matching RTL reading) | 0.6 | transformOrigin is the whole trick: origin `"0% 50%"` (left) would fill left→right like an LTR site. Bar is `pointer-events: none` so it never blocks the header. |
| Header hide/show | ScrollTrigger `onUpdate(self)` direction check (not a scrubbed timeline) | n/a | Time-based exception #4 (micro-tween, 0.35 s) | `.site-header` | `self.direction === 1` (down) **and** `self.scroll() > 140` → `yPercent: 0 → -110`; `self.direction === -1` (up) → `yPercent: -110 → 0`. Tween: `duration: 0.35, ease: "power2.out", overwrite: "auto"` | n/a — direction-triggered micro-tween (exception #4) | Header is chrome, not story: a triggered tween is correct here (scrubbing the header to scroll position would hide it at 140px of scroll even when the user stops — actually desirable-looking but it would also *remain* hidden at random mid-positions). The 140px threshold prevents hide-on-first-scroll hiccup. `overwrite: "auto"` kills competing tweens on rapid direction flips. At scroll position 0 always force-show. |

### 10.3 Pinning pitfalls checklist (applies to §2–§6, §8)

| Pitfall | Rule |
|---|---|
| `pinType` | Leave default (`fixed` when scroller is the window/body, which it is under Lenis). `pinType: "transform"` only if an ancestor transform is ever introduced — if one is, every pin breaks silently. **No ancestor of any pinned section may have a permanent `transform`/`filter`/`perspective`** (perspective on inner stages like §3/§8 is fine — it's *inside* the pin). |
| `anticipatePin` | `anticipatePin: 1` on **every** pin. Without it, Lenis's fast scroll can outrun the pin by one frame and the section visibly jumps when pinning engages. |
| `pinSpacing` | `true` everywhere in this site (see §4 handover logic). `false` only for deliberately stacking elements — none in this design. |
| Refresh timing | Call `ScrollTrigger.refresh()` after: `document.fonts.ready`, window `load` (or explicit image-decode promises), and any content injected above pinned sections. Arabic display fonts change line heights → mask reveals (§4/§8) and stage positions move. |
| Resize / rotation | ScrollTrigger auto-refreshes on resize; MotionPath/DrawSVG tweens additionally need `invalidateOnRefresh: true` so path lengths/alignments rebuild (§3 guide, §6 plane). Mobile URL-bar show/hide fires resize constantly — consider `ScrollTrigger.config({ ignoreMobileResize: true })` to avoid refresh churn while keeping orientation-change correctness (orientation still triggers matchMedia re-evaluation). |
| Horizontal overflow | Entry distances (`±26vw`, headline exit) will overflow-x during animations. Use `overflow-x: clip` on `html`/`body` — **not** `overflow-x: hidden` on `body` if avoidable: `hidden` on an ancestor can break `position: fixed` pinning in some engines (creates a scroll container). `clip` does not create one. Test pinning after applying. |
| Spacer borders | Pin spacers inherit section backgrounds; a `border`/`outline` on a pinned section doubles at spacer edges. Keep pinned sections borderless; put dividers inside. |
| `refresh()` after matchMedia build | Build all matchMedia timelines first, then a single `ScrollTrigger.refresh()` — building triggers in random order gives wrong start positions for later pins. |

---

## 11. Breakpoints & Reduced Motion

### 11.1 `gsap.matchMedia()` structure

One `gsap.matchMedia()` instance (or one per section module, all created before the single refresh). Breakpoints:

| Query | Applies to | What changes vs desktop (story beats identical) |
|---|---|---|
| `(min-width: 1024px)` | Desktop (default in tables above) | Full distances: hero zoom to 1.45, work entries ±26vw, pins as tabled. |
| `(min-width: 769px) and (max-width: 1023px)` — tablet | §2, §3, §4, §6, §8 | Intermediate recompose: hero world baseline 0.88, zoom →1.28; work laptop width 78vw, entries ±20vw; sketch laptop 88vw, stage word smaller above laptop; plane step cards `max-width: 46vw`; contact phone 40vw. Segment % and sides unchanged. |
| `(max-width: 768px)` — mobile | all sections | Per-section recompose values listed under each section above (hero scale 0.72/tilt −18°/exit −38vw · work stacked panels, pins →200% · services notes 80vw, offsets halved · plane pin →220%, cards 62vw · contact stacked, pin →180%). **Nothing disabled, nothing unpinned.** |
| `(prefers-reduced-motion: reduce)` | all sections | §11.2 — no pins, no scrub, static end tableaus. Loader skipped. Marquee static. Form flight skipped. Back-to-top instant. |

Per-breakpoint SVG paths: prefer **one fixed `viewBox` + `preserveAspectRatio="xMidYMid slice"`** (§2, §3, §6) so `d` never changes across breakpoints and only `invalidateOnRefresh` measurements update. Only author a breakpoint-specific `d` if slice-cropping cuts story-critical geometry (cup, path anchors) at 360px — then rebuild that path inside its matchMedia callback and re-derive §6 arrival fractions from `getPointAtLength`.

### 11.2 Reduced-motion end states (static, no pins)

Implementation: a dedicated `gsap.matchMedia("(prefers-reduced-motion: reduce)")` branch that creates **no ScrollTriggers and no pins**. For sections where the timeline's end pose *is* a good static tableau (§3 website revealed, §5 pile landed, §6 plane arrived), building the timeline paused and calling `progress(1)` without a ScrollTrigger is acceptable — but hand-set `gsap.set()` end classes are preferred everywhere for explicitness. **Blindly using progress(1) is wrong for §2 and §4** (their end poses exit/remove content). Hand-set table:

| Section | Static end-state (reduced motion) | Loader/marquee/form deltas |
|---|---|---|
| 1 Loader | `.loader` removed/not displayed; page fully visible immediately | No timeline, no `lenis.stop()` |
| 2 Hero | Teapot upright (`rotation: 0`), stream hidden (`opacity: 0`), steam visible at rest (`opacity: 0.7`, full draw), liquid at 80% (`yPercent: 18`, deep fill), **headline visible** (`x: 0; opacity: 1`), notebook **open** (`rotationY: 155`), world `scale: 1.12` about notebook origin (gentle crop, not a forced zoom) | Story readable at rest with zero scroll animation |
| 3 Sketch→website | Real website fully revealed (`clip-path: inset(0)`), sketch layers `opacity: 0`, stage word = **موقع حقيقي** only (`opacity: 1`, others 0) | — |
| 4 Work ×4 | Each panel: devices at rest (`x: 0; rotation: 0; opacity: 1`), screenshots at mid-scroll (`yPercent: -19` laptop / `-22` phone — implies scrollable content), all info lines revealed (`yPercent: 0`), number visible at rest | Panels become ordinary stacked sections (no pin) |
| 5 Services | All 3 notes landed at final pile positions/rotations (−4°/+3°/−2°, final offsets), shadows full (`opacity: 0.32/0.32/0.36`) | — |
| 6 Paper plane | Path fully drawn (draw layer `dashoffset: 0`, guide visible), plane parked at path end, all 4 steps revealed (`yPercent: 0; opacity: 1`) | — |
| 7 Tools marquee | Both tracks at `x: 0`, duplicated content present but **never moved** (loop not started) | Static rows, still fully readable |
| 8 Contact | Phone upright at rest tilt (`rotation: -3`, `rotationY: 0`), bubble visible, lines revealed | Form submit: **no flight**, success message shown immediately |
| 9 Footer | Footer at rest (`opacity: 1; y: 0`); back-to-top: `lenis.scrollTo(0, { duration: 0 })` (instant) | — |

Reduced-motion branch must also **not** stop Lenis (native smooth scroll is acceptable under reduced-motion only if needed for pin removal — actually with no pins, plain native scroll suffices; keep Lenis running but it's inert) and must not leave pin spacers in the DOM (no triggers are created, so none exist).

---

## 12. Performance Guardrails

| Guardrail | Rule |
|---|---|
| Properties | Transform/opacity/clip-path/SVG-attrs/stroke-dashoffset only (§0). This is also the CLS guarantee: no layout-affecting animation anywhere. |
| `will-change` | Sparingly, and only on elements animating *right now*: `.hero-scene__world`, `.plane__craft`, marquee tracks. Add the class when a pin activates (`ScrollTrigger.onToggle` add/remove) rather than permanently in CSS for all pinned sections — permanently `will-change`-ing six full-screen sections costs memory on low-end phones for zero benefit while they're off-screen. |
| Off-screen work | Scrubbed timelines cost ~nothing when their pin is inactive (progress doesn't change). The marquee loop is the only perpetual cost — gated by IntersectionObserver (§7). |
| Images | Screenshots/stock in §4 are WebP with explicit `width`/`height` (or CSS aspect-ratio boxes) reserved before load; `ScrollTrigger.refresh()` after decode. Unreserved image layout shift above a pin = every later trigger mispositioned until refresh — the refresh-everything rule in §10.3 exists for this. |
| SVG stroke animation | DrawSVG/dashoffset tweens force style recalc on those nodes only; keep animated-stroke SVGs small (hero stream/steam, sketch strokes, plane path) and never dash-animate large filled illustrations. |
| `backdrop-filter` / filters | Avoid on any ancestor of pinned content (compositor + pinning hazards). The ink/paper textures are static SVG noise at ≤0.05 opacity, not live filters. |
| Throttled devices | If a device struggles, the sanctioned degradation ladder is: (1) scrub 0.6 → 0.9 (more smoothing absorbs frame drops), (2) drop hero zoom 1.45 → 1.3, (3) marquee base speed −50%. **Never** ladder down to disabling sections or to time-based reveals — that breaks the golden rule and the brief. |

---

## 13. Verification Checklist (per section, before sign-off)

1. Scroll forward slowly: every beat lands inside its tabled segment; nothing pops.
2. **Stop mid-segment:** picture freezes dead (scrubbed sections). Loader/form/marquee are the only sanctioned movers.
3. Scroll up slowly: exact retrace, including notebook closing, sketch un-drawing, notes peeling LIFO, plane steps hiding at their anchors, phone un-buzzing.
4. Boundary test (§4): approach each work-panel handover from both directions, slow and flick-fast.
5. Mobile 360/390px: recomposed values hold; no horizontal scrollbar; headline exits fully; slice-cropped SVGs keep story geometry.
6. Reduced-motion emulation: page is fully readable statically, no pins, no spacers, loader absent, marquee still.
7. Resize mid-pin (desktop drag + phone rotation): no detached stream/pencil/plane; refresh rebuilds cleanly.
8. Console clean; `ScrollTrigger.refresh()` after fonts/images confirmed (no off-by-screen starts).

---

## Top Risks (summary)

1. **RTL direction bugs** — notebook spine origin (§2) and any sign-flipped `x` are the likeliest visible failures; both are one-screenshot checks if QA'd early.
2. **Pin handover between work panels (§4)** — depends entirely on exit-segment + shared background + `pinSpacing: true`; any restyled panel background reintroduces a flash.
3. **MotionPath/DrawSVG measurement staleness (§3, §6)** — fonts/resize invalidate path lengths; `invalidateOnRefresh` + post-load `refresh()` are load-bearing, not garnish.
4. **Overflow-x vs fixed pinning (§10.3)** — `overflow-x: hidden` on the wrong ancestor silently breaks pins; use `clip` and re-test.
5. **Marquee velocity calibration (§7)** — `lenis.velocity` scale is version-dependent; lock the multiplier/clamp against the pinned Lenis by measurement, or flicks will feel dead or teleporting.
