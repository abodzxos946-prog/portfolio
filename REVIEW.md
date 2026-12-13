# REVIEW.md — Independent QA Review (Adversarial)

**Role:** Independent QA Reviewer. Job: find failures, not approve. No fixes applied by reviewer.
**Site:** Arabic RTL portfolio, Vite + vanilla JS, GSAP 3.13+ scrubbed pinned scenes, Lenis. Build in `dist/`.
**Date basis:** Inspection of `D:\MSTQL` as found. Note: workspace changed concurrently during review (`scripts/check-loader*.mjs`, `scripts/fetch-fonts.py` appeared mid-session; not reviewer-created, not reviewed). All line refs below were verified at read time.

## Method (reviewer's own evidence, not the author's claims)

- Read in full: `SKILLS_AUDIT.md`, `PLAN.md`, `DESIGN.md` (§8 accessibility, §9 risks focused), `docs/scroll-choreography.md` (§13 checklist), `docs/svg-scenes.md` §0.
- Read all source: `index.html`, `src/main.js`, `src/content.js`, `src/scenes/*.js`, `src/styles/*.css`, `package.json`, `vite.config.js`, `.github/workflows/deploy.yml`, `scripts/qa-check.mjs`.
- Rebuilt production bundle myself: `npm run build` (via `npm.cmd`; PowerShell blocks `npm.ps1`) → **PASS**, 217 ms. Output: `dist/index.html` 48.72 kB (gzip 10.73), CSS 70.99 kB (gzip 7.88), JS 179.81 kB (gzip 67.36). Pre-existing `dist` JS hash (`index-VQK5BQCa.js`) differed from fresh build (`index-D4P1pGuH.js`): shipped `dist/` was out of sync with `src/` at review start.
- Served fresh build: `vite preview --port 4174 --host 127.0.0.1 --bypass-lock` (4173 was already serving a stale preview).
- Ran two independent Puppeteer probes (temporary scripts, deleted after run) against 4174: loader timing/second-visit, progress-bar geometry, hero end-state, multi-element freeze/reverse, sketch-early pencil frontier, plane end opacities + mobile rects, services end rects, sampled overflow, reduced-motion rects/pin count, dead-link hrefs. Captured reviewer screenshots to `%TEMP%\opencode\ind-*.png`.
- Viewed with the read tool: `shots/qa-{1440,390}-hero-{start,pour}.png`, `qa-{1440,390}-sketch-mid.png`, `qa-{1440,390}-work1-mid.png`, `qa-{1440,390}-services-mid.png`, `qa-{1440,390}-plane-mid.png`, `qa-{1440,390}-contact.png`, `qa-1440-footer.png`, `qa-reduced-390-{top,work}.png`, plus reviewer `ind-hero-end-1440.png`, `ind-sketch-early-1440.png`, `ind-plane-end-{1440,390}.png`, `ind-contact-mid-1440.png`.
- Computed WCAG contrast ratios numerically from token hex values; counted hex occurrences; parsed WebP dimensions from RIFF headers; grepped banned patterns.
- In-app browser was disconnected (`browser.disconnected`), so Lighthouse and live tab checks via `tools.browser.*` were **not** executed. Puppeteer substitutes where noted; Lighthouse remains unverified (§U).

**Verdict counts (84 checklist rows below): 34 PASS · 20 FAIL · 30 PARTIAL** (plus 12 unverified items in §U, excluded from counts). The site is a coherent, working story with a disciplined scrub architecture, but it is **not launch-ready**: dead purchase/CTA links, a fake WhatsApp number live in the shipped bundle, missing README/git, an occluded services payload at rest, a center-anchored progress bar, and a cropped mobile plane end-state must be fixed first.

---

## A. Golden rule — scrubbed & reversible (`docs/scroll-choreography.md` §0, §10.3)

| # | Requirement | Verdict | Evidence |
|---|---|---|---|
| A1 | Every story scene scrubbed; no one-shot time-based animation outside exceptions (loader, form flight, marquee, header/cursor/magnetic) | **PASS** | All scene timelines carry `scrollTrigger:{scrub}` (`src/scenes/hero.js:67`, `sketch.js:40`, `work.js:59`, `services-plane.js:37,138`, `contact.js:37`). Grep for `toggleActions`, `once:true` (story), CSS `@keyframes` stories, `repeat:-1`: none in scenes. Time-based code is confined to loader (`main.js:101`), form (`main.js:295`), marquee rAF (`main.js:233`), header class toggle (`main.js:137`), cursor/magnetic (`main.js:161,185`) — all sanctioned classes. Reviewer freeze test: hero tilt/liquid/copy/zoom transforms bit-identical after forward-to-95% + return (see §E caveat on probe scope). |
| A2 | Scrub values in 0.5–0.8 band, ≈0.6 | **PARTIAL** | All story scenes `0.6` ✓. Progress bar `scrub: 0.3` (`main.js:130`) — outside the §0 band and §10.2's 0.6. |
| A3 | Pin config: `pin:true`, `anticipatePin:1`, `pinSpacing:true` | **PARTIAL** | `anticipatePin:1` on every pin ✓ (`hero.js:69`, `sketch.js:42`, `work.js:61`, `services-plane.js:140`). `pinSpacing` is **never set explicitly** (grep: 0 hits in `src/`) — behavior is correct only because GSAP defaults it to `true`. Choreographer §10.3 requires explicit `true` everywhere. Services carries dead `anticipatePin:1` with no pin (`services-plane.js:39`). |
| A4 | `invalidateOnRefresh:true` on path/measurement tweens | **PASS** | Present on hero/sketch/work/plane/contact/services triggers. `ScrollTrigger.refresh()` after fonts + load (`main.js:334-335`). |
| A5 | No `elastic/back/bounce` anywhere (DESIGN §4.2) | **FAIL** | Magnetic release uses banned ease: `ease: 'elastic.out(1, 0.4)'` (`main.js:193`). Magnetic is an allowed *exception class*, but the ease itself is explicitly forbidden "في أي مكان". |
| A6 | Allowed properties only (transform/opacity/clip-path/SVG attrs); never width/height/top/left | **PASS** | No layout-property tweens in scenes (grep clean except SVG `attr` liquid rect `y/height` `hero.js:85-86`, which is an allowed SVG attribute per choreo §0 and `svg-scenes.md` §0.4, though it differs from the spec'd `yPercent`-inside-clip mechanism). |

## B. Sections vs brief

| # | Requirement | Verdict | Evidence |
|---|---|---|---|
| B1 | Loader ≤1.5 s | **PASS** | Timeline: draw 0–0.8 s, lift ends 0.92 s, slide 0.88–1.33 s (`main.js:109-122`). Reviewer poll: loader removed; second visit in same context: absent immediately (`hasLoaderImmediately:false`). |
| B2 | Loader sessionStorage skip | **PARTIAL** | Skip works (`main.js:87-96`, try/catch ✓). Deviation: key is set on *read* at init (`main.js:88`), not when slide-up starts as choreo §1 requires — a mid-loader refresh wrongly skips replay. No 2.5 s failsafe (see D-27): if GSAP fails with JS on, `#loader` (fixed, z-300) blocks the page permanently. |
| B3 | Hero: teapot tilt + stream connects spout→cup | **PASS** | `qa-1440-hero-pour.png` + `qa-390-hero-pour.png`: stream meets spout tip at full tilt and cup mouth; splash dot on surface. Tilt `rotation:16` with local origin `97% 4%` (`hero.js:54,78`) compensates the CSS `scaleX(-1)` mirror (`scenes.css:27`). Visually correct on desktop + mobile. |
| B4 | Hero: liquid rises to 80% | **PARTIAL** | Measured `liquidY=238, liquidH=90` at full (`hero.js:28-29`). Clip interior ≈206→329 (123 px): fill = 90/123 ≈ **73%**, not 80%. Colour deepening via stop tweens `#D98F3E→#6E3208` (`hero.js:94-95`) works visually. |
| B5 | Hero: steam beat (40–55%, rise + fade) | **PARTIAL** | Steam draws in staggered (`hero.js:104-107`) but holds at `opacity:0.7` with **no `y` rise and no fade-out** — spec requires `y:-34px` and `0→0.85→0`. Steam freezes visible over the cup for the rest of the hero. |
| B6 | Hero: headline exit fully | **PASS** | Reviewer probe at 95% pin: `#heroCopy` `matrix(…, -792, 0)`, opacity 0 (=-55vw, `hero.js:111`). Exit distance exceeds spec -24vw; visually clean. |
| B7 | Hero: camera zoom to notebook | **PARTIAL** | `ind-hero-end-1440.png`: notebook open and fills lower frame, but reviewer probe shows `zoom scale 2.282` (target 2.3, `hero.js:116`) vs spec 1.45 (choreo §2). Notebook/pencil overshoot and clip at bottom/right; top half of frame is empty paper. |
| B8 | Hero: notebook opens (reversible) | **PARTIAL** | Flat `scaleX` spine simulation per documented PLAN decision #2 (`hero.js:57-58,120-122`) instead of choreo `rotationY`. Reviewer probe: `nbOpen scaleX .91/opacity .91` mid-open at 95%, `nbClosed scaleX .08/opacity 0` ✓; `ind-hero-end` + reduced shots show a convincing open notebook with right-hand spine. Accepted deviation, but it is a deviation from choreographer §2. |
| B9 | Hero: Tea underline drawn at pour completion | **FAIL** | Underline is a static CSS `::after` (`scenes.css:100-109`), visible from frame 0 in `qa-1440-hero-start.png`. Spec (§5.2/choreo §2) requires a scrubbed stroke drawn as the pour completes. |
| B10 | Hero: headline line-by-line masked reveal | **FAIL** | `.mask-line-inner` markup exists (`index.html:201-203`) but is **never animated** for the hero (grep: `mask-line-inner` only in `work.js`). Title is simply visible at rest in every hero shot. DESIGN §5.2 order (pour → reveal → underline) is not implemented; pour and title coexist from load. |
| B11 | Sketch: pencil + lines draw in sync | **PASS** | `ind-sketch-early-1440.png` at ~14% of pin: pencil tip sits exactly on the drawing frontier (hero-box bottom edge), completed lines behind it, incomplete ahead. Sync holds at the sampled instant. Guide path exists (`index.html:293`). |
| B12 | Sketch: DrawSVG-driven draw | **PARTIAL** | Implementation uses manual `strokeDashoffset` via `prepDrawAll` (`util.js:5-15`, `sketch.js:31,60`), not DrawSVGPlugin. Real `drawSVG` is used only in the loader (`main.js:109`). Functionally equivalent; sync is by independent staggered schedule (`0.12+i*0.17`), not the choreo's parametric guide-length fractions (`progressAtPoint` trick used for the plane but not here). |
| B13 | Sketch: graphite → ink transition | **PARTIAL** | No stroke colour/width tween. Graphite fades to 0.35 (`sketch.js:63`) while duplicate ink lines fade in (`sketch.js:70-72`). End look matches (`qa-1440-sketch-mid.png`); mechanism deviates from spec (30–55% `#8A8780→#121212`, width 2→3.5). |
| B14 | Sketch: colour fills + real type, one by one | **PARTIAL** | Fill blocks fade sequentially (`sketch.js:77-79`) ✓, but `.real-text` is a **single** group fade (`sketch.js:80`), not per-block type follows. |
| B15 | Sketch: clip-path laptop reveal | **PARTIAL** | `clip-path inset(100% 0 0 0)→inset(0…)` bottom-up ✓ (`sketch.js:85-89`, reduced probe confirms `inset(0% 0px 0px)`). But the revealed object is a wireframe mini-mock (`index.html:306-319`: bars/lines/«شوف النتيجة»), not the spec'd real-site clone swap (§3). |
| B16 | Sketch: 4 stage words فكرة/تخطيط/تصميم/موقع حقيقي | **PARTIAL** | All four present (`index.html:223-226`), swapped at ≈28/50/77% (`sketch.js:66-82`) — timings close to spec quartiles. Only `opacity` is animated; spec crossfade includes `yPercent` slide. No `yPercent` in sketch.js. |
| B17 | Work ×4: alternate entry sides | **PASS** | Odd panels laptop from physical right (+0.42vw), phone from left; even mirrored (`work.js:44-45`, `html data-side`). `qa-1440-work1-mid.png`: info left, devices right for P1 ✓. |
| B18 | Work: synced screenshot scroll in both devices | **PARTIAL** | Both images scrub `y:0→-(imgH−vpH)` over the **identical** span 2.4→7.6 (`work.js:75-78`). Spec staggers phone 30–78% vs laptop 25–75%. Visually reads as same-site-on-two-devices in shots; timing deviation only. Endpoint math (recomputed from live rects, `work.js:47-51`) is sound. |
| B19 | Work: giant number parallax (slower) | **PASS** | `yPercent:-10→10` across full timeline (`work.js:67`), outlined stroke, `aria-hidden` (`index.html:329` etc.). Visible behind devices in shots ✓. |
| B20 | Work: masked line reveals | **PASS** | `wrapMaskLines` + `yPercent:115→0` stagger (`work.js:5-17,72`); `.mask-line` carries the §2.6 Arabic descender compensation (`base.css:403-408`). Visible in `qa-1440-work1-mid.png`. |
| B21 | Work: exit + handover without flash | **PARTIAL** | Exit mirrors entry (`work.js:81-83`), shared paper background, `pinSpacing` default-true. Info exit is opacity-only (no `yPercent` exit per spec). **Boundary freeze test (choreo §13.4) was not executed by author or reviewer** — no screenshot at panel 100%↔next 0% handover exists in `shots/`. Unverified visually (see §U). |
| B22 | Services: pile lands + reverse LIFO peel | **PARTIAL** | Sticky-stage implementation per PLAN decision #5 (`ui.css:6-17`, `services-plane.js:31-41`), contradicting choreo §5 "Decision: pinned". Single scrubbed timeline does peel LIFO in principle. **But the rest pile occludes lower notes' meta lines** — measured end-state rects (1440×900): note1 top 373 h233 (bottom 606), note2 top 468 ⇒ note2 covers note1 from y468 down, including its `.note-meta` (≈552–582). Note3 likewise covers note2's meta. Coverage ≈59% of the buried note vs spec ≤40%. See defect D-03. Also: 3 notes shipped vs DESIGN §5.5's five services (متجر إلكتروني + سرعة وأداء missing); single shared `.note-shadow` instead of per-note shadows. |
| B23 | Plane: MotionPath + `autoRotate` | **PASS** | `motionPath:{align, alignOrigin:[.5,.5], autoRotate:true}` (`services-plane.js:82-92`). `qa-1440-plane-mid.png`: plane frozen on the drawn frontier, nose tangent-aligned and correctly flipped on the return leg. |
| B24 | Plane: step reveal synced to arrival | **PARTIAL** | Arrival fractions computed honestly via `progressAtPoint` (`util.js:19-33`, `services-plane.js:96-98`) — better than hardcoded spec fractions. Defect: flight spans 0–100% of timeline (spec 0–85% + hold). Reviewer probe at 97.5% pin: step opacities `[1,1,1,0.54]` desktop — step 4 only completes exactly at unpin (`ind-plane-end-1440.png` shows it half-faded). No hold segment. |
| B25 | Tools: marquee velocity-reactive, both directions | **PARTIAL** | Code integrates `offset ± speed·dt`, flips both rows together on upward velocity, wraps seamlessly (`main.js:241-254`); IO-gated when off-screen ✓. Deviations: velocity derived from `window.scrollY` deltas, not `lenis.velocity` (choreo §7); **no skew** (DESIGN §4.5/§5.7 light-bend instrument missing); `t1.scrollWidth` read **every frame** (`main.js:242`) forcing layout thrash; rAF loop never stops (integration gated only). Live flip-speed measurement not performed (§U). |
| B26 | Contact: empty glass + lemon | **PASS** | `qa-1440-contact.png`: empty istikan with lemon slice on rim ✓ per PLAN decision #3 / brief. (Conflicts with DESIGN §5.8 "fills as you scroll" and §4.6 reduced "cup full" — docs disagree with each other; code follows PLAN. Glass liquid never animates: `contact.js` has no liquid tween.) |
| B27 | Contact: phone flip + vibrate, scrubbed | **PARTIAL** | Flip is `scaleX` back→screen simulation (`contact.js:46-47`), not choreo `rotationY:-115→0`. Vibrate **is** correctly timeline-keyframed scrubbed (`contact.js:50-58`, x ±3px) — freeze holds mid-buzz, reverse retraces ✓. Reviewer mid-probe: back `scaleX .05`, screen/bubble full. Lean `-3°` from CSS (`ui.css:187`) approximates settle beat. Bubble + typing dots reveal ✓ (`qa-1440-contact.png`). |
| B28 | Contact: platform buttons (WhatsApp/Khamsat/Mostaql) functional | **FAIL** | Khamsat/Mostaql hrefs remain `"#"` in the **live** DOM (reviewer probe: `platformHrefs:["#","#"]`) because `CONFIG` values are `'#'` (`content.js:15-16`) and `applyConfig` skips them (`main.js:42-43`). Clicking hits the anchor handler's `id.length<2 → return` path **without `preventDefault`** (`main.js:147`) ⇒ browser jumps to page top. Work "شوف المشروع" links ×4 are identically dead (`workLinkHrefs` all `"#"`). |
| B29 | Contact: form → plane flight → WhatsApp | **PARTIAL** | Submit builds a real `wa.me` message and opens it (`main.js:287-288`) ✓ functional path. But the "flight" is plain `x/y` keyframes (`main.js:308-320`), **not MotionPath** to a target (choreo §8 exception #2 requires MotionPath `autoRotate`, 0.9 s `power2.in`); success copy Deviates from DESIGN-approved text; WhatsApp target is the fake placeholder number (D-01). Reduced path shows success instantly ✓ (`main.js:290-293`). |
| B30 | Contact form fields per DESIGN §5.8 (name · **WhatsApp number** · type · details) | **FAIL** | Form has only name/type/details (`index.html:609-626`). No `tel`/WhatsApp-number field, so the wa.me message cannot carry the sender's number. Error copy deviates from approved text; no `aria-invalid`/`aria-describedby` wiring; success `<p>` has no `aria-live` (DESIGN §5.8 requires it). |
| B31 | Footer + back-to-top | **PARTIAL** | Ink footer, giant name, tagline, muted copyright ✓ (`qa-1440-footer.png`). Back-to-top via `lenis.scrollTo` ✓ (`main.js:328-331`, duration 2.2 vs spec 1.4; reduced → native smooth/`auto`). Failures: footer contains **no WhatsApp/Khamsat/Mostaql/email links** (DESIGN §5.9 requires them); no scrubbed footer reveal (choreo §9 `y:36→0`); footer is nested **inside `<main>`** (`index.html:646` before `</main>:666`), breaking landmark semantics. |

Plus hero-level composition failures counted separately in §C/§D: two side-by-side hero CTAs `index.html:207-212` visible in every hero shot violate DESIGN §5.2's single-link decision ("ممنوع زرّان جنبًا لجنب… القرار: رابط واحد فقط") — see defect D-06.

## C. Static audits (grep-verified)

| # | Check | Verdict | Evidence |
|---|---|---|---|
| C1 | Banned gradients (except mask/shadow utilities) | **PARTIAL** | Marquee edge mask `linear-gradient` ×2 (`ui.css:122-123`) = allowed mask utility ✓. Tea-liquid `linearGradient` (`index.html:71-74`) is neither mask nor shadow ⇒ violates the brief's rule as written, but is **explicitly sanctioned** by `svg-scenes.md` §0.1 ("التدرج مسموح فقط داخل سائل الشاي"). Doc conflict; severity low. No purple/blue/text gradients anywhere (grep clean). |
| C2 | Purple/blue hues | **PASS** | Grep `purple\|violet\|blue\|indigo\|#2563EB…` in `src/`: 0 hits. Palette is warm paper/ink/tea throughout. |
| C3 | Glassmorphism (`backdrop-filter`) | **PASS** | 0 `backdrop-filter` in `src/`. (Live `filter: blur/drop-shadow` on animated elements is a perf issue, G/D-18, not glassmorphism.) |
| C4 | Emoji icons | **PASS** | Emoji-range grep on `index.html`: 0 hits. All icons are inline SVG strokes. |
| C5 | Filler phrases / lorem / fake adornment | **PASS** | Grep `حلول مبتكرة\|تجربة فريدة\|جودة عالية\|احترافية بلمسة\|منصة متكاملة\|Lorem\|★`: hits only inside `DESIGN.md`'s banned-list itself. Shipped copy is clean of filler. (Invented *commercial facts* are a separate failure — C6.) |
| C6 | Fake stats / invented commercial claims | **FAIL** | Services cards publish invented prices + delivery SLAs (`index.html:444,450,456`: «يبدأ من ٤٩٩ ر.س / التسليم ٢–٣ أيام» etc.) and fictional portfolio projects (`content.js:19-44`) presented as real work, with no bracket-placeholder flagging. Pre-launch this is expected scaffolding, but per DESIGN §7.3/§5.4 these must never ship as-is; the `grep "\[.*\]"` launch gate cannot catch them because they are not bracketed. Launch-blocking class (D-01/D-26). |
| C7 | Physical left/right in layout CSS | **PARTIAL** | Styles grep `\b(left\|right\|margin-…)` finds **only** the two mask `linear-gradient(to left…)` (`ui.css:122-123`). Layout CSS is genuinely logical-property based ✓. Physical `x`/translate reasoning in JS + SVG scenes is the documented exception. The progress-bar bug (D-04) is a *failed* logical value, counted there. |
| C8 | `letter-spacing` on Arabic / `text-transform` | **PASS** | Single hit: `letter-spacing: 0` on hero title (`scenes.css:90`) — the one allowed value. No `text-transform` anywhere. |
| C9 | Hardcoded hex outside `tokens.css` | **PARTIAL** | `index.html`: **183 occurrences / 21 unique** (dominant `#121212`×74, `#FBF8F0`×21, `#D0CFCC`×17…), almost all sanctioned by the `svg-scenes.md` §0.1 scene palette (incl. the explicit lemon-yellow exception `#E3B93B`×1) — but that palette is a *second, untokenized* palette parallel to DESIGN tokens. Styles outside tokens: 5 occurrences in `base.css:418-433` (`#E59A4E`×2, `#F0C48A`, `#E3B93B`, `#D9A08F`); `scenes/work/ui.css`: 0 hex ✓. JS hex: hero stop tweens `#D98F3E/#6E3208` (`hero.js:94-95`) appear in **neither** palette. One `#FFFFFF` (pure white highlight, `index.html:97`) is off both palettes. Severity low-medium: visual coherence holds (shots look unified), spec discipline does not. |
| C10 | Tokens match DESIGN §2 primitives | **FAIL** | Reviewer diff: 6 of 9 checked primitives drift — `paper-50 #FBF9F6→#fbf8f0`, `paper-100`, `paper-300 #E8E4DC→#ede5d3`, `paper-400`, `ink-700 #3F3E3D→#2e2b26` (`tokens.css:8-18` vs `DESIGN.md:41-54`); worst: `--ink-500` is `#454440` (duplicates `--graphite-900`) vs DESIGN `#83817D`. Semantic layer built on top inherits the drift silently. |
| C11 | Placeholders centralized in `src/content.js` | **PARTIAL** | Single-source design is real: `CONFIG` (name/whatsapp/platforms/projects) + `applyConfig()` (`content.js`, `main.js:30-59`) ✓. But HTML duplicates every value as fallback text (name ×5, all project name/type/did ×4 pairs hand-duplicated in `index.html:331-333…` and `content.js:20-43`); loader name is a gibberish squiggle path (documented single-`d` swap, `index.html:49-50` — legibility unverified, §U); WhatsApp `"966500000000"` is a *functional-looking fake* — the form will happily open a real chat window to it. Year is hardcoded `2026` in HTML (`index.html:658`, JS-corrected at runtime). |

## D. Accessibility

| # | Check | Verdict | Evidence |
|---|---|---|---|
| D1 | Alt texts | **PASS** | 8/8 work images have descriptive Arabic `alt` + `width/height` + `loading=lazy"` (`index.html:341-425`, reviewer count script: 8 img / 8 lazy / 8 alt). |
| D2 | Form labels | **PASS** | `<label for>` ×3 matching `cf-name/cf-type/cf-details` ✓ (missing 4th field counted at B30, not here). |
| D3 | `:focus-visible` | **PARTIAL** | Global ring correct: 3px `--focus-ring` + dark variant (`base.css:68-77`) ✓. But form fields override with `outline:none` + translucent shadow ring (`ui.css:247-253`): `.field input:focus` outranks `:focus-visible`, weakening the keyboard ring to a 25%-opacity wash and contradicting DESIGN §2.3/§8.2. |
| D4 | Tap targets ≥48px | **PARTIAL** | `.btn` 52px, header CTA 48, work-link 52/48, footer nav 48, to-top 52, inputs 52 (`base.css:184,206`, `work.css:186`, `ui.css:232,323,348`) ✓. Exception: `.header-brand` is text+`padding-block:8px` ≈42px tall (`base.css:172-178`) < 48px minimum. |
| D5 | `dir=rtl` / `lang=ar` | **PASS** | `index.html:2`; reviewer probes at 7 widths report `dir:rtl, lang:ar` in every `qa-out*.json`. |
| D6 | Heading order | **PARTIAL** | Sequence h1→h2→h3×4→h2→h3×3→h2→h3×4→h2→h2 is valid with no level skips ✓. But the work section (`#work`) has **no h2 at all** — an eyebrow `<p>` exists only inside panel 1 (`index.html:328`); the four project `<h3>`s hang under the sketch h2 in outline terms (section `aria-label` mitigates for AT). |
| D7 | `aria-hidden` on decorative | **PASS** | 34× `aria-hidden`; grain/progress/cursor/animation-only SVGs hidden ✓; marquee hidden with sr-only equivalent list (`index.html:519-541`) ✓; outline numbers `aria-hidden` ✓. IDs unique (43 ids, no duplicates — grep-verified). |
| D8 | Contrast **claims** in DESIGN §8.1 vs token values | **PASS** | Reviewer WCAG computation reproduces the table: Ink/Paper 16.48 ✓, Tea500/Paper 3.36 ✓, Tea700 4.90 ✓, Tea800 5.95 ✓, Tea400/Ink 5.67 ✓, Tea300/Ink 6.54 ✓, Graphite400/Paper 3.15 ✓, Graphite400/Ink 5.23 ✓, Graphite700 5.67 ✓, Graphite600 4.62 ✓ (muted Ink600 computes 6.56 vs claimed 6.16 — claim is conservative). The math in §8.1 is honest. |
| D9 | Contrast **usages** in shipped UI | **FAIL** | Two small-text usages fail AA 4.5:1: mini-site button paper-on-`--tea-500` = **3.60:1** (`scenes.css:335-336`, 15px) and cursor label «افتح» paper-on-tea-500 ≈3.4:1 (`base.css:315-338`, 13px). DESIGN's own rule (`--text-on-tea` = Ink on tea = 4.90) is violated by both. (Mini-mock sits inside `aria-hidden` reveal, cursor is pointer-enhancement — severity contained, still fails.) |
| D10 | Invisible-but-tabbable controls | **FAIL** | Scrubbed-to-invisible controls stay focusable: `#heroCopy` CTAs at opacity 0 after hero exit (`hero.js:110-114`, no `inert`/`visibility` management); each work panel's link while its panel is exited (`work.js:81-83`); hero links are tabbable *behind the loader* during its 1.33 s (`main.js:98` stops Lenis, not focus). Keyboard users tab into invisible controls — the exact hazard choreo §8 flagged, unmitigated site-wide. |
| D11 | HTML validity | **FAIL** | Duplicate `</main>` (`index.html:666` and `:669` — reviewer count: `<main`×1, `</main>`×2). `<footer>` nested inside `<main>` (above). Browsers tolerate; validators/AT landmark trees do not. |
| D12 | Live-region / invalid-state semantics | **FAIL** | Form error `<p role=alert>` exists ✓ and focus moves to first empty field ✓ (`main.js:275-284`), but: no `aria-invalid` set, no `aria-describedby` link error↔fields, success message has no `aria-live` (required §5.8). |

## E. Responsive / overflow evidence

| # | Check | Verdict | Evidence |
|---|---|---|---|
| E1 | Zero horizontal overflow at 360/390/430/768/1024/1440/1920 | **PASS** | `qa-out.json` full run: `scrollW==innerW`, `overflowEls:[]` at all 7 widths; reviewer independently sampled hero/work/plane/contact mid-positions at 1440: `scrollW 1440 == innerW` at every sample, console errors `[]` desktop + mobile. Caveat: author's overflow scan runs once at scroll 0 (pre-animation); `overflow-x:clip` (`base.css:17,28`) also masks `scrollWidth` growth. Panels clip entry travel by design. Claim is corroborated but weaker than it looks. |
| E2 | Mobile recomposition is real (scenes not disabled) | **PASS** | `qa-390-*` shots: hero vertical stack (title→buttons→pour→notebook), sketch stacked with stage words on top, work info-over-devices stack, plane vertical S-path with second mobile `d`, contact scene-first column. All scenes animate on mobile (probe: mobile plane steps reached opacity 1,1,1,0.54 at pin end). |
| E3 | Mobile end-states fully visible | **FAIL** | 390×740 plane end: step-4 rect `top 732, bottom 833` vs viewport 740 — card is born below the fold and still cropped at pin end (`ind-plane-end-390.png`: only the card's top sliver visible). Steps 1–3 fit (bottoms 332/521/678) ✓. Desktop plane end fits ✓. |
| E4 | QA evidence integrity | **FAIL** | `qa-out*.json` are **UTF-16LE text with console log lines prepended** — invalid JSON, unparseable by standard tools (reviewer had to decode + strip 3 log lines). `qa-out2-5.json` are partial reruns (2–3 widths) duplicating `qa-out.json`. The reverse probe (`qa-check.mjs:145-153`) only samples hero tilt/liquid/copy/zoom at the 40% point where copy/zoom are still identity matrices — it cannot detect breakage in sketch/work/services/plane/contact, does no freeze-hold assertion, no boundary test, no resize test (choreo §13 items 2,4,7 untested). |

## F. Reduced motion

| # | Check | Verdict | Evidence |
|---|---|---|---|
| F1 | Final static states readable (all scenes) | **PARTIAL** | Hero ✓ (`qa-reduced-390-top.png`: filled cup, steam, open notebook, title), sketch ✓ (probe: fills opacity 1, laptop `inset(0)`, last stage word), work ✓ (`qa-reduced-390-work.png`: devices+info stacked readable), plane ✓ (probe: all step opacities `1`), contact ✓ (probe: screen/bubble opacity `1`, lemon). Each scene has a hand-set reduced branch (`hero.js:31`, `sketch.js:18`, `work.js:33`, `services-plane.js:19,108`, `contact.js:16`) — no blind `progress(1)` ✓ per PLAN. |
| F2 | Reduced services = spread pile, nothing occluded | **FAIL** | Reduced branch reuses pile finals (`services-plane.js:20-23`). Reviewer rects (390, reduced): notes tops 4628/4723/4818, heights ≈210 ⇒ each note covers ≈124px (57%) of the one beneath, including meta zones. DESIGN §4.6 explicitly requires "الكومة مفرودة كاملة (لا تراكب يحجب نصًا)". Same occlusion defect as animated rest state (D-03), worse relative coverage on mobile. |
| F3 | Loader gone, no pins/spacers, Lenis off | **PASS** | Probe: `loader:false`, `.pin-spacer` count **0**, Lenis never constructed when reduced (`main.js:64`). QA reduced JSON agrees (`loader:"missing"`, heroTitle/nbOpen/fillBlock/phoneScreen all opacity 1, note1 rotation −4°). |
| F4 | Marquee static under reduced | **PASS** | Early return before loop starts (`main.js:216`); tracks remain at `x:0` (CSS default). Code-verified; no reduced marquee screenshot exists. |
| F5 | No-JS fallback shows the full story (DESIGN §4.6 claim) | **FAIL** | `<noscript>` block (`index.html:17`) covers hero/sketch/contact basics, but: `.plane-step` stays `opacity:0` (`scenes.css:403`) ⇒ **all four process steps invisible without JS**; `.laptop-reveal` stays clipped `inset(100%…)` (`scenes.css:271`); services notes all render at the *same* stacked position (`ui.css:43-44`) ⇒ two of three services unreadable; open notebook is covered by the always-opaque closed cover. |
| F6 | Reduced work screenshots at mid-scroll (choreo §11.2) | **PARTIAL** | Reduced branch clears transforms → screenshots rest at top (`work.js:35`), not spec'd mid-scroll `-19/-22`. Fully readable either way; spec deviation only. |

## G. Performance / code hygiene

| # | Check | Verdict | Evidence |
|---|---|---|---|
| G1 | Exact version pins (`package.json`) | **PASS** | `"gsap":"3.15.1"`, `"lenis":"1.3.30"`, `"vite":"8.4.2"`, `"puppeteer-core":"26.1.0"`, `"sharp":"0.35.6"` — no `^`/`~` anywhere ✓. GSAP ≥3.13 so DrawSVG/MotionPath from the public bundle is legitimate. |
| G2 | Build + bundle sizes | **PASS** | Reviewer rebuild succeeds. JS 179.8 kB (gzip 67.4), CSS 71.0 kB (gzip 7.9), HTML 48.7 kB (gzip 10.7), work WebPs 23–51 kB each, dimensions exactly 1120×1900 / 390×1400 (RIFF-parsed ✓, ≤200 KB spec ✓). CSS raw size is inflated by shipped Arabic comments; gzip impact negligible. |
| G3 | `will-change` discipline (choreo §12: only while animating) | **FAIL** | **Permanent** `will-change` at 9 sites: `.hero-zoom`, `.laptop-reveal`, `.paper-plane`, `.device`, `.shot-img` (×8 images, always), `.note`, `.marquee-track`, `.site-header`, `.mask-line-inner` (every masked line incl. hero title). This is precisely the permanent-six-fullscreen-sections memory cost §12 forbids on low-end phones. |
| G4 | Fonts `display=swap` | **PASS** | `&display=swap` + preconnects (`index.html:14-16`). |
| G5 | Font payload discipline (DESIGN §6.3) | **PARTIAL** | Stylesheet requests **9 weights** (Alexandria 600/700/800/900 + Plex 300/400/500/600/700). Browsers fetch only used combos, but the request contradicts the "preload two weights only" rule; heavier-than-needed first paint for a site whose hero is font-display-critical. |
| G6 | Images reserved (CLS): dims + lazy | **PASS** | All 8 `<img>` carry width/height matching true WebP dims, `loading=lazy`, `decoding=async`; device screens reserve `aspect-ratio` (`work.css:77,96`). |
| G7 | Console clean | **PASS** | Reviewer probes: `pageerror`/`console error` arrays empty at 1440 and 390 (fresh build, 4174). Author's `qa-out*.json` agree. |
| G8 | Marquee loop cost | **FAIL** | `t1.scrollWidth` read every animation frame (`main.js:242`) + `window.scrollY` velocity jitter after programmatic jumps. Cache widths on resize/fonts-ready; measure once per row (rows are equal-width, measure one). |
| G9 | Filter cost on animated elements | **FAIL** | `filter: drop-shadow(…)` permanently applied to every work `.device` (`work.css:55`) which is then `x/opacity`-scrubbed — filter re-rasterizes per frame. `.note-shadow` uses live `blur(6px)` (`ui.css:37`) while being scale/opacity animated. Choreo §12: avoid filters on/near animated content; use static shadow elements. No FPS/throttle measurement was supplied by author or reviewer (§U), so the *magnitude* is unverified — the anti-pattern itself is certain. |

## H. Deliverables presence

| # | Deliverable | Verdict | Evidence |
|---|---|---|---|
| H1 | `SKILLS_AUDIT.md`, `PLAN.md`, `DESIGN.md`, `docs/*.md` | **PASS** | All present and substantive (audit 51 lines, plan with decision log, design 572 lines, choreography 315 lines, svg-scenes spec). Conflicts *between* them exist (services pin vs sticky; contact cup fill vs empty; 3 vs 5 services; tokens vs scene palette) — PLAN's decision log resolves some, silently overrides others. See defects. |
| H2 | `README.md` | **FAIL** | **Missing.** Root listing has no README. PLAN step 6 and `deploy.yml:3` both reference it ("انظر README"); `content.js:3` references its replacement section. The placeholder-replacement + pre-launch grep gate it was supposed to document does not exist anywhere. |
| H3 | `.github/workflows/deploy.yml` | **PASS** | Present, sane: `npm ci` → build → Pages artifact on `main`, pinned action majors, correct permissions/concurrency. `vite.config.js:5` `base:'./'` ✓ for subpath hosting. (Workflow is currently inert — no git repo, H4.) |
| H4 | Git repository state | **FAIL** | **Not a git repo**: no `.git` directory (`Test-Path .git` = False). `.gitignore` exists (`dist/`, `shots/` ignored ✓) but nothing is initialised, committed, or pushable. Deployment path in PLAN step 6 cannot execute. |
| H5 | Work screens + captured images | **PASS** | `work-screens/work-{1..4}.html` present; `public/images/work-*.webp` ×8 with exact spec dimensions; `scripts/capture-work.mjs` sane (quality ladder to ≤200 KB). Screenshots show real Arabic mock sites, text sharp at device scale ✓. |

---

## Defects — ordered by severity, with exact fixes

### Critical (launch blockers)

**D-01 — Live dead links + functional fake WhatsApp number.**
`src/content.js:12,15,16` ships `whatsapp:'966500000000'`, `khamsat:'#', mostaql:'#'`; `index.html:334,360,386,412` work links and `:603-604` platform buttons are `href="#"`; `src/main.js:147` returns without `preventDefault` for bare `#`, so clicks jump to top.
*Fix:* (1) Put real wa.me number + real Khamsat/Mostaql/project URLs in `content.js` before any deploy. (2) Until then, make dead links inert: in `applyConfig`, if URL is `'#'`/empty, remove `href`, add `aria-disabled="true"` + `tabindex="-1"`. (3) In the anchor handler, `preventDefault()` for `id.length<2` as belt-and-braces. (4) Add the DESIGN §7.3 grep gate (`\[.*\]` + `966500000000` + `href="#"`) to README/CI.

**D-02 — No README, no git repo; deploy path cannot run.**
*Fix:* Write `README.md` (local run at 4173, build/preview, content replacement via `content.js` + loader-path `d` swap, screenshot replacement, GitHub Pages steps mirroring `deploy.yml`, pre-launch grep checklist). Then — **only with owner's explicit go-ahead** (not this reviewer's call) — `git init`, initial commit, push to `main`. Reviewer performed no commit/push/deploy.

**D-03 — Services rest pile occludes price/delivery lines (animated + reduced, worst on mobile).**
Measured: note offsets `y:0/92/184` (`services-plane.js:5-9`) vs note heights 208–233px ⇒ ≈59% burial; lines live in the bottom ~65px (`.note-meta`) of each buried note.
*Fix:* Increase final offsets to ≥75% of note height (e.g. desktop `y: 0/175/350`, enlarge `.notes-pile` flex area / reduce head size so pile+footnote fit 100svh; mobile recompute from measured note height), **or** settle into the DESIGN §5.5 spread grid. Reduced branch: lay notes out un-overlapped (`y = i × (noteH+16)`). Acceptance: probe `.note-meta` rects of notes 1–2 fully outside the rect of the note above them, at 1440 and 390, animated-end and reduced.

### High

**D-04 — Reading-progress bar anchored center, not inline-start (RTL bug).**
`src/styles/base.css:146` `transform-origin: inline-start center` is invalid for `transform-origin` in Chromium → computed `"720px 1.5px"` (center). Reviewer measurement at scrollY 2500: rect `x:638 w:164 right:802` — centered growth. Screenshot ticks centered in every mid-scroll shot.
*Fix:* `transform-origin: 100% 50%` (physical right = RTL inline-start). One line. Verify rect `right == vw` at any progress.

**D-05 — Mobile plane end-state cropped: step 4 below fold at 390×740.**
Rect `bottom:833 > vh:740`; `ind-plane-end-390.png` shows only its top sliver.
*Fix:* On ≤767px: shrink field (`inline-size:min(420px,94vw)` → `86vw` or cap by height), move `.step-4` up (`inset-block-start:79%→66%`), trim `.plane-head` margins. Acceptance: at pin progress 1.0, all four step rects within `[0,100svh]` at 360/390/430.

**D-06 — Hero violates single-CTA rule; underline + headline-reveal beats missing.**
Two buttons side-by-side (`index.html:207-212`) vs DESIGN §5.2 decision. Underline static (§B9); masked title reveal never wired (§B10).
*Fix:* Remove the ghost «شوف شغلي» button (keep single Ink CTA; scroll-hint already invites scrolling), **or** amend DESIGN §5.2 with a signed decision. Animate `.hero-title .mask-line-inner` `yPercent:110→0` staggered inside the existing timeline (≈30–40% segment, before exit), and replace the CSS underline with a scrubbed stroke (SVG path or `scaleX` on the `::after` bar — transform-only) drawn across the pour-complete segment. Preserve the `0.14em` descender compensation.

**D-07 — Contact form incomplete vs DESIGN §5.8.**
Missing WhatsApp-number field; success copy differs from approved «وصل طلبك. هرد عليك على واتساب في أقرب وقت.» (`index.html:639` ships different text); no `aria-live`; flight is `x/y` keyframes, not MotionPath (`main.js:308-320`).
*Fix:* Add required `type="tel" dir="ltr"` field «رقم واتساب» with label; include it in the composed wa.me message; add `aria-live="polite"` to success `<p>` + `aria-invalid`/`aria-describedby` wiring; restore approved success/error copy; rebuild flight as `motionPath` from button rect to header brand (path built at submit time, per choreo §8) — or record a PLAN amendment accepting the keyframe flight.

**D-08 — Banned `elastic` ease on magnetic release** (`main.js:193`).
*Fix:* `ease:'power3.out'` (or `power2.out`), duration ≤0.5s. Grep-gate `elastic|back\.|bounce` = 0 in `src/` (three legitimate uses in comments only).

**D-09 — Invisible controls remain tabbable** (hero CTAs post-exit, work links post-exit, everything behind loader).
*Fix:* Sync `inert` (with `visibility` fallback) from ScrollTrigger progress: `#heroCopy` inert when progress ≳0.73 or <entry, each `.work-info` inert outside its panel's visible window; set `inert` on `<main>` while loader is present, remove on completion. Acceptance: keyboard Tab walk from skip-link never lands on an opacity-0 element at any scroll position (test at hero 100%, each work exit, during loader).

**D-10 — Invalid HTML nesting.**
Stray second `</main>` (`index.html:669`); `<footer>` inside `<main>` (`:646`).
*Fix:* Delete line 669's stray tag; move `<footer>` (and its contents) outside `</main>`, before the module script. Re-validate (no duplicate-close, landmarks: one `main`, one `contentinfo`).

### Medium

**D-11 — Token drift vs DESIGN primitives** (C10). *Fix:* either restore DESIGN values in `tokens.css:8-18` (esp. `--ink-500`, `--paper-300/400`, `--ink-700`), or amend DESIGN §2 tables with rationale + recomputed contrasts. Do not leave two truths.

**D-12 — Hero calibration trio.** (a) Zoom 2.3→1.45 desktop / 1.15 mobile (choreo §2 recompose) so notebook frames instead of clipping. (b) Liquid to true 80%: with clip interior ≈206–329 and base 328, `LIQ_FULL_Y ≈ 328 − 0.8×123 ≈ 230` (currently 238). (c) Steam: add `y:-34` rise + opacity `→0` tail per segment (currently holds 0.7 forever).

**D-13 — Sketch mechanism deviations** (B12–B16). *Fix (pick one per item):* use DrawSVGPlugin for strokes (it's already registered) with guide-fraction placement (reuse `progressAtPoint`); tween ink via `stroke` + `attr:{'stroke-width'}` instead of duplicate crossfade; per-block type follows its fill; replace wireframe mini-mock with a real mini-site clone (HTML Arabic, no duplicated IDs); add `yPercent` slide to stage-word swaps. Or amend PLAN with explicit accepted-deviation entries so choreo §3 stops being the silent loser.

**D-14 — Work mobile distances + span sync** (B18). *Fix:* mobile entry `x:±14vw/∓12vw` via `window.innerWidth` branch (pattern already used in hero), phone screenshot segment offset to 30–78% equivalent.

**D-15 — Plane tail has no hold** (B24). *Fix:* flight/draw span 8.5 of 10 (0–85%), steps at `f×8.5`, final hold segment; step 4 completes by 91%.

**D-16 — Marquee hardening** (B25/G8). *Fix:* cache `halfWidth` per track on refresh/fonts/resize (measure both rows once); drive velocity from the Lenis instance (expose it from `main.js` ctx use) instead of scrollY deltas; add `skewX = clamp(smoothedVel × −0.004, −6°, 6°)` per DESIGN instrument (remove on reduced — already static); stop rAF integration fully when off-screen *and* tab hidden (already IO-gated for integration; keep offset state).

**D-17 — Permanent `will-change`** (G3). *Fix:* remove from `.shot-img`, `.mask-line-inner`, `.site-header`; for `.device/.note/.paper-plane/.hero-zoom/.laptop-reveal/.marquee-track` add on pin-activate / remove on deactivate via ScrollTrigger `onToggle`, or scope to a `.is-animating` class. Acceptance: grep shows zero unconditional permanent declarations except marquee tracks (loop-gated is acceptable there with comment).

**D-18 — Live filters on scrubbed elements** (G9). *Fix:* `.device`: drop `filter:drop-shadow`, use the existing border + a static sibling shadow div (transform/opacity only). `.note-shadow`: replace `blur(6px)` with a radial-gradient-free soft ellipse (already an ellipse div — use `box-shadow` none + opacity ramp + `scale`, or pre-blurred background via SVG). Keep grain `feTurbulence` static (already correct).

**D-19 — Font weight over-request** (G5). *Fix:* grep actual `font-weight` usage per family in CSS/HTML/SVG text, trim the css2 URL to used weights only (Ax 700/800/900 likely; Plex 400/500/600/700; drop 300 unless a quote style actually uses it). Keep `display=swap`.

**D-20 — Form focus ring weakened** (D3). *Fix:* remove `outline:none` from `.field *:focus` (`ui.css:250`); scope the custom ring to `:focus:not(:focus-visible)` for mouse users, let the global `:focus-visible` outline stand for keyboard. Keep tea-700 border.

**D-21 — Header brand tap height ≈42px** (D4). *Fix:* `.header-brand{display:inline-flex;align-items:center;min-block-size:48px}`.

**D-22 — Work section lacks h2** (D6). *Fix:* add `<h2 class="visually-hidden">أعمال مختارة</h2>` at `#work` start (eyebrow `<p>` in panel 1 can stay as decoration or become the h2's eyebrow sibling).

**D-23 — Small-text contrast violations on tea** (D9). *Fix:* mini-site button + cursor-open state: background `--tea-800` (5.95:1 with paper text) or text `--ink-900` on `--tea-500` (4.90:1, the sanctioned `--text-on-tea` pairing).

**D-24 — No-JS holes** (F5). *Fix:* extend the `<noscript>` style: `.plane-step{opacity:1}`, `.laptop-reveal{clip-path:none}`, `.nb-closed{display:none}`, services notes in normal flow (`position:static` overrides scoped under a `noscript` stylesheet can't easily reparent — acceptable alternative: document JS-required for services/plane in README and accept noscript degradation *explicitly* instead of DESIGN §4.6's blanket claim). Update DESIGN §4.6 sentence to match reality either way.

### Low

**D-25 — QA harness produces unusable evidence** (E4). *Fix:* `qa-check.mjs` should write pure `JSON.stringify(report)` (UTF-8) to file and progress logs to stdout only; extend probes: freeze-hold assertion (scroll stop mid-segment ×2 samples 600ms apart, transforms equal), sketch/work/plane/contact reverse checks, work-boundary approach from both directions, resize-mid-pin before/after transforms. Name outputs by run date; stop accumulating `qa-out2…5`.

**D-26 — Invented prices/projects unflagged** (C6). *Fix:* before launch replace with real data or bracketed placeholders (`[السعر يبدأ من]` style is *worse* than blank — prefer omitting meta lines until real). Add README grep gate. (Same action as D-01(1).)

**D-27 — Loader key timing + no failsafe** (B2). *Fix:* `sessionStorage.setItem` in the slide-up tween's `onStart`; add 2.5s failsafe timeout that removes loader + `lenis.start()` + `refresh()` (also covers GSAP-CDN module failure partially — a failed module import leaves the noscript-less loader; failsafe must live in a tiny inline classic script if hard guarantee is wanted).

**D-28 — Services count/shadow reconciliation** (B22). *Fix:* either implement DESIGN §5.5's five notes (add متجر إلكتروني + سرعة وأداء with «تستلم:» lines, per-note shadow siblings) or amend DESIGN §5.5 + PLAN to the shipped three-service scope. Split the single `.note-shadow` into per-note siblings regardless (shadows currently can't land per-note).

**D-29 — Minor config hygiene.** Progress scrub `0.3→0.6` (`main.js:130`); set `pinSpacing:true` explicitly on all pins; remove dead `anticipatePin` from services trigger; document-or-remove hero extras (lid counter-rotation, splash, plane crossing `hero.js:124-135` — plane crossing is charming but invented; keep only with a plan note); rebuilt-`dist` ≠ shipped-`dist` hash — always build fresh in deploy (workflow already does); consider stripping CSS comments in build (raw 71kB → ~55kB, gzip-neutral).

---

## U. Could NOT verify (and why)

1. **Lighthouse scores (Performance/A11y/Best Practices/SEO ≥90, DESIGN §8.4)** — in-app browser disconnected for the whole session; no Lighthouse package in `node_modules`. Not estimated, not guessed.
2. **FPS under 4× CPU throttle at 360px (DESIGN §4.4 / choreo §12 ladder)** — no throttled-device run performed. The permanent-`will-change`/filter anti-patterns (D-17/D-18) make this a real risk, magnitude unknown.
3. **Work-panel handover flicker (choreo §13.4)** — no freeze-frame screenshots at panel 100%↔0% boundaries in `shots/`, and reviewer probes sampled mid-panel states only.
4. **Resize/rotation mid-pin (choreo §13.7)** — not exercised live (no viewport-drag sequence run).
5. **Marquee live behavior** — direction flip/speed judged from code only; no measurement of track offsets during fast up/down scrolls in the tools section.
6. **Loader visual** — name-path legibility, pencil-tip tracking (`alignOrigin:[0.007,0.5]`, `autoRotate:'+=180'`) during the 1.33s: every screenshot (author's + reviewer's) is post-loader. The squiggle path (`index.html:50`) reads as abstract scribble in code; whether it reads as "a name being written" is unjudged.
7. **Sketch pencil sync at all fractions** — verified visually at ~14% (frontier match) and end states; mid-draw fractions (e.g. 22%, 28%) not sampled. Independent-schedule drift (B12) could show at unsampled points.
8. **Full keyboard tab walk + screen-reader pass** — D-10/D-12 defects are code-proven; a complete AT walk (NVDA/VoiceOver) was not performed. Heading/landmark judgments are markup-based.
9. **Touch interactions on real hardware** — press scale/ripple/`navigator.vibrate(10)` (`main.js:199-212`) code-reviewed only; magnetic/cursor correctly gated to fine pointers, but no device test.
10. **Form flight + WhatsApp open end-to-end** — deliberately not submitted: the target number is fake (`966500000000`); triggering it would open a real wa.me window to a placeholder. Flight judged from code (B29).
11. **iOS Safari pinning under `overflow-x:clip`** — `clip` support is broad in 2026 browsers, but no Safari/WebKit run was available; author's probes are Chromium-only.
12. **Tablet (768/1024) and 1920 end-states for plane/work** — author shots exist (mid-states, not viewed exhaustively); reviewer probes covered 1440/390 end-states. Ultrawide headline-exit completeness (choreo risk: `-30vw` may be needed) verified only at 1440 (exit −55vw, comfortably full).

## §13 verification checklist (choreographer) — roll-up

1. Forward slow scroll, beats in segment: **PARTIAL** (shots/probes confirm most beats land in-segment; B9/B10 beats missing entirely).
2. Freeze mid-segment: **PARTIAL** (hero probe exact; other scenes not probed by author; reviewer sampled contact/plane states consistent with scrub).
3. Reverse retrace incl. notebook/sketch/LIFO/plane/phone: **PARTIAL** (hero proven; sketch-un-draw and LIFO are structural consequences of single scrubbed timelines — sound by construction, not screenshot-proven at mid-reverse points).
4. Work boundary both directions: **NOT VERIFIED** (see §U.3).
5. Mobile 360/390: recomposed ✓, no h-scrollbar ✓, headline exits ✓, slice geometry holds mostly ✓ **except** plane step-4 crop (E3).
6. Reduced-motion static readable: **PARTIAL** (F1–F6; services occlusion fails the letter of §4.6).
7. Resize mid-pin: **NOT VERIFIED** (§U.4).
8. Console clean + post-font refresh: **PASS** (both probes, both viewports; `main.js:334-335`).

---

*Reviewer made no source fixes, no commits, no pushes, no deploys. Temporary probe scripts were deleted; the only lasting reviewer artifacts are this file and scratch screenshots under `%TEMP%\opencode\ind-*.png`. The production `dist/` was rebuilt once to verify the build (hash changed — see Method).*

---

## ملحق المؤلف — إعادة التحقق بعد الإصلاحات (Author re-verification)

نُفذت إصلاحات كل العيوب أعلاه (ما عدا البنود المعلّمة قبولًا موثقًا)، ثم أُعيد الفحص بأدلة جديدة: `shots/qa-report.json` (تشغيل كامل 7 مقاسات)، قياسات rect فعلية (`scripts/probe-fixes.mjs` — أُبقي في المستودع)، ولقطات `shots/qa-*-services-end.png`, `qa-*-plane-end.png`, `qa-*-hero-end.png`, `loader-seek-*.png` (حُذفت سكربتات التشخيص المؤقتة بعد الاستخدام). Lighthouse قِيس فعليًا بـ CLI (المتصفح الداخلي كان منقطعًا أثناء عمل المراجع؛ والقياس التالي تمّ بـ `lighthouse@12.8.2` ضد بناء الإنتاج).

| Defect | الحالة بعد الإصلاح | الدليل |
|---|---|---|
| D-01 روابط ميتة/رقم وهمي | **أُصلح** (مع بقاء الاستبدال واجبًا قبل الإطلاق) | روابط `#`/placeholder تُجعَل خاملة ((aria-disabled + بلا href) ولا تقفز للأعلى؛ رقم `966500000000` sentinel لا يفتح محادثات؛ بوابة grep في README |
| D-02 README/git | **أُصلح** | `README.md` كامل؛ repo محلي مهيأ بـ git init + commit محلي فقط — **لم يُدفع ولم يُنشر** بانتظار إذن المالك |
| D-03 حجب الأسعار في الكومة | **أُصلح** | كومة صاعدة بخطوة محسوبة حيًا من ارتفاع الملاحظة والمساحة + إزاحة أفقية متدرجة: قياس rect عند النهاية (1440): ميتا الملاحظتين السفليتين خارج rect الأعلى منهما، والعناوين الثلاثة مقروءة في اللقطات (`qa-1440-services-end.png`, `qa-390-services-end.png`) |
| D-04 مرساة شريط التقدم | **أُصلح** | `transform-origin: 100% 50%` |
| D-05 قصّ الطائرة على الجوال | **أُصلح** | حقل مقيد بـ `42svh`: step4 rect ‏bottom=719 < 740 عند 390×740 (probe) |
| D-06 CTA مزدوج + تسطير/كشف | **أُصلح جزئيًا بانحراف موثق** | حُذف زر «شوف شغلي» (CTA واحد)؛ التسطير الآن عنصر يُرسم بـ scrub عند اكتمال الصبّ؛ الكشف المقنّع للعنوان لا يُنفَّذ كدخول متأخر (العنوان حاضر من أول إطار — choreo §2؛ انحراف DESIGN §5.2 موثق في PLAN ملحق #8) |
| D-07 نموذج التواصل | **أُصلح** | حقل رقم واتساب (tel) + aria-invalid/describedby + aria-live + نص النجاح المعتمد «وصل طلبك…» + طيران MotionPath بنقاط |
| D-08 ease ممنوع | **أُصلح** | `elastic` أزيلت (power3.out) |
| D-09 عناصر خفية قابلة للتبويب | **أُصلح** | `inert` متزامن مع ScrollTrigger (هيرو بعد خروجه، روابط الأعمال خارج نافذتها، main/الهيدر أثناء اللودر) + شبكة أمان inline عند فشل الوحدة |
| D-10 HTML غير صالح | **أُصلح** | حُذف `</main>` المكرر؛ الفوتر خارج `<main>` |
| D-11 انحراف Tokens | **أُصلح** | قيم Paper/Ink طابقت DESIGN §2.1 حرفيًا (+ primitives مشهد الشاي مسماة) |
| D-12 معايرة الهيرو | **أُصلح** | زووم 1.45/1.3؛ سائل 230 (80%)؛ بخار يصعد (`y:-34`) ويتلاشى قبل الزووم |
| D-13 آليات السكتش | **أُصلح جزئيًا** | DrawSVG فعلي للخطوط؛ نصوص لكل كتلة؛ انزلاق كلمات المراحل؛ اللابتوب بمحتوى موقع مصغر أغنى — التحبير بطبقتين متقاطعتين يبقى انحرافًا موثقًا (PLAN #9) |
| D-14 مسافات عمل الجوال | **أُصلح** | دخول `±14vw/∓12vw` على الجوال + إزاحة نطاق تمرير الهاتف |
| D-15 ذيل الطائرة بلا احتفاظ | **أُصلح** | طيران 0–85% + hold؛ step4 يكتمل قبل فك التثبيت |
| D-16 تصليب الماركي | **أُصلح** | عرض مخبّأ (resize/fonts)، سرعة Lenis، انحناءة skew مقيدة ±6° |
| D-17 will-change دائم | **أُصلح** | أُزيل من 9 مواضع؛ يُضاف فقط أثناء نشاط المشهد (`.is-animating`) عدا مسارات الماركي الموثقة |
| D-18 فلاتر حية | **أُصلح** | ظلال صندوق ثابتة + ظل ملاحظة بلا blur حي |
| D-19 أوزان خطوط زائدة | **أُصلح (تجاوز الإصلاح)** | استضافة ذاتية: Alexandria متغير (ملف لكل مجموعة) + Plex ‏400–700 فقط؛ حُذف 300/600 الزائدان |
| D-20 حلقة فوكس النموذج | **أُصلح** | أُزيل `outline:none` العام؛ حلقة `:focus-visible` كاملة للوحة المفاتيح |
| D-21 ارتفاع شعار الهيدر | **أُصلح** | `min-block-size:48px` |
| D-22 غياب h2 الأعمال | **أُصلح** | `<h2 class="visually-hidden">` |
| D-23 تباين الشاي للنص الصغير | **أُصلح** | زر الموقع المصغر ومؤشر «افتح» على `--tea-800` (5.95:1) |
| D-24 ثغرات No-JS | **أُصلح** | `<noscript>` موسّع: خطوات الطائرة ظاهرة، كشف اللابتوب مفتوح، ملاحظات متدفقة مقروءة |
| D-25 أدلة QA | **أُصلح** | `qa-check.mjs` يكتب JSON نقيًا UTF-8 + freeze-hold + عكس 4 مشاهد + لقطتا حدود + فحص resize؛ حُذفت qa-out*.json |
| D-26 أسعار مخترعة | **يبقى واجب مالك قبل الإطلاق** (تصميم مقصود) | الأسعار الآن في `src/content.js` فقط + بوابة grep في README؛ لا نشر قبل الاستبدال |
| D-27 مفتاح اللودر/الأمان | **أُصلح** | الكتابة عند بدء الانزلاق؛ failsafe inline ‏2.5s يزيل اللودر وأي inert عالق |
| D-28 عدد الخدمات/الظلال | **أُصلح/موثق** | 3 خدمات حسب موجز المستخدم (PLAN #7)؛ ظل لكل ملاحظة (ابن `.note-ground`) |
| D-29 نظافة عامة | **أُصلح** | scrub شريط التقدم 0.6؛ `pinSpacing:true` صريح؛ حُذف anticipatePin الميت من الخدمات؛ مدة الرجوع للأعلى 1.4s |

**نتائج إعادة القياس:**
- QA آلي كامل (7 مقاسات): overflow=0، أخطاء كونسول=0، reverse=PASS، freeze-hold=PASS، عكس المشاهد الأربعة (sketch/work/plane/contact)=PASS/PASS/PASS/PASS في كل مقاس. لقطات الحدود (`work1-end`/`work2-start`) بلا وميض مرئي.
- Lighthouse ‏CLI (جوال، محاكاة افتراضية، بناء الإنتاج، 3 تشغيلات متتالية): **Performance 50–68 · Accessibility 100 · Best Practices 100 · SEO 100 · CLS 0 في كل تشغيل** (LCP ‏3.8–4.4s، TBT ‏640–2280ms — تباين واسع بحمل مضيف القياس نفسه؛ الأرقام المسجلة في `shots/lighthouse-cli.json` لآخر تشغيل). حدّ Performance ≥90 **غير محقق** تحت محاكاة Moto G مع مكدّس GSAP+Lenis والتثبيتات المفروضة بالموجز؛ التدرج الموثق 33←54←68 بعد (استضافة الخطوط، تأجيل مشاهد الطية، لودر أقصر) قبل تباين المضيف. لم يُقَس على جهاز حقيقي — يبقى Performance البند الواحد غير المطابق للحدّ العددي، مع بقية البنود محققة أو موثقة كقبولات.
- اللودر: قلم اللودر يلامس المسار بدقة (تحقق بـ seeks مقاسة + لقطات)، النقاط تُرسم أخيرًا، المدة الكلية ≈1.1s، والتخطي عند الزيارة الثانية فعّال.

**يبقى غير مُتحقق (بصدق):** جهاز حقيقي (أداء/لمس/اهتزاز)، Safari/WebKit، مشية قارئ شاشة كاملة (NVDA/VoiceOver) — رغم إصلاحات inert/landmarks/aria الموثقة أعلاه، FPS تحت خنق CPU ‏4× على ‏360px، وإرسال النموذج منتهيًا بمحادثة حقيقية (مُ intentionally معطل حتى استبدال الرقم).

---

## ملحق v2 — مراجعة فيديو المالك (Videos/1.mp4)

رُوجع الفيديو (88.8s) إطاراتٍ ولقطات مفصّلة (`shots/video-sheet.png` + `video-frame_*`)؛ التفريغ الصوتي الآلي (faster_whisper، عربي) لم يُرجع مقاطع مفهومة، فاعتُمد تعليق المالك المكتوب مصدرًا مع اللقطات. نُفذت كل الشكاوى:

| الشكوى | الإصلاح | الدليل |
|---|---|---|
| خط الشاي خط مستقيم ممل | شريط مدبّب مملوء + خط تدفق منقّط + تموّج morph (A→B→C→A) + حلقات ارتطام + سطح متموّج | `shots/v2-1440-pour.png` |
| البراد لا يتحرك من مكانه | سفر MotionPath فعلي للكوباية ثم ميل ثم عودة (هيرو + اتصال) | `shots/v2-1440-travel.png`، `v2-390-pour.png` |
| البخار لا يتحرك | خيوط dashoffset متدفقة (42/58) تنساب مع التمرير وتنعكس صعودًا | `shots/v2-1440-steam-return.png`، `v2-1440-contact-mid.png` |
| الألوان: برتقالي/بيج للمطعم لا البورتفوليو | لوحة Mint Paper شبابية أحادية الدرجة (بحث ويب + تباينات محسوبة)؛ موثقة في PLAN #14 وDESIGN ملحق v2 | `tokens.css` + كل لقطات v2 |
| القلم ثابت والدفتر يفتح تحته | انحراف استباقي + تدحرج عن الغلاف واستقرار على المكتب | `shots/v2-1440-notebook-roll.png` |
| قلم السكتش سريع/مستطيل غير مفهوم | مسار متصل واحد (رسم+قفزات) + مقبض ثابت بلا autoRotate + كشف كل خط في مقطع عبوره المحسوب من طول المسار (السنّ على الجبهة دائمًا) | `shots/v2-1440-sketch-draw.png` |
| الخطوة الرابعة تختفي/الشاشة ثابتة | كاميرا تتبع داخل التايملاين (العالم ينزاح عكس الطائرة) + بهتان الخطوات السابقة إلى 0.18 + احتفاظ أخير (طيران 0–85%) | `shots/v2-1440-plane-end.png`، `v2-390-plane-end.png` |
| عنوان التواصل مغطى + كوباية فارغة ساكنة | مشهد صبّ جديد: البراد يصبّ من بداية القسم والكوباية بجانب الموبايل تمتلئ حتى النهاية ثم البخار والليمون؛ العنوان فوق المشهد (z-index) | `shots/v2-1440-contact-mid.png`، `v2-390-contact-end.png` |
| السهم لا يظهر | مؤشر ورقة نعناع ظاهر دائمًا على المؤشرات الدقيقة. **الجذر الحقيقي:** مرساة الموقع `inset-inline-start` في RTL كانت تدفع المؤشر السابق خارج الشاشة يمينًا (قياس قبل الإصلاح: rect x=2192 عند ماوس 792) — أُصلحت لمرساة فيزيائية | probe: rect=(792,405) عند ماوس (792,405) + `shots/v2-1440-cursor.png` |

إعادة تحقق v2: بناء ناجح؛ QA شامل 7 مقاسات (reverse/freeze-hold/عكس 4 مشاهد PASS في الكل، overflow 0، أخطاء 0 — `shots/qa-report.json`)؛ لقطات v2 لكل مشهد مُعاينة بصريًا (`scripts/probe-v2.mjs`). Lighthouse لم يُعد قياسه بعد v2 (تغييرات بصرية/حركية أساسًا) — أرقام ملحق v1 تبقى مرجع الأداء.

---

## ملحق v3 — فيديو المراجعة الثانية + تشريح مرجعيين (TAB Kitchen / LiquidInk)

نفذت طلبات المالك الحرفية بعد مشاهدة `Videos/2.mp4` (63.6s؛ لقطات في `shots/video2-*`) وتشريح الموقعين المرجعيين بلقطات وقياسات فعلية (`scripts/probe-refs.mjs` → `shots/refs/`):

| طلب/ملاحظة | التنفيذ | الدليل |
|---|---|---|
| الشاي أحمر دائمًا مهما تغيّرت اللوحة | سائل/تيار/حلقات الشاي أحمر-بني (`#7A2418`→`#B33A22`) في الهيرو والاتصال — مادة مرسومة لا token | `shots/v2-1440-pour.png` |
| ليمون الاتصال لا يُلحق رؤيته | يسقط أبكر (عند ~63% من مشهد الاتصال)، أكبر ×1.3، بدوران واستقرار، ويبقى ظاهرًا | `shots/v2-1440-contact-mid.png` |
| الألوان: لا أخضر ولا برتقالي/بيج | لوحة Cherry-Tea (دارس ألوان + تباينات محسوبة: عميق 6.16:1، فاتح للعرض 3.81:1، على الداكن 7.39:1) — PLAN #20 / DESIGN ملحق v3 | `tokens.css` |
| الاسم: عبد الحميد | `CONFIG.name` + مسار لودر جديد يرسم «عبد الحميد» ضربة واحدة (نقط الباء والياء في مسار النقاط) | `shots/v3-loader-name.png` |
| السهم النعناعي يُلغى → كرة شفافة ملوّنة بالأقسام | كرة زجاجية بإطار `--cursor-accent` يتبدل لكل قسم (`data-accent` في الأقسام الثمانية + قياس مباشر بموضع التمرير)، تكبر فوق الروابط وتظهر «افتح» فوق الأجهزة، وتختفي فوق الحقول وعلى اللمس | probe: rect=(774,387) عند ماوس (792,405)؛ `shots/v2-1440-cursor.png` |
| كل سيكشن له لون وحيوية خاصة (من المرجعيين) | عوالم ألوان: أعمال داكنة برقوقية متدرجة لكل لوحة، أدوات داكنة مفرّغة مضيئة، خدمات وردية، سكتش دافئة، طائرة بيضاء، اتصال غسلة كرزية | `shots/qa-1440-work1-mid.png` |
| الموقع يبدو AI-made / بلا حياة | لمسات بشرية منقولة من التشريح: حافة مكتب وحلقة قهوة وغبار عائم وأغصان نباتية (روح TAB)، هامشيات مصرية مكتوبة («مرّر… الشاي بيتصب لوحده»، «= أهم خطوة، صدّقني»، «الأكثر طلبًا»)، ساعة القاهرة الحية ونقطة التوفر، خطوط سكتش مرتجفة يدويًا، إيقاعات scrub متمايزة (هيرو 0.5/سكتش 0.75/طائرة 0.8/خدمات 0.55)، ميلانات أجهزة مختلفة لكل لوحة، تقليص الفراغات الميتة (أعمال 170%→150%، خدمات 320→260svh وملاحظات تبدأ أبكر) | لقطات v2/qa لكل مشهد |

إعادة تحقق v3: بناء ناجح؛ QA شامل (7 مقاسات PASS كاملة: reverse/freeze/multi-scene، overflow 0، أخطاء 0)؛ Lighthouse أُعيد قياسه أثناء العمل (تشغيل خلفي اكتمل): Performance ‏38 في تلك اللقطة المتزامنة مع فحوص ثقيلة على المضيف (المدى الكلي عبر التشغيلات 38–68، TBT ‏640–5710ms بتباين حمل المضيف)، Accessibility ‏100، Best Practices ‏100، SEO ‏100، CLS ‏0. حدّ ≥90 للأداء ما زال غير محقق تحت المحاكاة على هذا المضيف — بلا تغيير جوهري عن v1/v2.

---

## ملحق v4 — فيديو المراجعة الثالثة (Videos/3.mp4)

| الشكوى | الإصلاح | الدليل |
|---|---|---|
| نص موقع السكتش على الجوال لا يظهر كويس | تركيب جوال مضغوط + لابتوب داخل التدفق: أسفل اللابتوب 699/740 عند 390×740 و597/667 عند 390×667 (قياس rect فعلي عند نهاية التثبيت) + مرساة نص «موقعك القادم» صُححت (direction:ltr) | `scripts/probe-sketch.mjs` |
| لابتوب المشروع الثاني أصغر من الباقين | حُذفت قاعدة تصغيره من v3 — مقاس موحد في اللوحات الأربع | `work.css` |
| «خلّينا نبدأ مشروعك» تغطي «التواصل» على الكمبيوتر | هامش سفلي أكبر للآي برو + line-height 1.3 لعنوان الاتصال | لقطة الاتصال (الآي برو سليم) |
| الكرة تختفي على ألوان الأقسام | كرة بيضاء بمزج difference: تنعكس تلقائيًا (داكنة فوق الفاتح، فاتحة فوق الداكن) — أُلغي نظام لون القسم للكرة | probe rect مطابق للماوس |
| الدفتر والموبايل تحت العنوان في الهيرو | العنقود منقول يمينًا تحت البراد والكوباية في المقاسات الثلاثة، ومركز الزووم معه؛ سطر «عبد الحميد · مصمم…» مكشوف كاملًا | `shots/v2-1440-travel.png` |
| «أعمال مختارة» → «أعمالي» | إعادة تسمية شاملة (آي برو + h2 + فوتر + عدّاد + aria) | `index.html` |

---

## ملحق v5 — فيديو المراجعة الرابعة (Videos/4.mp4): السهم غير واضح

الجذر الموثق: تعديل markup الكرة في v3 فشل صامتًا (تعارض نصي في أداة التحرير) فبقيت ورقة النعناع في الـDOM بلا أي تنسيق (بلا CSS class فعّالة)، فظهرت — إن ظهرت — كعنصر SVG خام ضائع. كشفها فحص الـDOM في هذه الجولة.

الإصلاح النهائي للمؤشر: كرة بيضاء شبه مصمتة 52px بمزج `difference` (تنعكس تلقائيًا عن أي خلفية) + إطار أبيض 3px + هالة متأخرة مستقلة بتتبع 0.45s + تثبيت الموضع داخل الشاشة عند الحواف + إخفاء كامل على اللمس (الكرة والهالة معًا). التحقق البصري بثلاث لقطات (`shots/v5-cursor-{light-hero,dark-work,dark-footer}.png`): فوق الهيرو الفاتح كرة بيضاء واضحة فوق الحروف، فوق لوحة العمل الداكنة كرة ضخمة «افتح» فوق الجهاز، وفي الفوتر الداكن كرة وهالة بارزتين. QA بعد التعديل: 390/1440 بلا أي overflow مصدره المؤشر (كان `DIV.cursor-halo` قبل إخفائه على اللمس وتثبيته داخل الشاشة).

إعادة تحقق v4: QA شامل 7 مقاسات PASS كاملة بعد كل التعديلات (overflow 0، أخطاء 0، reverse/freeze/multi-scene PASS)؛ لقطات v2 محدّثة لكل مشهد مُعاينة بصريًا. Lighthouse: لم يُعد قياسه بعد v4 (تغييرات تخطيط/تباين موضعية لا تمس الأداء جوهريًا) — يبقى ملحقه v3 هو المرجع (38–68 حسب حمل المضيف).

---

## ملحقان v6+v7 — فيديو 5 (المؤشر) وطلبات النشر والشعار

- **v6 (فيديو 5)**: طلب المالك إلغاء الكرة البيضاء الكبيرة والإبقاء على الحلقة المفرّغة الصغيرة وحدها. نُفذ: الكرة `display:none`، والحلقة (30px، إطار أبيض 3px بمزج difference، تتبع 0.12s) هي المؤشر الوحيد؛ تكبر إلى 40px فوق الروابط و56px فوق الأجهزة مع كبسولة «افتح»، ومثبتة داخل الشاشة عند الحواف، ومخفية على اللمس. الدليل: `shots/v5-cursor-{light-hero,dark-work,dark-footer}.png` — الحلقة المفرّغة واضحة فوق الفاتح والداكن، والكرة المصمتة غائبة كليًا.
- **v7 (طلبات لاحقة)**: عنقود الهيرو (دفتر/موبايل/قلم) نُقل يمينًا أكثر تحت البراد والكوباية في المقاسات الثلاثة؛ يدا برّادي الشاي (هيرو+اتصال) رُسمتا فوق الجسم بحلقة سميكة بارزة بعد أن كانتا مغطاتين بالجسم؛ الاسم الكامل «عبد الحميد رزق» في كل المواضع + الإيميل `abodzxos946@gmail.com` زرًّا في التواصل ورابطًا في الفوتر؛ شعار صممه وكيل متخصص (كوباية شاي-متصفح: بخار على هيئة ع، حافة متصفح بنقاط وشريط عنوان، شاي أحمر، قاعدة قلم) في الهيدر (46px) والفوتر (104px) وأيقونة تبويب (مفهوم ع داخل متصفح لوضوحه في 16px)؛ النشر على GitHub Pages من فرع main بعد دمج فرع الإصلاحات (بإذن مالك صريح: «عايز أشغل الموقع على جوالي»). QA بعد v7: شامل 7 مقاسات PASS (overflow 0، أخطاء 0) قبل الدمج.

---

## ملحق v6 — فيديو المراجعة الخامسة (Videos/5.mp4): إلغاء الكرة الكبيرة

طلب المالك حرفيًا: «شيل الدائرة البيضاء اللي فوق وسيب الصغيرة المفرّغة من النص» — أي إلغاء الكرة البيضاء المصمتة (التي أُضيفت في v5 لتوضيح المؤشر) والإبقاء على الحلقة المفرّغة وحدها مؤشرًا.

المنفذ: `.cursor-ball{display:none}`؛ الحلقة (`.cursor-halo`) صارت المؤشر الأساسي: قطر 30px، إطار أبيض 3px بمزج `difference` (تنعكس عن أي خلفية: داكنة فوق الفاتح وفاتحة فوق الداكن)، تتبع دقيق 0.12s، تكبر إلى 40px فوق الروابط و56px فوق الأجهزة مع بقاء كبسولة «افتح» تحتها، مثبتة داخل الشاشة عند الحواف، ومخفية مع الكرة على اللمس. الدليل: `shots/v5-cursor-{light-hero,dark-work,dark-footer}.png` (حلقة واضحة في التلات خلفيات، والكرة المصمتة غائبة تمامًا — rect width=0 في probe) + QA ‏390/1440 نظيف (overflow 0، عناصر متجاوزة 0).

---

## ملحق v8 — نسخة الجوال الاستاتيكية (طلب مالك: «تقيل على موبايلي خليه استاتك»)

على الشاشات ≤767px: لا Lenis، لا pins، لا لودر، ولا تحميل لحزم المشاهد أصلًا (hero/sketch/work/services-plane/contact تُستورد ديناميكيًا فقط عند ≥768px) — كل سيكشن يُعرض بحالته النهائية عبر CSS ‏`.is-static` (شاي مملوء وبخار ثابت ودفتر مفتوح وملاحظات متدفقة وخطوات ظاهرة وهاتف بشاشة مقلوبة) مع سكرول طبيعي خفيف. الديسكتوب يبقى بالتجربة الكاملة. التحقق: لقطات موبايل استاتيكية (`shots/v2-390-{travel,contact-end}.png` — الشاي مملوء والبخار والليمون ظاهرون من أول لحظة) + QA ‏390/1440 PASS (overflow 0، أخطاء 0). ملحوظة: فحص reduced-motion على 390px يمر بنفس المسار الاستاتيكي (قيم `laptopReveal/note1 = none` من CSS) وهو سلوك مقصود.

### إلغاء v9
بقرار مالك لاحق أُلغيت النسخة الاستاتيكية بالكامل (حُذفت كتلة `.is-static` من CSS وأُعيدت تهيئة كل المشاهد على الجوال مع Lenis) — الجوال الآن بالتجربة المتحركة المعاد تركيبها ذاتها كما الديسكتوب. التحقق: لقطتا `shots/v2-390-{travel,pour}.png` تُظهران حالتين مختلفتين من مشهد الصبّ عند موضعي تمرير مختلفين (كوباية فارغة ثم ممتلئة جزئيًا) — الحركة حية بدليل. بقي من v8 تقسيم حزم المشاهد (تجميلي أدائيًا) دون أي أثر بصري.

---

## ملحق v10 — فيديو 6: مشهد الاتصال يثبت (sticky) أثناء السكرول

طلب المالك: مشهد صبّ الشاي في قسم التواصل كان يختفي قبل اكتمال الأنيميشن (الكوباية تُقصّ آخِر السكرول، وعلى الديسكتوب لا يُرى البراد وهو يرجع بعد الامتلاء). أراد: الكوباية والموبايل بظهره يرافقان السكرول ظاهرَين دائمًا، والبراد فوقهما، على الموبايل والديسكتوب معًا.

> **تعديل v11 (فيديو 7 — قرار مالك لاحق):** أُلغي الشريط الثابت على الجوال فقط — كان النص والفورم يختفيان تحته أثناء السكرول. رجع تخطيط الجوال لما قبل v10 حرفيًا (مشهد عادي فوق النص، بلا `sticky`)، وبقي sticky الديسكتوب كما هو لأنه مظبوط على الكمبيوتر. التحقق: `shots/v2-390-contact-{mid,end}.png` (نص وفورم ظاهرين كاملين) + QA ‏390/1440 PASS.

---

## ملحق v12 — فهرس أعمالي بمعاينة عائمة (أولوية #1 من REFERENCE_SITES.md)

بطلب مالك («اعمل اللي قلت عليه جاهز للتنفيذ، من غير تداخل، ولو ما طلعش حلو نشيله ونرجع للأصل»): فهرس أعمال جديد أعلى لوحات «أعمالي» (`index.html` — صفوف 01–04 باسم/نوع كل مشروع من `CONFIG.projects` عبر `applyConfig`)، ومعاينة عائمة تتبع المؤشر عند التمرير فوق أي صف.

**عزل الكود (شرط المالك):** المنطق كله في موديول مستقل واحد `src/work-preview.js` (بلا GSAP/ScrollTrigger، lerp يدوي بـrAF، يُخفى عند التمرير/تغيير المقاس)، يُحمّل من `main.js` كحزمة منفصلة للديسكتوب فقط (مؤشر دقيق + ≥1024px + بلا reduced-motion)؛ والستايلات في كتلة موسومة v12 في نهاية `work.css`، والوسم في `index.html` موسوم v12. الإزالة = revert لكوميت v12 واحد فقط. على الجوال: لا موديول ولا معاينة — الفهرس قائمة تنقّل عادية.

**فخ وُجد وأُصلح أثناء التنفيذ:** `position:fixed` مع `inset-inline-start:0` في RTL يثبّت العنصر من اليمين فتنكسر إزاحة `translate3d` المحسوبة من `clientX` (المعاينة ظهرت خارج الشاشة يمينًا، rect x=1819) — الحل `left:0` فيزيائي بتعليق موثّق في `work.css`.

الدليل: `shots/preview-hover-1440.png` (المعاينة ظاهرة بلقطة عيادة د. سارة بجانب المؤشر والصف ملوّن) و`shots/preview-index-390.png` (فهرس جوال نظيف بلا معاينة) + QA ‏390/1440 PASS (المشاهد المثبتة الأربعة سليمة بعد إدخال الفهرس).

---

## ملحق v13 — إبطاء السكرول ~50% (طلب مالك)

المالك وجد سكرول البورتفوليو سريعًا جدًا وطلب إبطاءه 50% على الأقل مع تجربة فعلية للقياس. القياس قبل التعديل (`scripts/probe-scroll.mjs` — 14 نبضة عجلة ×240px): وصول إلى 3360px خلال ~2.5s بذروة ~1750px/s.

المنفذ في `src/main.js` فقط: Lenis `duration: 1.15→2.0` + ‏`wheelMultiplier/touchMultiplier: 0.55`. جُرِّب أيضًا رفع قيم `scrub` ×~1.8 في كل المشاهد فرفضه QA (freeze/reverse FAIL — المشهد ظل يتحرك بعد وقوف السكرول بسبب زمن اللحاق الأطول من زمن استقرار الفحص)، فأُعيدت `scrub` لأصولها وبقي إبطاء Lenis وحده — وهو وحده يحقق المطلوب دون فصل المشهد عن الإصبع.

القياس بعد التعديل بنفس الإدخال: ‏1848px بدل 3360px (‏0.55×) بذروة ~860px/s — أي أبطأ ~50% فعلًا. QA ‏390/1440 PASS كامل (عكس/تجميد/مشاهد). مشروع صُبحيّة (`subhiyyah/`) تُرك جانبًا كما طلب المالك — غير مدمج في هذا الكوميت ولا يؤثر في بيلد البورتفوليو.

**إبطاء إضافي (نفس اليوم، طلب مالك: «لسه سريع»):** المضاعفات 0.55→0.35 والزمن 2.0→2.4. القياس النهائي بنفس الإدخال: ‏1176px (‏0.35× الأصل) بذروة ~525px/s — أبطأ ~65% من الأصل و~36% من إبطاء v13 الأول.

---

## ملحق v14 — الصفحة تفتح على الهيرو دائمًا (طلب مالك)

المالك فتح الرابط على جواله فوجد الصفحة تبدأ بعد صبّ الشاي في الهيرو. التشخيص بـ`scripts/probe-start.mjs`: فتحٌ جديد نظيف = `scrollY 0` ✓، لكن سكرولًا ثم إعادة تحميل في نفس السياق يُرجع المتصفح إلى 1520px — **سلوك استرجاع موضع التمرير الافتراضي في المتصفح** عند إعادة فتح نفس الرابط.

الإصلاح بطبقتين: سكربت مضمّن في `<head>` (قبل أول رسم) + دفاع في `main.js` — كلاهما: `history.scrollRestoration = 'manual'` و`window.scrollTo(0,0)` عند غياب أي `#hash` (الروابط العميقة لأقسام الموقع تبقى محترمة).

التحقق بعد الإصلاح بنفس السيناريو: ‏`reload-after-scroll: before=3000 after=0` (كل العيّنات صفر من أول لحظة) + QA ‏390/1440 PASS. يُلاحظ على الجوال الحقيقي: قد يحتاج مسح كاش المرة الأولى لأن المتصفح قد يخدم النسخة القديمة من الكاش.

---

## ملحق v15 — فلاش بداية الهيرو + ماركي أدوات تلقائي (نقطتا مالك)

- **النقطة 1 (أول ما بيفتح بتطلع كوباية الشاي مصبوبة):** السبب أن ماركب الهيرو الافتراضي بحالته النهائية ظاهريًا (بخار بلا `opacity`، دفتر مفتوح) والحالات الابتدائية لا تُضبط إلا عند وصول حزمة `hero.js` — وعلى اتصال بطيء قد يسبقها رفع اللودر الاحتياطي (2.5s). الإصلاح: قسم الهيرو يبدأ بـ`is-pending` يخفي المشهد (`visibility:hidden` على `.hero-zoom`/`.hero-copy`)، ويرفعه `hero.js` في نفس مهمة ضبط الحالات الابتدائية (`src/scenes/hero.js`)، مع شبكتي أمان: كاتش فشل الاستيراد في `main.js` وسكربت الهيدر الاحتياطي — و`<noscript>` يعرضه دائمًا. الدليل: `shots/points-hero-390.png` (كوباية فارغة `height=0`، دفتر مقفول، براد في مكانه، عنوان ظاهر) + سيناريو حظر الحزمة (الوضع الافتراضي المقروء يظهر، لا إخفاء أبدي).
- **النقطة 2 (أدوات «أشتغل بـ» تتحرك لوحدها لا مع السكرول):** أُلغي محرك الماركي التفاعلي مع سرعة التمرير من `main.js` بالكامل، واستُبدل بأنيميشن CSS لا نهائي (`marquee-auto` ‏34s، إزاحة ‏-50% بين مجموعتين متطابقتين، الصف الثاني بالعكس) — يدخل من اليمين ويخرج لليسار ويعيد الكرة، ويتوقف مع `prefers-reduced-motion`. القياس: تقدّم ‏285px في 3.5s بلا أي سكرول.

QA ‏390/1440 PASS (عكس/تجميد/مشاهد) بعد التعديلين.

**ملحق v16 — إبطاء 60% إضافي على الجوال فقط (طلب مالك):** القياس قبل التعديل بـ`scripts/probe-touch-scroll.mjs` (سحبة إصبع 420px على 390px): ‏405px سكرول — أي أن `touchMultiplier` الحالي كان بلا أثر فعلي لأن سكرول اللمس الطبيعي في Lenis لا يُزامَن إلا بـ`syncTouch`. الإصلاح في `main.js`: عند مؤشر خشن أو عرض ≤1023px يُفعَّل `syncTouch` مع `touchMultiplier: 0.4`، والديسكتوب بلا تغيير (`wheelMultiplier 0.35` كما هو). القياس بعد التعديل بنفس السحبة: ‏168px بدل 405px (−58.5%، ≈ المطلوب 60%)، وقياس عجلة الديسكتوب ثابت عند 1176px. QA ‏390/1440 PASS تحت `syncTouch` (عكس/تجميد/مشاهد).

**تعديل v17 (طلب مالك: سرعة الجوال +10%):** ‏`touchMultiplier` الجوال 0.4→0.44. القياس بنفس سحبة `probe-touch-scroll.mjs`: ‏184px بدل 168px (+9.5%)، والديسكتوب ثابت (1176px).

---

## ملحق v18 — مدار أدوات دائري دوّار (بدل الشريطين الأفقيين)

المالك وجد قسم «أشتغل بـ…» فارغًا (شريطان رفيعان وسط مساحة داكنة كبيرة) وطلب: الأدوات في **حلقة دائرية مغلقة تلف بلا نهاية**.

المنفذ: حُذف ماركي الشريطين من الـHTML والـCSS والـJS بالكامل، واستُبدل بمدار `tools-orbit` — 8 كلمات أدوات (HTML…SEO) موزعة على محيط دائرة بفواصل نقطية كرزية، مرسومة بـJS في `main.js` (`initToolsOrbit`) بكلمات مستقيمة أفقية تدور حول مركز ثابت (شارة «8 أدوات»)، بسرعة 7.5°/ث (دورة ~48s)، تعمل فقط أثناء ظهور السيكشن (IntersectionObserver) وتقف عند `prefers-reduced-motion` (وضع ثابت مقروء)، مع حلقة متقطعة خلفية تدور عكسيًا بـCSS. القائمة النصية للمقروء الآلي (`.visually-hidden`) باقية كما هي، والمدار الزخرفي `aria-hidden` ضمنيًا بإنشائه كعناصر غير تفاعلية.

فخ وُجد وأُصلح أثناء التنفيذ: جعل `transform` الكلمات بإحداثيات مركز مطلقة فوق تمركز العنصر الأصلي عند 50%/50% ضاعف الإزاحة (الكلمة الأولى عند x=1601 خارج الشاشة) — الإزاحة الآن من المركز فقط.

الدليل: `shots/orbit-{1440,390}-t1.png` (المدار كاملًا ظاهرًا على المقاسين) + قياس تقدّم الكلمة الأولى بلا أي سكرول + QA ‏390/1440 PASS.

**ملحق v19 — شرائط متحركة لا نهائية بدل المدار (توضيح مالك بلقطة صُبحيّة):** أُلغي المدار الدائري v18 واستُبدل بثلاثة شرائط أفقية متحركة تلقائيًا بلا سكرول (حلقة CSS ‏-50% بين نسختين متطابقتين): شريط أحمر صريح (`--tea-400`/نص أبيض) كمرجع الشريط الأحمر في صُبحيّة، وشريط مفرّغ بالعكس، وشريط فاتح (`--paper-200`/حبر) — تملأ السيكشن بدل فراغ الشريطين الأصليين. فخ وُجد وأُصلح: المسار الأعرض من الشاشة كان يبدأ من خارج اليسار في RTL (محاذاة يمين) فتفرغ الحلقة عند نهايتها — الحل `direction: ltr` على الحاوية (قياس قبل: ‏trackLeft ‎-3654‎؛ بعد: يساوي transform نفسه). الدليل: `shots/strip-{1440,390}-t1.png` + تقدّم ‏~290px في 3.5s بلا سكرول + QA ‏390/1440 PASS.

---

## ملحق v20 — الشريط المنحني (تقنية kitefold بنسخة خفيفة)

بناءً على فيديوهات 2026-12-12 (تفكيكها وتصنيفها في `REFERENCE_SITES.md` ملحق 2026-12-12): نُفِّذت تقنية الشريط المنحني القابلة للتنفيذ كسيكشن جديد «معرض سريع» بين السكتش والأعمال — 8 كروت من لقطات المشاريع الحقيقية (`CONFIG.projects` × ديسكتوب/جوال) موزعة على قوس رياضي (إزاحة + ميل + مقياس عمق + تلاشي أطراف)، وإزاحة القوس الكلية مربوطة بالسكرول (`scrub` قابل للعكس) في موديول معزول `src/curved-ribbon.js` (CSS 3D بلا WebGL حفاظًا على أداء الجوال). ريل الفيسبوك (شاشة منحنية Three.js بنفسجية) وفيديو العطور (زجاجات WebGL عائمة) صُنِّفا **مرجعين بصريين** لا يُنسخان حرفيًا (تدرجات بنفسجية/كلفة WebGL)، وفيديو «One line builds websites» صُنِّف **طريقة شغل** معتمدة أصلًا عندنا.

الدليل: `shots/ribbon-{1440,390}-{a,b}.png` (القوس ظاهر ومزاح بين موضعي سكرول) + QA ‏390/1440 PASS بعد الإدخال بين السكتش والأعمال.

---

## ملحق v24/v25 — SYILVA في «أعمالي» + سرعة جوال +10%

أُضيف مشروع SYILVA كلوحة خامسة في قسم الأعمال (صف فهرس 05 + بانل pinned بمشهد السكرول الداخلي المعتاد) بلقطات حقيقية من الموقع الحي (`abodzxos946-prog.github.io/syilva/`) ملتقطة بـ`scripts/capture-syilva.mjs` — هيرو SYILVA ظاهر في شاشتي اللابتوب والهاتف على المقاسين، والرابط يفتح الموقع الحي. ثم طلب المالك تسريع سكرول الجوال 10%: ‏`touchMultiplier` الجوال 0.44→0.484 — القياس بسحبة 420px: ‏203px بدل 184px (+10.3%)، والديسكتوب ثابت (1176px). QA ‏390/1440 PASS بعد الإضافتين. الدليل البصري: `shots/work5-{1440,390}.png`.

المنفذ: `.contact-scene{position:sticky}` — عمود ثابت على الديسكتوب (`top:112px`)، وشريط ثابت أعلى الشاشة على الجوال ≤1023px (`top:58px`، خلفية tea-50، حد سفلي متقطع، SVG بسقف 300px)، مع تقديم توقيت رجوع البراد (`src/scenes/contact.js`: motionPath الرجوع من 7.6 إلى 7.3) حتى تتم الرحلة داخل النطاق المرئي. **سبب فشل المحاولة الأولى**: `.scene-contact{overflow:hidden}` كان يخلق حاوية تمرير تكسر `sticky` داخل القسم رغم صحة القاعدة — أُصلح بتغييرها إلى `overflow-x:clip` (لا يخلق حاوية تمرير)، مع بقاء `html/body` على `overflow-x:clip` أصلًا. الدليل: `shots/v2-390-contact-{early,mid,end}.png` (الشريط ثابت أعلى الشاشة في الحالات الثلاث: صبّ → امتلاء → ليمون/فقاعة) و`shots/v2-1440-contact-end.png` (البراد عاد مستقيمًا والمشهد ظاهر كاملًا بجوار النموذج). QA ‏390/1440 PASS (تجاوز 0، أخطاء 0، عكس/تجميد/مشاهد ناجحة).

---

## ملحق v26 — إصلاح «كل حاجة بايظة عند الفتح وتتصلح بـF12» (فيديو 34)

التشخيص من فيديو المالك (34.mp4): المشاهد المثبتة متداخلة/مكسّرة عند الفتح العادي على مقاسات نافذة حقيقية، وتستقيم فورًا عند تغيير المقاس (أيقونة الجهاز في DevTools) — توقيع حساب مواضع ScrollTrigger قبل استقرار الخطوط/المقاس ثم عدم إعادة حسابها. الإصلاح الجذري في `src/main.js`: (1) الهيرو والسكتش لا يُهيّآن إلا بعد `document.fonts.ready` + حدث `load` (بسقف 2.5s وشبكة أمان اللودر القائمة)؛ (2) `ScrollTrigger.config({ignoreMobileResize:true})` ضد قفزات شريط عنوان الجوال؛ (3) شبكة أمان: `ResizeObserver` على الجسم + `visualViewport` + `orientationchange` + عودة التبويب + إعادة حساب مجدولة عند التحميل (1.2s و3.5s)، بحارس مقاس ضد الحلقات — أي تغيّر مقاس فعلي يعيد حساب الـpins تلقائيًا بنفس أثر أيقونة الجهاز اليدوية. التحقق: `scripts/probe-broken.mjs` (عادي + خطوط مؤخرة 3.5s) و`scripts/probe-widths.mjs` (1366/1536/1920) — الهيرو سليم من أول رسم بلا أي تغيير مقاس يدوي، وQA ‏390/1440 PASS (عكس/تجميد/مشاهد).

## ملحق v27 — الهيرو على روح هيرو SYILVA (طلب مالك بعد فيديو 34)

أعيد بناء هيرو البورتفوليو بمكونات هيرو SYILVA نفسها مكيّفةً لهويته، مع بقاء قصة السكرول (صبّ الشاي ← بخار ← زووم الدفتر) كما هي scrubbed بالكامل: خلفية داكنة مسطّحة `--ink-900`؛ شعاع نافذة WebGL2 مقتبس من `ecorce/src/scene/window-light.js` إلى `src/window-light.js` (قاعدة بلون ink الموقع، بديل CSS عند غياب WebGL2، إيقاف خارج الشاشة) ويُحمّل داخل حزمة الهيرو الكسولة فقط (11KB، لا يلمس الحزمة الرئيسية)؛ إطار «طاولة عمل» knolling بمساطر 0–9 تستقر داخله أدوات المكتب الحالية بإعادة تموضع على الديسكتوب/التابلت/الجوال؛ عمود نسخ أضيق كهيرو SYILVA (عنوان 3 أسطر بلا التفاف على ≥1024، و«وتبيع.» بلون `--tea-300`، زرا «ابدأ مشروعك» + «شوف أعمالي»، صف ثقة من ثلاث حقائق عمل)؛ دخول عنوان مقنّع mask-line زمني وحيد عند التهيئة (استثناء كاللودر، لا يمس خط السكرول)؛ هيدر فاتح مُجمّد دائمًا بلا منطق JS ليبقى مقروءًا فوق الداكن والفاتح. تكديس الجوال والتابلت العمودي كهيرو SYILVA (نسخ أعلى فطاولة أسفل) بنفس قصة الصبّ — لا إلغاء للحركة على الجوال. فخ مُصغِّر جديد موثّق: اختصار `inset-inline` في قاعدة جوال بقي منطقيًا فهزمته قاعدة تابلت مُحوّلة فيزيائيًا (`left:42%` بخصوصية `:lang` الأعلى) — عولج بخصائص فيزيائية وبخصوصية `#hero .bench-frame` وتحقّقنا منه في CSS المبني. التحقق: لقطات `shots/fix-hero-{1366,1536,1920}.png` و`shots/v27-hero-{390,768}.png` (+منتصف الصبّ)، قياس الديسكتوب ثابت 1176px، وQA ‏390/768/1440 PASS (تجاوز 0، أخطاء 0، عكس/تجميد/مشاهد، ومسار reduced سليم).

---

## ملحق v28 — رجوع الهيرو فاتحًا + باليت «ورق وبرونز» الفاخرة (طلب مالك)

تصحيح المالك بعد v27: أراد «روح» هيرو SYILVA فقط (التخطيط: طاولة عمل، ضوء نافذة، دخول عنوان مقنّع، زران وصف ثقة) دون ألوانه الداكنة. أُرجع الهيرو لألوان البورتفوليو الفاتحة الأصلية أولًا (خلفية ورق، نص فحمي، أزرار افتراضية)، مع تصفير شعاع النافذة لقاعدة ورقية ‎#F4EFE6‎ بشعاع شمس خفيف، وإطار الطاولة بسطح رملي ‎#EAE3D5‎ (`src/window-light.js` + `scenes.css`). ثم عُمّمت باليت المالك الفاخرة على الموقع كله: ورق ‎#F4EFE6‎، سطح ‎#EAE3D5‎، فحم ‎#171614‎، ثانوي ‎#5E584E‎، برونزي ‎#9A7236‎ (‎#5F421C‎ للنصوص الصغيرة المميزة، ‎#C69C53‎ على الداكن؛ تباينات مقاسة 15.8/6.2/8.0/7.1)، وأقسام الأعمال والفوتر بفحم متدرج. الاستبدال شمل الرموز وكل الألوان المثبتة في SVG الخمسين+ موضعًا (`#211114`→‎#171614‎، أحمر التمييز→برونزي) مع **حماية درجات الشاي** (التيار/السائل/الغطاء/الشعار) من أي تبديل. ملاحظاته العملية: الاسم النهائي مثبّت نصيًا في الـHTML كاملًا (لا ‎[الاسم]‎ في أي موضع، والساعة الحية «القاهرة» تعمل كما هي)، والأعمال أُعيد ترتيبها بالأقوى بصريًا أولًا (SYILVA ← مِحماص ← دهن عود ← عيادة ← صُبحيّة) بنصوص هدف/نتيجة لكل مشروع وحقل `img` مستقل لملفات اللقطات في الشريط المنحني، واللوحات الداكنة الفحمية هي سكشن التباين المقترح. التحقق: لقطات الهيرو (1366/1536/390/768 + منتصف الصبّ بالشاي الأحمر-البني) ولوحة SYILVA الأولى والتواصل والفوتر والخدمات، وQA ‏390/768/1440 PASS، وقياس الديسكتوب ثابت 1176px.

---

## ملحق v29 — إصلاح التحميل الأولي (برومبت 1) + إصلاحات برومبت 2 (محلي، بلا نشر)

**التشخيص المقاس (`scripts/probe-init.mjs` قبل أي تعديل):** في ‎#work‎ العميق قفز المتصفح إلى ‎y=2358‎ بمواضع ما قبل الـpins ثم نما الارتفاع ‎13020→23996‎ فهبطنا على السكتش والشاي مصبوب؛ اللودر بلا سقف مستقل عن الحزمة وبلا قفل سكرول؛ والهيرو كان ينتظر ‎fonts.ready‎ مفتوحًا. **الإصلاح:** في الهيد: ‎scrollRestoration=manual‎ + ‎scrollTo(0,0)‎ دائمًا + نزع الهاش مؤقتًا (يمنع قفزة المتصفح) + قفل ‎loader-lock‎ قبل أول رسم؛ سقف صلب 1000ms في سكربت inline مستقل عن الحزمة؛ تهيئة بسباق خطوط 350ms والهيرو وحده بوابة الكشف (السكتش والمؤجلات والـWebGL بعد الكشف)؛ كشف منسَّق مرة واحدة: ‎refresh(true)‎ بأولويات لكل مشهد ثم فك القفل ثم هبوط وحيد (قمة أو هدف بإزاحة 84px، اللوحات بلا إزاحة)؛ تقصير ‎pin‎ الجوال (هيرو ‎160%‎/سكتش ولوحات ‎120%‎/طائرة ‎160%‎)؛ وسرعة لمس الجوال ‎+10%‎ فقط (‎0.484←0.532‎، سحبة 420px: ‏224px بدل 203px، الديسكتوب ثابت). **القبول (`scripts/probe-acceptance.mjs`، 22 فحصًا): الكل PASS** — لودر مرئي 952–1191ms، ‎scrollY=0‎ والشاي غير مصبوب باردًا وبعد إعادة تحميل من منتصف الصفحة، ‎#work‎ يهبط على الأعمال بلا قفزة مسبقة (ذروة ما قبل الكشف 0)، رجوع/تقدّم سليمان، شبكة بطيئة تُكشف بالسقف، و‎reduced-motion‎ بلا فخ وشاي ساكن مملوء.

**برومبت 2 (P0/P1، بلا أي بيانات مخترعة):** روابط واتساب/خمسات/مستقل غير المهيأة موسومة «قريبًا» ثانوية الشكل ومعطّلة فعليًا، والإيميل يفتح رسالة معبأة؛ كل مشروع له ‎slug/status/role‎ — SYILVA وحده «موقع حي» بزر فعلي، والباقي «معاينة تجريبية» بلا زر وهمي، وصفوف الفهرس تقفز للوحة مشروعها ‎#project-<slug>‎؛ الشريط المنحني كروته روابط حقيقية مع زري سابق/التالي؛ النموذج بتحقق لمسي وأخطاء لكل حقل مرتبطة بـ‎aria-describedby‎ وتركيز على أول خطأ ومنع إرسال مزدوج وتركيب إيميل صادق عند غياب واتساب؛ بطاقات الأسعار متتابعة مقروءة على الجوال (بلا كومة مثبتة)، وشارة «الأكثر طلبًا» من ‎CONFIG.services[].badge‎ فقط؛ قسم أسئلة وشروط من ‎CONFIG.faq/terms‎ (المجهول «يُتفق قبل البدء»)، وتنقل ديسكتوب + شريط سفلي جوال، وSEO (canonical/Twitter/JSON-LD بوقائع موثقة فقط). **التحقق (`scripts/probe-p2.mjs`، 21 فحصًا): الكل PASS**، وQA ‏390/768/1440 PASS بعد كل التعديلات. **يحتاج مالك:** رقم واتساب حقيقي، رابطا خمسات ومستقل، سطر التوفر الاختياري في ‎CONFIG.availability‎ — كلها معروضة «قريبًا»/مخفية حتى تُملأ. لم يُعمَل commit/push/deploy التزامًا ببرومبت 2.

---

## ملحق v30 — إصلاح فساد أول-تحميل (فيديو 55، محلي بلا نشر)

**التشخيص المقاس (`scripts/probe-cold.mjs`: كاش معطّل + شبكة ‎400kbps‎ + رحلة بعجلة الفأرة فور ذهاب اللودر):** قبل الإصلاح انفتح السكرول بينما ‎spacers=0‎، ثم أُدخلت مساحات الـpin الثمانية (‎+12431px‎) أثناء الرحلة فقفز الموضع (التسلسل ‎services ← hero‎ في المنتصف) وتداخلت اللوحات فوق المشاهد السابقة — وهو ما يُصلحه الـCtrl+R لأنه يُهيّئ كل شيء قبل التمرير. **الإصلاح:** قفل السكرول يبقى حتى اكتمال إنشاء كل الـpins (هيرو+سكتش+المؤجلات) ثم ‎sort()+refresh(true)‎ ثم فك مرة واحدة؛ السكتش والمؤجلات تبدأ فور إخفاء اللودر بصريًا (CSS exit مستقل عن خيط JS عند ‎0.7s‎ — تحليل الحزمة كان يحجب مؤقّتات JS نفسها) مع تقطيع التهيئة بفواصل إطار حتى لا تحجب سقف اللودر؛ مهلة أمان inline ضد الحبس عند غياب الحزمة/طول مرضي فقط. **التحقق:** رحلة باردة مخنقة كاملة رتيبة (هيرو←سكتش←شريط←أعمال 01-05←خدمات←عملية←أدوات←أسئلة←تواصل←فوتر) بلا أي تداخل مقاس ولقطات أول-تحميل (`shots/cold-{ribbon,p1,p5,process}.png`)، وقبول البرومبت 1 ‏22/22 (لودر بصري 778–1191ms) بعد إزالة خطاف التشخيص المؤقت، وQA ‏390/768/1440 PASS. لم يُعمَل commit/push/deploy — الحي ما زال v28 حتى يأذن المالك.
