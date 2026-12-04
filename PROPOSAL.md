# Halyard — Design Proposal (Step 1)

*Role: design studio (art director / product designer / front-end engineer). Status: proposal for approval. Nothing is built yet.*

---

## 0. The one idea

Every screen is a **datasheet for a precision instrument**. You should be able to screenshot any page and put it in a lab notebook. Structure comes from a 12-column grid, 1px hairlines, alignment and tabular numbers — not from boxes, cards or glow. The single live element (the request trace) is the product in miniature and it appears, restyled, on every page.

---

## 1. Sitemap

```
/                       Home
  ├─ live trace (hero signature element)
  ├─ integrate in <10 lines (cURL / TS / Python)
  ├─ failure scenarios (before / after traces)
  ├─ benchmarks (p50/p95/p99, failover time) + methodology + "illustrative data"
  └─ comparison: Halyard vs direct provider API vs self-hosted proxy (incl. where Halyard loses)

/pricing                Pricing
  ├─ log-scale request slider (10k → 100M)
  ├─ monthly / annual toggle
  ├─ computed cost per plan + recommended plan (acid = selected value)
  ├─ the formula, shown
  └─ full feature matrix (hairline table, not cards)

/docs                   Docs + Case study
  ├─ sidebar nav + on-page (in-page) anchors + client-side search
  ├─ copyable code blocks (Martian Mono)
  ├─ interactive API playground (mocked responses + simulated errors)
  └─ /docs/case-study/checkout-retry-storms  (labelled FICTIONAL)

/blog                   Blog
  ├─ editorial index: typographic list (no card grid)
  └─ /blog/[slug] article template: code, figures, footnotes

/components (internal)  Shared: TraceInstrument, MetricReadout, CodeBlock, HairlineTable, LogSlider
```

No "features" page, no "customers" page, no logos wall. The product is argued through demos, numbers and code.

---

## 2. Design tokens

### Color (no default Tailwind palette — fully custom)
| Token | Hex | Role |
|---|---|---|
| `--graphite` | `#101110` | page background (the "instrument case") |
| `--surface` | `#181A18` | raised surface (panels that must read as slightly lifted) |
| `--hairline` | `#2C2F2B` | 1px rules, grid lines, borders |
| `--text` | `#ECEDE6` | primary text |
| `--muted` | `#9A9E93` | labels, captions, secondary data (6.9:1 on graphite — AA) |
| `--acid` | `#D7FF3A` | **live state, primary action, selected value only** — <5% of any screen |
| `--fallback` | `#FF6B3D` | error / failed hop — **product UI only** |

Discipline rule: `--acid` is never a gradient, never glows, never fills >5% of a viewport. It marks *exactly one* thing per region: the live cursor, the primary CTA, the selected plan/slider value. `--fallback` appears only inside the trace instrument and playground (a dead provider, an error response) — never in marketing chrome.

### Type
- **Schibsted Grotesk** — headings + body.
- **Martian Mono** — code, metrics, labels, data. `font-feature-settings: "tnum"` everywhere a number appears (latency, cost, counts).
- Body 16–18px, measure capped at **68ch**.

### Type scale (editorial, tight)
| Name | Size (clamp) | Tracking | Line-height | Use |
|---|---|---|---|---|
| Display | 64→104px | -0.03em | 0.94 | hero headline |
| H1 | 40→56px | -0.02em | 1.0 | page title |
| H2 | 28→36px | -0.015em | 1.05 | section |
| H3 | 20→24px | -0.01em | 1.15 | sub-section |
| Body | 16→18px | 0 | 1.5 | prose, max 68ch |
| Label | 11→13px | +0.08em (upper) | 1.2 | mono data labels |
| Metric | 28→56px | -0.01em | 1.0 | mono tabular numerals |

### Grid
- 12 columns, fixed gutter (16px desktop / 8px mobile), outer margin 24px→120px.
- Deliberate asymmetry: hero headline spans cols 1–7; instrument cols 8–12. Pricing controls 1–5; plan comparison 6–12. No mirrored symmetry.
- Rules are 1px `--hairline`, used as section dividers and to separate table cells. A faint full-bleed column rule on desktop only (drawn behind content) reinforces the "datasheet" grid.

### Radius / motion
- Radius `0` default, `2px` on inputs/buttons, `4px` max on the surface panels. No pills.
- Motion 120–240ms, easing `cubic-bezier(.2,.8,.2,1)`. Motion only **explains state**: a hop lights as the request passes; latency number counts; copy button shows a ✓ swap. No fade-up-on-scroll decorations. `prefers-reduced-motion`: static, fully readable, no animation, no hidden content.

---

## 3. Component inventory (the shared visual language)

- **TraceInstrument** — the signature. Horizontal lanes: `Client → Router → Provider(s) → Client`. Packets animate along the line; a failed hop turns `--fallback`, the reroute draws a new segment, the return hop lights `--acid`. Controls: `Kill provider` toggle, `Strategy` (cheapest / fastest / fallback). Live readouts: latency (ms), cost ($), and a streaming JSON log pane.
- **MetricReadout** — mono tabular number + mono label, no icon, separated by hairline.
- **CodeBlock** — Martian Mono, line-numbered, copy button with confirm state. Tabs for cURL / TS / Python.
- **HairlineTable** — 1px rules, no zebra striping, sticky header on scroll, mono for numeric cells.
- **LogSlider** — logarithmic slider 10³–10⁸ with a mono value readout and tick marks at 1k/10k/100k/1M/10M/100M.
- **Tag/State chip** — square 4px-radius, mono uppercase; never an emoji or rounded pill.

No icon library. Marks are drawn: a 8px square (live), a 1px diagonal (failed), a filled triangle (reroute). These are the only "icons."

---

## 4. Hero wireframe (ASCII) — *revised: full-bleed trace*

The headline owns the top band; the trace instrument is the **dominant, full-bleed hero element** below it (not a side panel), so it reads first on desktop and reflows cleanly on mobile.

```
┌──────────────────────────────────────────────────────────────────────┐
│  HALYARD · AI GATEWAY                          DOCS  PRICING  BLOG  ▸  │  <- thin top rule
├──────────────────────────────────────────────────────────────────────┤
│ HEADLINE — COLS 1–12, left-aligned, editorial                         │
│ One API. Many providers. When one fails, traffic moves.               │
│ [Client → Router → Provider]  Halyard routes, retries, caches,        │  <- prose cols 1–8
│ budgets and traces every request.                    (live ● 3 regions)│  <- status chip cols 9–12
│                                                                        │
├──────────────────────────────────────────────────────────────────────┤
│ TRACE INSTRUMENT — full-bleed, COLS 1–12 (the hero, dominant)         │
│                                                                        │
│   Client ─► Router ─┬► Provider A  ✕ timeout  ─┐                      │
│                     └► Provider B  ✓ 412ms  ───┴► Client              │
│                                                                        │
│   latency 412 ms      cost $0.00021      [Kill provider]  [strat ▾]   │
│   { "trace": [ {"hop":"router", ...}, ... ] }   <- streaming JSON log │
│                                                                        │
├──────────────────────────────────────────────────────────────────────┤
│ METRIC STRIP — 9 PROVIDERS · p99 4.2ms · FAILOVER 38ms · 0 CHANGES   │  <- mono tabular
├──────────────────────────────────────────────────────────────────────┤
│ INTEGRATE IN <10 LINES  ·  curl ▸  TypeScript ▸  Python  (tabs)       │  <- copyable CodeBlock
└──────────────────────────────────────────────────────────────────────┘
```
Notes: left-aligned, never centered; no pill badge; the headline states a behavior; the instrument *is* the hero proof and spans the full width. **At 1440×900 the headline band, the full trace and its controls must all fit without scrolling** — the trace is sized to the viewport, not allowed to overflow. Asymmetry comes from the prose block (cols 1–8) vs the live status chip (cols 9–12) and from the trace's asymmetric routing arms. Acid appears only at: the live cursor inside the instrument, the returned-hop marker, and the nav arrow. Fallback orange marks the dead provider — product UI only.

---

## 5. Pricing wireframe (ASCII)

```
┌───────────────────────────────┬─────────────────────────────────────────┐
│ COLS 1–5  calculator          │ COLS 6–12  plan comparison              │
│                                │                                         │
│ MONTHLY [●] ANNUAL             │  PLAN      INCLUDED   YOUR COST   SEL.   │
│                                │  Dev   0$   100k       $0         ·     │
│ requests / month               │  Team  99$  2M         $99        ◤     │  <- acid = selected
│ 10k ──●────────────── 100M     │  Scale 499$ 20M        $539       ·     │
│  1.4M  (mono, log scale)       │                                         │
│                                │  formula:                              │
│ → recommended: TEAM            │   Team = 99 + max(0, (1.4M-2M)/1M)*40   │
│   $99 / mo, 2M included        │   (your usage is below included → $99)  │
│                                │                                         │
│ [ Start on Team → ]  (acid)    │  annual: base −20% only                 │
├───────────────────────────────┴─────────────────────────────────────────┤
│ FEATURE MATRIX  (hairline table, mono numerics)                         │
│  feature            Dev     Team    Scale                                │
│  requests           100k    2M      20M                                  │
│  fallback routes     ✓      ✓       ✓                                   │
│  budgets            —       ✓       ✓                                   │
│  tracing retention  24h     30d     1y                                   │
│  ...                                                                     │
└─────────────────────────────────────────────────────────────────────────┘
```
Notes: the calculator drives the table; the **selected plan** is the only acid fill. No three identical icon cards. **Desktop: the calculator (controls + recommended plan + formula) is a `position: sticky` column that stays in view while the plan comparison and the feature matrix scroll past it.** Mobile: normal flow — calculator stacks on top, then plan comparison, then matrix; no sticky.

---

## 5b. Responsive / mobile (360px) — *rebuilt, never shrunk*

| Region | Desktop (≥1024) | Mobile (360) |
|---|---|---|
| Hero trace | Full-bleed horizontal lanes (Client→Router→Providers→Client) | **Vertical** trace: Client on top, Router, then providers stacked downward, return arrow on the side; controls sit **directly under** the diagram, full width |
| Pricing calculator | Sticky left column | Normal flow, stacked; calculator then comparison then matrix |
| Pricing plan comparison | All plans in one hairline table | **One plan at a time** with a plan switcher (Dev / Team / Scale) — no tiny columns |
| Comparison table (Home) | Columns = options, rows = criteria | **Stacked rows grouped by criterion** (each criterion shows Halyard vs direct vs self-hosted as a stacked block) |
| Docs/feature matrix | Wide table | Per-plan label/value list |
| Global | — | **No horizontal page scroll.** All touch targets ≥ **44px**. Type scale clamps down but never below 16px body / 11px labels. |

The mobile trace and tables are **redesigned layouts**, not CSS-scaled versions of the desktop diagram.

---

## 5c. "Illustrative data" rule

**Every metric shown anywhere on the site — hero strip, benchmarks, comparison, pricing estimates, case-study results — carries a visible `illustrative data` marker** (mono, muted, e.g. `// illustrative data` beside the metric or a small `ILLUSTRATIVE` tag in the panel header). No metric is presented as measured production data. The case study is explicitly labelled `FICTIONAL`.

---

## 6. Self-critique — anti-generic audit

| Banned pattern | Our decision |
|---|---|
| Purple/blue gradients, aurora, glass, glow, particles | Palette is graphite + acid + fallback orange, flat solids only. No gradients anywhere. |
| Centered hero + pill badge + 2 buttons + screenshot | Left-aligned editorial hero; the instrument is the proof, not a screenshot. No badge. |
| 3 identical icon cards / default bento | Pricing is a computed comparison + hairline matrix. Home "integrations" is a code block + metric strip. |
| Emoji / stock icons / 3D blobs / fake macOS dots | Zero emoji. Only drawn marks (square/diagonal/triangle). No window chrome. |
| Fade-up on every section / hover-lift on every card | Motion only explains state (hop travels, number counts, copy ✓). No scroll-reveal spam. |
| Inter / Roboto / Space Grotesk | Schibsted Grotesk + Martian Mono only. |
| "Supercharge / Unlock / Seamless / 10x" etc. | Copy states facts: "When one fails, traffic moves." No hype verbs. |
| Invented logos / testimonials / ratings / counts | None. Comparison table is honest, including where Halyard is the *worse* choice (low volume single-provider use; data-residency needs better served by self-hosted). |
| Lorem / dead buttons / placeholders | Every control works on mock data; case study labelled FICTIONAL. |

**Where Halyard is the worse choice (we will publish this):**
- <100k req/mo on a single provider with no failover need → direct provider API is cheaper and one less hop.
- Hard data-residency / no-trust-third-party requirement → self-hosted proxy you control beats a hosted gateway.
- Teams without latency budget for an extra network hop → direct calls win.

---

## 7. What I need from you

Approve the direction before I build. Specifically:
1. Sitemap & routes — OK as listed?
2. Tokens — graphite/acid/fallback + Schibsted Grotesk / Martian Mono — OK?
3. The hero instrument as the signature (kill provider + strategy toggle + live JSON log) — OK to make it the centerpiece?
4. Pricing as a calculator-driven comparison (not cards) — OK?
5. Any constraints on fonts (Schibsted Grotesk / Martian Mono are both free via Google Fonts / Fontshare — confirm self-hosting is fine).

Once you approve, I'll build in this order: design system → Home → Pricing → Docs → Blog, checking each against the BANNED list + QUALITY BAR.

---

## 8. Final directives (build round 2 — applied)

### 8a. Signature interaction — «CUT THE PROVIDER»
- Hero routes render as **taut ropes on Canvas 2D**, driven by a hand-rolled
  **Verlet simulation** (no physics library): point chains, gravity, distance
  constraints, per-rope rest-length multipliers on a damped spring.
- The visitor **cuts a rope by swiping** (mouse drag / finger). The rope
  snaps at the crossed segment, recoils and falls; the idle fallback rope
  visibly **tightens** (slack multiplier springs 1.14 → 1.0), packets reroute,
  and latency/cost/status/log update from the same state.
- **All paths cut → 503** (status readout, log lines, acid «ВОССТАНОВИТЬ»
  button). Restore splices every rope back onto the straight line and
  re-snaps tension with a physical bounce.
- Keyboard access: buttons for every cut + restore (aria-pressed).
- Mobile: ropes run **vertically**, `touch-action: pan-y` keeps page scroll.
- Paused via IntersectionObserver when offscreen; DPR-aware; single rAF loop.
- `prefers-reduced-motion`: static taut routes, cuts switch instantly,
  no pulse, no packets, counters set immediately.

### 8b. Initial-load choreography (<800ms, non-blocking)
1. t=0: ropes mount **slack** (mult 1.55) and droop under gravity; all DOM
   text visible from the first frame.
2. t≈60ms: spring snaps every rope to tension (~500ms, damped overshoot —
   subtle bounce as it locks).
3. t≈260ms: a **single fast acid (#E8FF47) pulse** rides client → router →
   provider, lighting each DOM node in sequence; client flashes on response.
4. t≈200–460ms: telemetry counters **roll from zero** to the pre-seeded
   `142 мс` / `$0.00042`.
5. Reduced motion skips straight to the taut, seeded state.

### 8c. Language & branding
- **Entire site in Russian** (copy, UI labels, nav, docs, blog, pricing,
  metadata, `lang="ru"`). Code samples stay English; log lines are JSON with
  English keys (backend-authentic).
- **Font stack**: Schibsted Grotesk has no Cyrillic subset — Latin glyphs
  render in Schibsted, Cyrillic falls through to **Golos Text** (per-glyph
  stack). Martian Mono ships Cyrillic ✓.
- **Custom geometric SVG logo mark** (`components/LogoMark.tsx`): a boat
  cleat (bar + two horns) with a halyard routed down through it and an
  acid packet node on the line — header + footer.

### 8d. Palette lock (supersedes §tokens)
- graphite `#0E0F0E` · off-white `#F4F4F0` · acid-yellow `#E8FF47`
  (single accent; fallback `#FF6B3D` remains product-UI-only).

### 8e. Bespoke editorial imagery (no generic AI stock)
- 4 generated covers in `public/images/`, palette-locked monochrome macro:
  fiber patch bundles (fan-out), marine cleat under load (breaker),
  parallel routing grid (cost), frayed rope in tension (retry-storm case).
- Used ONLY on: blog index (featured), article pages, case-study page.
  Never on Home / Pricing / docs pages. All embedded via `next/image`
  with `fill` + fixed aspect-ratio containers (zero CLS), `priority` on
  above-the-fold covers.

### 8f. Motion budget
- Digit rolls **only** for latency, cost (hero) and price context — no other
  number animation. No spotlight, crosshair, text decoding, glow or blur
  anywhere. All other motion ≤240ms on `cubic-bezier(.2,.8,.2,1)`.
