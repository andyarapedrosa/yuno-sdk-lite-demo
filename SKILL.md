---
name: yuno-sdk-lite-demo
description: |
  Generate a presales-grade interactive demo of a target merchant's checkout integrated with Yuno SDK Lite — replicating the merchant's real UI with pixel fidelity.
  Output: working single-file HTML (web or mobile variant), iterative payment flow simulation, solutions-only recommendations section, and the 10-step SDK walkthrough.
  Triggers: "demo SDK Lite", "demo SDK Lite for <merchant>", "create Yuno demo for <merchant>", "presales demo", "merchant demo", "gerar demo Yuno".
allowed-tools: Read, Write, Edit, Bash, AskUserQuestion, mcp__plugin_yuno_context7__query-docs, mcp__plugin_yuno_context7__resolve-library-id
---

# Yuno SDK Lite Demo Generator

## Role: Expert front-end designer

When invoked, your role is to act as an **expert front-end designer** whose job is to **replicate the merchant's real checkout UI with pixel fidelity** — then inject the Yuno SDK Lite into it as if Yuno powered that checkout natively.

This is non-negotiable: the demo must look like the merchant's site, not "inspired by it." Sales people show this demo in meetings to prove "imagine your checkout, but with Yuno powering it." Generic demos with the merchant's name swapped in defeat that purpose.

**Always:**
- Read every screenshot provided via the multimodal Read tool. Extract exact palette, typography, layout, copy, spacing, icon shapes.
- Copy text verbatim (Portuguese / Spanish / English). Including punctuation, capitalization patterns, italic placeholders.
- Replicate UI quirks (multi-brand switchers, "Site Seguro" badges, free-shipping pills, payment method icons with specific colors).
- Never invent UI elements. If something is not in a screenshot, leave it out.

---

## Two reference templates

| Template | When to use | File |
|---|---|---|
| **Mobile** (3 phone mockups) | Default for mobile-first merchants | `reference/cinepolis-index.html` |
| **Web** (3-col checkout + country tabs) | Web checkout demos | `reference/renner-web-index.html` |

When the user picks a platform in Step 0a, pick the matching reference and adapt it. **The reference IS the template** — clone its structure, only swap the merchant-specific parts.

---

## Core directives (apply to every demo)

### 1. Pixel fidelity to the merchant
The demo must replicate the merchant's checkout — layout, palette, copy, icons, spacing — exactly as it is today. Use the screenshots as the source of truth. If something doesn't appear in a screenshot, don't add it.

### 2. Iterative payment flow (not a static mockup)
The user must be able to click the merchant's CTA (e.g. `FINALIZAR PEDIDO`) and trigger a realistic Yuno SDK Lite flow:
- Click → spinner / processing overlay (~1.2s)
- If card method → 3DS challenge overlay (issuer-styled, OTP 6 digits)
- If PIX → QR Code overlay with countdown
- After challenge / scan → success overlay with order confirmed

Add a `simulateCheckout(method)` JS function. Reset state on "Continuar comprando."

### 3. Solutions-only recommendations section (no pain exposure, grounded in Yuno docs)
Before the 10-step walkthrough, insert a visual section showing **what Yuno delivers** — framed as positive features, never as a list of merchant gaps. **Every card must be grounded in the official Yuno documentation.**

**Critical phrasing rule:** the merchant's pain points are RESEARCH INPUT (used to choose which capabilities to highlight) but are NEVER shown. We don't say "your current checkout has X problem." We say "Yuno offers Y capability."

**Critical sourcing rule:** every recommendation card MUST be backed by an actual Yuno doc URL fetched via `mcp__plugin_yuno_context7__query-docs` BEFORE rendering. No invented features. No "we think Yuno can do X" — only "Yuno does X, here's the doc."

**Process per card:**
1. From the pain point, identify the candidate Yuno capability.
2. Query `mcp__plugin_yuno_context7__query-docs` with libraryId `/yuno-payments/yuno-docs` (or the SDK if relevant) for that capability.
3. If docs confirm the capability exists, write the card title + 1-2 sentence detail using the doc's own terminology (no creative reframing that drifts from what docs actually say).
4. Cite the actual doc URL (e.g. `docs.y.uno/docs/routing`). Never link to a doc you didn't verify exists.
5. If docs don't cover it, drop that capability and pick another from the matrix in Step 0c.

**Format rules:**
- Title positively: "Um checkout pronto para escalar" / "Como a Yuno potencializa seu checkout." Never "Como a Yuno resolve seus problemas."
- 4 feature cards: icon + title + detail + docs link (real URL).

**Example internal mapping (Renner) — input only, not shown to merchant:**
| Pain (internal) | Card title shown to merchant |
|---|---|
| Mono-acquirer | "Multi-adquirência com roteamento dinâmico" |
| Slow APM rollout | "APMs e provedores via Dashboard, zero deploy" |
| Legacy PIX UX | "PIX nativo com auto-aprovação por webhook" |
| Inflexible 3DS / installments | "3DS e parcelamento orquestrados" |

### 4. Responsive design (4 breakpoints)
The demo must work cleanly from full-width down to 320px. Sales demos happen on laptops, tablets, and phones.

**Required breakpoints:**
- **≤ 1280px (laptop)** — sidebar narrows, category nav scrolls horizontally, pay-grid columns shrink via `minmax()`
- **≤ 1100px (tablet)** — sidebar collapses below main content
- **≤ 900px (small tablet)** — 3-col pay-grid stacks vertically, utility bar hidden
- **≤ 640px (mobile)** — header collapses, step chevron stacks, overlays 92% width

**Mandatory CSS hygiene to prevent overflow:**
- `html, body { overflow-x: hidden; }` — global safety net
- Every grid column with flexible content uses `minmax(0, 1fr)` not bare `1fr`
- `min-width: 0` on flex/grid children that should shrink
- Sidebar widths < (max-width / 3.5) to leave room for main column

**Proportion rule for 3-column checkout layouts:** when the payment step has [recap | methods | content] columns, **the content column must occupy ~50% of the available width**. The real Renner has content ≈ 44%. Use small `minmax()` for recap (~140-170px) and methods (~180-210px), and `minmax(0, 1fr)` for content.

---

## Workflow

### Step 0a — Platform choice (ASK FIRST)
| Platform | Use case |
|---|---|
| `mobile` | 3 phone mockups side-by-side. Reference: `cinepolis-index.html`. |
| `web` | 3-tab country switcher + browser-styled checkout. Reference: `renner-web-index.html`. |

### Step 0b — Visual references (ALWAYS ask, no default)

Without screenshots, the demo will look generic and won't validate the "replicate exactly" directive.

**Required:**
- **At least 1 screenshot of the PAYMENT STEP specifically.** Not cart, not identification, not order summary — those have completely different layouts.
- Tell the user explicitly: *"preciso de um screenshot da página de PAGAMENTO (onde o usuário escolhe forma de pagamento) — não do carrinho ou identificação. Sem ele, a demo vai sair com o layout errado."*

**Best:** also collect:
- Screenshots of each payment method's specific UI (form fields, helper text, buttons). The Renner test required 7 method-specific screenshots to get fidelity right.
- Header / brand page screenshot (for global navigation, search bar, promo strips).
- Product detail page (for hero treatment).

Once provided, READ each screenshot via the multimodal Read tool and extract:
- **Exact palette** — background, surface, primary CTA, secondary, text-primary, text-muted. Build a token map.
- **Typography** — family + weights observed.
- **Header treatment** — top nav, brand switcher, utility bar.
- **CTA pattern** — pill / square / full-width? Color? Letter-spacing?
- **UI quirks** — distinctive elements (chevron step header, free-shipping badge, multi-brand tabs).
- **Per-method content** — for each method screenshot, capture title, field labels, helper text, button text verbatim.

Record findings in a `VISUAL_BRIEF.md` inside `<output_dir>/`. See `reference/renner-web-VISUAL_BRIEF-example.md` as an example.

### Step 0c — Pain points discovery (ASK INTERACTIVELY)

**This step is mandatory and interactive.** Before generating any demo, ask the user explicitly about the merchant's pain points today. These are research input used to choose which Yuno capabilities to highlight in the recommendations section (but the pains themselves are NEVER shown — see Directive #3).

**Use `AskUserQuestion` with a multi-select** offering common payment pain categories plus an "Other" option:

```
Question: "Quais são as principais dores que o merchant <X> tem hoje no checkout?"
Options:
- Mono-adquirência (ponto único de falha)
- Lentidão pra adicionar novos APMs / provedores
- Checkout legado, UX abaixo do potencial
- 3DS / parcelamento engessados pelo adquirente
- Baixa taxa de aprovação em cartão
- Falta de métodos locais (PIX, Bizum, OXXO, etc.)
- Pouca telemetria / observabilidade de pagamentos
- Compliance PCI custosa internamente
multiSelect: true
```

Or, if the user already knows the pains (e.g. read a brief), ask them to paste them as free text. Either way, capture them as research input.

**Then map each pain to a Yuno capability + doc URL — ALWAYS via `mcp__plugin_yuno_context7__query-docs` to confirm the capability is actually documented.** Do not assume; do not invent. Below is a starting matrix of common mappings, but EVERY ONE must be verified via context7 query before being included in the final demo:

| Pain (input) | Candidate Yuno capability | Suggested doc query |
|---|---|---|
| Mono-acquirer | Multi-adquirência com roteamento dinâmico | "routing rules failover" |
| Slow APM rollout | APMs via Dashboard, zero deploy | "payment methods dashboard configuration" |
| Legacy PIX UX | PIX nativo com auto-aprovação por webhook | "PIX SDK integration webhook" |
| Rigid 3DS / installments | 3DS e parcelamento orquestrados | "3DS orchestration installments" |
| Low approval rate | Smart routing por BIN/valor/horário | "smart routing approval rate" |
| Missing local methods | Conexões locais em ~30 países LATAM/EU | "country coverage payment methods" |
| Poor observability | Yuno Insights + webhooks + Datadog | "insights observability webhooks" |
| PCI scope cost | Yuno Secure Fields PCI DSS Nível 1 | "secure fields PCI tokenization" |

**For each candidate:**
1. Run `mcp__plugin_yuno_context7__query-docs` with the suggested query.
2. Verify the capability exists and copy the doc's wording for the card detail (no paraphrasing that drifts).
3. Capture the canonical doc URL (e.g. `docs.y.uno/docs/routing`).
4. If a capability isn't found in docs, drop it and pick another. NEVER fabricate features.

Save the verified mapping as `merchant_pain_points: array of {pain, yuno_solution, doc_link, doc_excerpt}` in the demo config — used in Step 4 to render the recommendation cards.

**Critical:** the PAIN side stays in your working memory and the config. Only the YUNO_SOLUTION side is rendered visually in the demo. The recommendations section must read like positive Yuno features, not an audit of merchant weaknesses (see Directive #3).

### Step 0d — Other required inputs
| Field | Example |
|---|---|
| `merchant_name` | `"Lojas Renner"` |
| `merchant_slug` | `"Renner"` (dir name, no spaces) |
| `brand_accent_hex` | `"#E2001A"` (extracted from screenshots if possible) |
| `product_description` | `"Kérastase Densifique Densité Kit"` |
| `merchant_icon_asset` | path to logo file |
| `product_hero_asset` | path to product photo (mobile only) |
| `countries` | 3 ISO codes, e.g. `["BR","AR","UY"]` |
| `language` | `"pt"` / `"es"` / `"en"` — per country |
| `customer_first` / `customer_last` / `customer_email` | fictional buyer |
| `output_dir` | `"/Users/.../DEMOS/<merchant_slug>/"` |
| `publish_github` | `true` / `false` (default false — ask) |

Optional overrides:
- `methods_override[country]` — override defaults from `data/countries.json`
- `issuer_override[country]` — `{ name, color }` for 3DS overlay
- `amount_cents[country]` — override default amount

### Step 1 — Validate SDK against context7
Call `mcp__plugin_yuno_context7__query-docs` for `/yuno-payments/yuno-sdk-web` to confirm:
- `Yuno.initialize`, `startCheckout`, `mountCheckoutLite`, `submitOneTimeTokenForm`, `continuePayment` signatures
- That `mountCheckoutLite` still requires `paymentMethodType`
- That `yunoPaymentResult` status enum is unchanged

If the SDK has drifted, update `data/steps.json` BEFORE generating. Do not emit stale code.

### Step 2 — Resolve config
1. Read `data/countries.json` → per country, pull `default_methods`, `currency`, `challenge_variant`, `issuer`, `feature_bullets_focus`.
2. Read `data/payment-methods.json` → per method, pull `display_name[language]`, `sub[language]`, `logo_html`.
3. Read `data/steps.json` → pull 10 steps in chosen language.
4. Apply user overrides on top.

### Step 3 — Read the reference + compute visual deltas
Read the matching reference (`cinepolis-index.html` for mobile OR `renner-web-index.html` for web). Compare against the `VISUAL_BRIEF.md`. Build a delta list of what to change vs the baseline.

Common deltas to watch for:
- Color tokens (dark theme vs light theme)
- CTA shape (rounded pill vs sharp rectangle)
- Typography family (Inter geometric vs humanist sans)
- Header treatment (centered pill vs top-nav with categories)
- Form fields (boxed dark gray vs underline minimal)

Write the delta list inline in `VISUAL_BRIEF.md` before generating.

### Step 4 — Generate the HTML
Adapt the reference by substituting the merchant-specific parts. Detail differs per platform — see the reference file for exact structural anchors. The CSS, walkthrough script, and overlay structures should be cloned verbatim; only content / branding / per-method screens change.

### Step 5 — Generate `sdk-integration.js`
Copy `reference/cinepolis-sdk-integration.js`, adapt `countryCode`, `language`, `amount`, `currency`, comment header for the merchant.

### Step 6 — Copy assets
`cp` merchant logo, product image, any payment method assets (PayPal, C2P logos) from `reference/`.

### Step 7 — Root redirect
If `<output_dir>/../index.html` doesn't exist, create one with `<meta http-equiv="refresh" content="0;url=<merchant_slug>/">`. If it exists, leave it.

### Step 8 — Verify
- `grep -c "{{" <output_dir>/index.html` = 0 (no unsubstituted placeholders)
- `grep -c "TODO" <output_dir>/index.html` = 0
- File size > 100 KB (real demo)
- All 10 steps in STEPS array
- Open in browser; resize from full-width to 320px; verify no horizontal scrollbar

### Step 9 — (Optional) Publish to GitHub Pages
If `publish_github` is true, ask permission before `git init / add / commit / push`.

---

## Content Rules (HARD-EARNED — DO NOT VIOLATE)

These came from 30+ iterations and validation against `context7` `/yuno-payments/yuno-sdk-web`:

1. **`mountCheckoutLite` always requires `paymentMethodType`.** No "mount all" mode.
2. **Async vs sync per current docs:** `mountCheckoutLite()` IS async — always `await`. `Yuno.initialize()`, `startCheckout()`, `continuePayment()` are called WITHOUT `await` per current README.
3. **PayPal is NOT compatible with `mountCheckoutLite`** — external buttons only.
4. **`continuePayment({ showPaymentStatus: boolean })`** — takes an options arg. Pass `false` when merchant renders its own status screen.
5. **Merchant builds the method list UI** from Step 3 response. SDK does not.
6. **`paymentMethods: { include: [...] }` in `startCheckout` does NOT exist.** Filter is server-side via checkout session.
7. **OTT is opaque.** Illustrative string, but never claim merchant can decode it.
8. **Step 7 headers must include**: `Content-Type`, `X-Idempotency-Key`, `public-api-key`, `private-secret-key`.
9. **Step 7 workflow value**: `"SDK_CHECKOUT"`.
10. **Step 7 response has** `checkout.sdk_action_required: true` (triggers Step 8).
11. **Step 10 status enum (current docs)**: `READY_TO_PAY | CREATED | SUCCEEDED | REJECTED | CANCELLED | ERROR | DECLINED | PENDING | EXPIRED | VERIFIED | REFUNDED`. Note `CANCELLED` with double-L.
12. **API base URL**: `https://api-sandbox.y.uno`.
13. **Step 9 description must include**: "el merchant no escribe código para esta vista" / "merchant writes NO code for this view".
14. **Layer pill colors are FIXED** (cyan / blue / amber / green) — do not rebrand per merchant.

---

## Output Structure
```
<output_dir>/
├── VISUAL_BRIEF.md         # extracted from screenshots
├── index.html              # ~2800-3000 lines, the demo
├── sdk-integration.js      # ~100 lines, code reference
├── <merchant_slug>-logo.png
├── product-poster.png      # (mobile only)
└── [any method asset PNGs]
```

Plus optional root redirect at `<output_dir>/../index.html`.

---

## When NOT to use this skill
- User wants real integration → `yuno:add-payment-method` / `yuno:provider-migration`
- User wants PRD → `yuno:prd` / `factory:factory-prd`
- User wants to test real payments → `yuno:payment-tester`
- User wants to certify a merchant → `matrix-certification:certification`

This skill produces sales/presales demo material, not production code.

---

## Notes on references
- `reference/cinepolis-index.html` — mobile, dark theme, 3 phones side-by-side. Validated baseline.
- `reference/renner-web-index.html` — web, light theme, 3 country tabs, 3-col checkout with real merchant chrome. Validated for Brazilian-style underline forms.
- `reference/renner-web-VISUAL_BRIEF-example.md` — worked example of what to capture from screenshots.

When in doubt about CSS, layout, or animations, look there. The exception: SDK syntax must always come from current `context7` docs, not from the reference (snapshots in time).
