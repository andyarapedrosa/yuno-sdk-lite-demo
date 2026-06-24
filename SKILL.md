---
name: yuno-sdk-lite-demo
description: |
  Generate a presales-grade interactive demo of a target merchant's checkout integrated with Yuno SDK Lite — replicating the merchant's real UI with pixel fidelity.
  Output: a LIVE merchant-skinned demo (Node backend + frontend) that runs the real Yuno SDK Lite flow against the sandbox, plus a solutions-only recommendations section and the 8-step SDK walkthrough. Collects + validates Dashboard credentials up front.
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

### 2. LIVE payment flow (real API calls, not a simulation)
**This skill produces a LIVE demo.** Clicking the merchant CTA runs the real Yuno SDK Lite flow end-to-end against the sandbox (or staging) API — it does **not** fake it. Real credentials are required up front (see **Step 0**), and because the **private key must stay server-side**, every demo ships with a small backend (`server.js`) plus the frontend in `public/`.

Real flow wired in the frontend (mirrors `reference/server.example.js` + the validated Invisalign `public/index.html`):
- Page calls `POST /api/session` → backend creates customer + checkout session → returns `publicApiKey` + `checkoutSession` (never the secret key).
- `await Yuno.initialize(publicApiKey)` → `await yuno.startCheckout({...})` → `await yuno.mountCheckoutLite({ paymentMethodType })` (wallets via `mountExternalButtons`).
- CTA → `yuno.submitOneTimeTokenForm()` → `yunoCreatePayment(oneTimeToken, tokenWithInformation)` → `POST /api/pay` → **always** `yuno.continuePayment({ showPaymentStatus:false })`; the SDK renders any 3DS/OTP/redirect in `#yuno-action-form`.
- Final state comes from `yunoPaymentResult(status)` (status is a STRING) — render the merchant's own success/confirmation screen.

Keep the merchant's visual chrome from the reference template + screenshots, but **replace the template's `simulateCheckout()` with the real wiring above**. Reset on "continue shopping" with `unmountAllExternalButtons()`.

### 3. Solutions-only recommendations section (no pain exposure, grounded in Yuno docs)
Before the 8-step walkthrough, insert a visual section showing **what Yuno delivers** — framed as positive features, never as a list of merchant gaps. **Every card must be grounded in the official Yuno documentation.**

**Critical phrasing rule:** the merchant's pain points are RESEARCH INPUT (used to choose which capabilities to highlight) but are NEVER shown. We don't say "your current checkout has X problem." We say "Yuno offers Y capability."

**Critical sourcing rule:** every recommendation card MUST be backed by an actual Yuno doc URL fetched via `mcp__plugin_yuno_context7__query-docs` BEFORE rendering. No invented features. No "we think Yuno can do X" — only "Yuno does X, here's the doc."

**Process per card:**
1. From the pain point, identify the candidate Yuno capability.
2. Query `mcp__plugin_yuno_context7__query-docs` with libraryId `/yuno-payments/yuno-docs` (or the SDK if relevant) for that capability.
3. If docs confirm the capability exists, write the card title + 1-2 sentence detail using the doc's own terminology (no creative reframing that drifts from what docs actually say).
4. Cite the actual doc URL (e.g. `docs.y.uno/docs/routing`). Never link to a doc you didn't verify exists.
5. If docs don't cover it, drop that capability and pick another from the matrix in Step 0c.

**Format rules:**
- Title positively: "A checkout ready to scale" / "How Yuno powers up your checkout." Never "How Yuno fixes your problems."
- **Render every card title and detail in the demo's language** (`pt` / `es` / `en` — see Directive #6). The titles below are English specimens; translate them to the country's language when generating.
- 4 feature cards: icon + title + detail + docs link (real URL).

**Example internal mapping — input only, not shown to merchant (titles are English specimens; render in the demo's language):**
| Pain (internal) | Card title shown to merchant |
|---|---|
| Mono-acquirer | "Multi-acquirer with dynamic routing" |
| Slow APM rollout | "APMs and providers via Dashboard, zero deploy" |
| Legacy PIX UX | "Native PIX with webhook auto-approval" |
| Inflexible 3DS / installments | "Orchestrated 3DS and installments" |

### 4. Design token system (mandatory)

Every demo uses a **single `:root` block** as the only source of merchant-specific design values. The rest of the CSS is standardized and uses `var(--token)` throughout.

**The canonical `:root` block** (copy verbatim, populate from screenshots via `data/design-tokens.json`):

```css
/* ═══════════════════════════════════════════════════════
   MERCHANT DESIGN TOKENS — only this block changes per merchant
   Structure (HTML, JS, walkthrough, overlays) is standardized
   ═══════════════════════════════════════════════════════ */
:root {
  /* Brand */
  --brand:        #009ADB;       /* primary CTA, active states, links */
  --brand-dark:   #0079AF;       /* button hover */
  --brand-light:  #F0F9FF;       /* selected row bg, info box bg */
  --brand-border: #BAE6FD;       /* info box border */

  /* Theme */
  --bg:        #ffffff;          /* page background */
  --surface:   #ffffff;          /* form/card surface */
  --surface-2: #F8FAFC;          /* sidebar, field bg, secondary panels */
  --border:    #E2E8F0;          /* dividers, card/input borders */
  --text:      #1A1A2E;          /* primary text */
  --muted:     #6B7280;          /* secondary text, labels */

  /* Shape */
  --radius-btn:   8px;           /* 0=square, 6-8px=rounded, 24px=pill */
  --radius-card:  12px;          /* card/panel rounding */
  --radius-input: 6px;           /* input rounding (inputs-boxed mode) */

  /* Typography */
  --font: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;

  /* Semantic (rarely change) */
  --success: #16A34A;
  --error:   #DC2626;
  --pix:     #32BCAD;            /* PIX brand teal */

  /* 3DS Issuer (set from data/countries.json per country) */
  --issuer: #EC7000;             /* per-country issuer color — from data/countries.json */
}
```

**Input style** is set via a class on `<body>`:
- `class="inputs-boxed"` — tinted background + border-radius (default, most merchants)
- `class="inputs-line"` — bottom border only, no background (fashion/retail: Renner, Zara)

The CSS must include both variants:
```css
/* inputs-boxed (default) */
.inputs-boxed .form-group input,
.inputs-boxed .form-group select {
  background: var(--surface-2);
  border: none;
  border-radius: var(--radius-input);
}
.inputs-boxed .form-group input:focus { box-shadow: 0 0 0 2px var(--brand); }

/* inputs-line (underline style) */
.inputs-line .form-group input,
.inputs-line .form-group select {
  background: transparent;
  border: none;
  border-bottom: 1.5px solid var(--border);
  border-radius: 0;
  padding: 0 2px;
}
.inputs-line .form-group input:focus { box-shadow: none; border-bottom-color: var(--brand); }
```

**Rule:** zero hardcoded hex/font/radius values anywhere in the CSS except inside the `:root` block. If a new design value is needed, add a new token — don't hardcode.

### 5. Responsive design (4 breakpoints)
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

### 6. Language & locale agnostic (every visible string follows the country)
The skill is **not** tied to any single language or country. Nothing merchant-, country-, or language-specific is hardcoded in the templates — it is all resolved from `data/*.json` + screenshots.

- **Language** comes from `language_default` of each chosen country in `data/countries.json` (override per demo via `language`). Every **demo-facing** string — method names/subtitles (`display_name[lang]` / `sub[lang]`), walkthrough step titles/descriptions (`title_*` / `desc_*` in `data/steps.json`), recommendation cards, CTA/overlay copy, the walkthrough Next/Prev labels — must render in that language. These skill instructions stay in English; only what the merchant sees is localized.
- **Currency / amount** come from each country's `currency` + `amount_example_cents` (override via `amount_cents[country]`).
- **Customer document** comes from the country's `default_document_type` (`CPF` BR, `DNI` AR/PE, `CC` CO, `CI` UY, `NIF` ES, `CURP` MX, `PAN` IN; `null` = market needs no document → omit the `document` field). Phone uses the country's `phone_country_code`.
- **3DS issuer** (name + `--issuer` color) and **challenge variant** come from the country's `issuer` + `challenge_variant`.
- **To support a country/method not yet preset**, add an entry to `data/countries.json` / `data/payment-methods.json` following the existing shape — never inline country-specific values into the HTML/JS.

---

## Workflow

### Step 0 — Credentials (FIRST — blocking, before any design work)

A live demo cannot be built without valid credentials, so collect them before anything else. Ask the user for the country first (so the check body is valid), then run the collection script — it prompts (masked), validates against the real API, and writes `.env`:

```bash
bash scripts/setup-credentials.sh <output_dir> <COUNTRY> <environment>
# e.g. bash scripts/setup-credentials.sh /Users/.../DEMOS/Acme MX sandbox
```

Tell the user where to get the three values: **Yuno Dashboard → Developers → API keys** (public API key + private secret key) and the **account code** for that country/environment.

- **Always collect all three fresh** (`public-api-key`, `private-secret-key`, `account_code`) — do not read them from `~/.zshenv` or reuse the `yuno:login` env vars. (Same Dashboard values the `yuno:login` plugin uses, but this skill keeps them per-demo in `.env`.)
- The script masks the secret key, runs `scripts/validate-credentials.mjs` (real `POST /v1/customers` to check the keys + `POST /v1/checkout/sessions` to check the account code), and only writes `.env` + `.gitignore` on success. **If validation fails, stop and re-collect — never proceed with bad credentials.**
- Default environment `sandbox`. Never print or echo the secret key; never commit `.env`.
- If the user cannot supply an account code for the country (per `DEMOS/CREDENTIALS.md`, several are pending from Sales Engineering), say so and stop — there is no live demo without it.

### Step 0a — Platform & market scope (ASK FIRST)
| Platform | Use case |
|---|---|
| `mobile` | 3 phone mockups side-by-side. Reference: `cinepolis-index.html`. |
| `web` | country-tab switcher + browser-styled checkout. Reference: `renner-web-index.html`. |

Also confirm **how many countries** the demo covers — this drives the layout:
- **Single country** (1 context) — simplest; no country tabs. The web reference renders one checkout; the mobile reference can show one country across its 3 phones.
- **Multi-country** (2–3+ tabs) — each tab is an independent context: its own `currency`, `default_methods`, `issuer`, `challenge_variant`, `language`, and amount. The web reference (`renner-web-index.html`) already implements per-country tabs wired to `COUNTRY_OVERLAY_CFG` (processing / 3DS / success copy per country) — clone that pattern, do not collapse it to a single country.

### Step 0b — Visual references (ALWAYS ask, no default)

Without screenshots, the demo will look generic and won't validate the "replicate exactly" directive.

**Required:**
- **At least 1 screenshot of the PAYMENT STEP specifically.** Not cart, not identification, not order summary — those have completely different layouts.
- Tell the user explicitly: *"I need a screenshot of the PAYMENT page (where the user chooses the payment method) — not the cart or identification step. Without it, the demo will come out with the wrong layout."*

**Best:** also collect:
- Screenshots of each payment method's specific UI (form fields, helper text, buttons). The Renner test required 7 method-specific screenshots to get fidelity right.
- Header / brand page screenshot (for global navigation, search bar, promo strips).
- Product detail page (for hero treatment).

Once provided, READ each screenshot via the multimodal Read tool and extract **two things in parallel**:

**A) Design token map** (fills the `:root` block — see `data/design-tokens.json` for full spec):
| Screenshot element | → Token |
|---|---|
| Primary CTA button background | → `--brand` |
| Button hover state (or darken ~15%) | → `--brand-dark` |
| Selected/active state tinted bg | → `--brand-light` |
| Page background | → `--bg` |
| Form/card surface | → `--surface` |
| Sidebar / secondary panel bg | → `--surface-2` |
| Input field background (boxed) | → `--surface-2` |
| Border / divider color | → `--border` |
| Primary text | → `--text` |
| Label / helper / muted text | → `--muted` |
| Button border-radius shape | → `--radius-btn` (0/6/8/24px) |
| Card/panel rounding | → `--radius-card` |
| Input rounding | → `--radius-input` |
| Font family | → `--font` |
| Input style | → body class: `inputs-boxed` or `inputs-line` |

**B) Content & layout brief** (fills the HTML structure — same as always):
- Typography weights observed
- Header treatment (top nav, brand switcher, utility bar)
- CTA pattern (pill / square / full-width, letter-spacing)
- UI quirks (chevron step header, free-shipping badge, multi-brand tabs)
- Per-method content: title, field labels, helper text, button text verbatim

Record BOTH in `VISUAL_BRIEF.md` inside `<output_dir>/`. See `reference/renner-web-VISUAL_BRIEF-example.md` as an example. The token map goes in a dedicated section at the top of the brief.

### Step 0c — Pain points discovery (ASK INTERACTIVELY)

**This step is mandatory and interactive.** Before generating any demo, ask the user explicitly about the merchant's pain points today. These are research input used to choose which Yuno capabilities to highlight in the recommendations section (but the pains themselves are NEVER shown — see Directive #3).

**Use `AskUserQuestion` with a multi-select** offering common payment pain categories plus an "Other" option:

```
Question: "What are the main pain points merchant <X> has in its checkout today?"
Options:
- Single acquirer (single point of failure)
- Slow to add new APMs / providers
- Legacy checkout, UX below its potential
- 3DS / installments locked down by the acquirer
- Low card approval rate
- Missing local payment methods (PIX, Bizum, OXXO, etc.)
- Limited telemetry / payment observability
- Costly in-house PCI compliance
multiSelect: true
```

Or, if the user already knows the pains (e.g. read a brief), ask them to paste them as free text. Either way, capture them as research input.

**Then map each pain to a Yuno capability + doc URL — ALWAYS via `mcp__plugin_yuno_context7__query-docs` to confirm the capability is actually documented.** Do not assume; do not invent. Below is a starting matrix of common mappings, but EVERY ONE must be verified via context7 query before being included in the final demo:

| Pain (input) | Candidate Yuno capability | Suggested doc query |
|---|---|---|
| Mono-acquirer | Multi-acquirer with dynamic routing | "routing rules failover" |
| Slow APM rollout | APMs via Dashboard, zero deploy | "payment methods dashboard configuration" |
| Legacy PIX UX | Native PIX with webhook auto-approval | "PIX SDK integration webhook" |
| Rigid 3DS / installments | Orchestrated 3DS and installments | "3DS orchestration installments" |
| Low approval rate | Smart routing by BIN/amount/time | "smart routing approval rate" |
| Missing local methods | Local connections across ~30 LATAM/EU countries | "country coverage payment methods" |
| Poor observability | Yuno Insights + webhooks + Datadog | "insights observability webhooks" |
| PCI scope cost | Yuno Secure Fields PCI DSS Level 1 | "secure fields PCI tokenization" |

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
| `design_tokens` | extracted in Step 0b — the full token map (see `data/design-tokens.json`) |
| `input_style` | `"inputs-boxed"` or `"inputs-line"` — extracted from screenshots |
| `product_description` | `"Kérastase Densifique Densité Kit"` |
| `merchant_icon_asset` | path to logo file |
| `product_hero_asset` | path to product photo (mobile only) |
| `countries` | 1–3 ISO codes, e.g. `["BR","AR","UY"]` or `["MX"]` |
| `language` | `"pt"` / `"es"` / `"en"` — defaults to each country's `language_default` in `data/countries.json`; only set to override |
| `customer_first` / `customer_last` / `customer_email` | Default: the country's `test_customer` in `data/countries.json` (realistic name + locally-formatted document + phone; BR uses the known sandbox customer). The **document type/number and phone country code adapt to the country** via `default_document_type` + `phone_country_code` — you don't hardcode them. Override the name only if the merchant requires a localized one. |
| `output_dir` | `"/Users/.../DEMOS/<merchant_slug>/"` |
| `environment` | `sandbox` (default) / `staging` / `production` — set in Step 0 |

**How inputs are provided:** the user states them in the prompt and the skill fills the gaps interactively (Step 0a–0d via `AskUserQuestion`). Screenshots come in via the multimodal Read tool.

**Credentials — collected and validated up front (Step 0).** A live demo needs three Dashboard values: **public API key**, **private secret key**, and **account code** (account_id). They are collected at the very start via `scripts/setup-credentials.sh` (masked input — the secret key is never echoed), validated against the real API by `scripts/validate-credentials.mjs`, and written to the demo's `.env` (gitignored, `chmod 600`). The **private key stays in `.env` / the backend and never reaches the browser** — the frontend only ever receives the public key via `/api/session`. Never print or commit the secret key. In the walkthrough panel (the educational request/response view) keep keys **masked** (`pk_sandbox_...`).

Optional overrides:
- `methods_override[country]` — override `default_methods` from `data/countries.json`
- `issuer_override[country]` — `{ name, color }` for the 3DS overlay (also sets `--issuer`); otherwise auto-filled from the country's `issuer`
- `document_type_override[country]` — override the country's `default_document_type`
- `language_override[country]` — override the country's `language_default`
- `amount_cents[country]` — override the default amount

### Step 1 — Validate SDK against context7
Call `mcp__plugin_yuno_context7__query-docs` for `/yuno-payments/yuno-sdk-web` to confirm:
- `Yuno.initialize`, `startCheckout`, `mountCheckoutLite`, `submitOneTimeTokenForm`, `continuePayment` signatures
- That `mountCheckoutLite` still requires `paymentMethodType`
- That `yunoPaymentResult` status enum is unchanged

If the SDK has drifted, update `data/steps.json` BEFORE generating. Do not emit stale code.

### Step 2 — Resolve config
1. Read `data/countries.json` → per country, pull `default_methods`, `currency`, `amount_example_cents`, `language_default`, `default_document_type`, `phone_country_code`, `test_customer`, `challenge_variant`, `issuer` (name + color → `--issuer`), `feature_bullets_focus`. The `test_customer` supplies the name/document/phone for the walkthrough request bodies (see `reference/request-bodies-by-country.md` for the fully-resolved bodies per country).
2. Read `data/payment-methods.json` → per method in `default_methods`, pull `display_name[language]`, `sub[language]`, `logo_html`.
3. Read `data/steps.json` → pull all 8 steps in the resolved language (`title_<lang>` / `desc_<lang>`).
4. Apply user overrides on top (`methods_override`, `issuer_override`, `document_type_override`, `language_override`, `amount_cents`).

The resolved per-country config is what feeds the placeholders in `data/steps.json` and the per-country tab/overlay in the HTML — so `{{DOCUMENT_TYPE}}`, `{{PHONE_COUNTRY_CODE}}`, `{{CURRENCY}}`, `{{AMOUNT_CENTS}}`, `--issuer`, and the 3DS overlay all follow the country with zero hardcoding.

### Step 3 — Read the reference + populate design tokens

Read the matching reference (`cinepolis-index.html` for mobile OR `renner-web-index.html` for web).

The reference has a `/* MERCHANT DESIGN TOKENS */` `:root` block at the top — **this is the only CSS block that changes per merchant.** Everything below it (layout, component styles, walkthrough, overlays) uses `var(--token)` and is standardized.

**Process:**
1. Take the token map from Step 0b.
2. Map each extracted value to its token variable.
3. Write the populated `:root` block into `VISUAL_BRIEF.md` under `## Design Tokens`.
4. Also record: `input_style` class (`inputs-boxed` or `inputs-line`), any Google Font `<link>` needed, and `--issuer` color from `data/countries.json` for each country.

**Do NOT build a "delta list" of CSS changes.** The token block IS the delta. If you find yourself hardcoding a hex value outside the `:root` block, that's a bug — add a new token instead.

The only non-token customizations allowed outside the `:root` block:
- The sidebar card (treatment card / product hero) — merchant-specific gradient using `--brand` and `--brand-dark`
- Header logo/wordmark text/image
- Per-method content (form fields, helper text, button labels — copy verbatim from screenshots)
- Page title, meta description

### Step 4 — Generate the HTML

Clone the reference. Apply changes in this order:

1. **Replace `:root` block** — paste the populated token map from Step 3.
2. **Set `<body>` class** — `inputs-boxed` or `inputs-line` per `input_style`.
3. **Add Google Font `<link>`** if needed (before `<style>`).
4. **Replace merchant content** — logo, product name, price, customer name, method list.
5. **Populate walkthrough STEPS array** from `data/steps.json` (substituting placeholders with the resolved config — including `{{DOCUMENT_TYPE}}`, `{{CUSTOMER_DOCUMENT}}`, `{{PHONE_COUNTRY_CODE}}`, `{{CURRENCY}}`, `{{AMOUNT_CENTS}}`, `{{LANGUAGE}}`). Render `title_*` / `desc_*` in the resolved language.
6. **Set issuer + 3DS variant per country** — `--issuer` from the country's `issuer.color`; update the issuer **name** string in the 3DS overlay HTML; and match the overlay UX to the country's `challenge_variant` (`ISSUER_3DS` = white bank screen + 6-digit OTP; `REDIRECT_OTP` = issuer redirect + OTP; `SCA_PSD2` = 2-step PSD2 card; `UPI_PIN` = dark PIN pad). For multi-country demos, each tab's `COUNTRY_OVERLAY_CFG` entry carries its issuer name, amount, currency and localized processing/3DS/success copy.

**The CSS below the `:root` block must not be touched** — it already uses `var(--token)` throughout. If a merchant needs a design element not covered by the token system, add a new token to the `:root` block rather than hardcoding.

### Step 5 — Generate the LIVE backend + wire the frontend
The demo is live, so it ships with a backend that holds the private key and a frontend that calls it.

1. **Backend** — copy `reference/server.example.js` → `<output_dir>/server.js` (it's already agnostic: country/currency/keys come from `.env`). Copy `reference/.env.example` only as documentation; the real `.env` was written by Step 0. Ensure `<output_dir>/.gitignore` lists `.env` (copy `reference/demo.gitignore` if missing).
2. **package.json** — `{ "scripts": { "start": "node server.js" }, "dependencies": { "express": "^4", "dotenv": "^16" } }`.
3. **Frontend** — the demo HTML goes in `<output_dir>/public/index.html`. Load the SDK (`<script src="https://sdk-web.y.uno/v1/static/js/main.min.js">`), then wire the REAL flow (Directive #2 / `reference/cinepolis-sdk-integration.js`): `fetch('/api/session')` → `await Yuno.initialize` → `await startCheckout` → `await mountCheckoutLite` (+ `mountExternalButtons` for wallets) → CTA `submitOneTimeTokenForm()` → `yunoCreatePayment` → `POST /api/pay` → `continuePayment`. **Remove the template's `simulateCheckout()`** — keep only the merchant chrome + the walkthrough panel.
4. **sdk-integration.js** — also drop `reference/cinepolis-sdk-integration.js` (adapted) in `<output_dir>/` as the dev-facing reference copy.

### Step 6 — Copy assets
`cp` merchant logo, product image, any payment method assets into `<output_dir>/public/`.

### Step 7 — Run it
`cd <output_dir> && npm install && npm start` → open `http://localhost:3033`. (No GitHub Pages: a live demo needs the backend; static hosting would expose nothing but also can't call the API. Don't publish a demo whose `.env` holds real keys.)

### Step 8 — Verify
- `.env` exists, is `chmod 600`, and is listed in `.gitignore`; **the secret key appears in NO other file** (`grep -rIl "$(grep YUNO_PRIVATE <output_dir>/.env | cut -d= -f2)" <output_dir>` returns only `.env`).
- `grep -c "{{" <output_dir>/public/index.html` = 0 · `grep -c "TODO" …` = 0 · no `simulateCheckout` left in the live frontend.
- All 8 steps in the walkthrough STEPS array.
- `npm start` boots without the "missing credentials" warning; a real CARD payment in sandbox reaches `SUCCEEDED` (or the expected status) via `yunoPaymentResult`.
- Open in browser; resize full-width → 320px; no horizontal scrollbar.

---

## Content Rules (HARD-EARNED — DO NOT VIOLATE)

These came from 30+ iterations and validation against `context7` `/yuno-payments/yuno-sdk-web`:

1. **`mountCheckoutLite` always requires `paymentMethodType`.** No "mount all" mode. Always async — always `await`.
2. **Async: `Yuno.initialize()` IS async — always `await`.** `startCheckout()` IS async — always `await`. `continuePayment()` is NOT async — do NOT await it.
3. **`startCheckout` is called ONCE per session.** Never re-call it on method change — only call `mountCheckoutLite` with the new method.
4. **`continuePayment` is called ALWAYS after POST /v1/payments 2xx.** Never conditional on `sdk_action_required` — the SDK decides internally if extra action is needed.
5. **`yunoPaymentResult(status)` — status is a STRING directly.** Not an object. Compare `status === 'SUCCEEDED'`, not `status.status`.
6. **`yunoCreatePayment(oneTimeToken, tokenWithInformation)` — two parameters.** `tokenWithInformation` has card metadata (brand, last4, etc.) for optional frontend use.
7. **PayPal uses `mountCheckoutLite`** (not external buttons). GOOGLE_PAY and APPLE_PAY use `mountExternalButtons`.
8. **`continuePayment({ showPaymentStatus: boolean })`** — pass `false` when merchant shows its own status screen.
9. **Merchant builds the method list UI** from Step 3 response. SDK does not.
10. **Step 3 response is a direct array**, not `{ payment_methods: [...] }`. Check with `Array.isArray(data)`.
11. **POST /v1/customers must include `document` and `phone`** for BR and most LATAM markets.
12. **POST /v1/checkout/sessions and POST /v1/payments must include `account_id`.**
13. **Step 5 headers must include**: `Content-Type`, `X-Idempotency-Key`, `public-api-key`, `private-secret-key`.
14. **Step 5 workflow value**: `"SDK_CHECKOUT"`.
15. **OTT goes in `payment_method.token`**, never in `checkout.one_time_token`.
16. **Step 8 status enum**: `READY_TO_PAY | CREATED | SUCCEEDED | APPROVED | REJECTED | CANCELLED | ERROR | DECLINED | PENDING | EXPIRED | VERIFIED | REFUNDED`. Note `CANCELLED` with double-L.
17. **API base URL**: `https://api-sandbox.y.uno`.
18. **Step 7 description must include**: "el merchant no escribe código para esta vista" / "merchant writes NO code for this view" (in the demo's language).
19. **Layer pill colors are FIXED** (cyan / blue / amber / green) — do not rebrand per merchant.
20. **Walkthrough "Next" button** goes Request → Response → Next Step (two clicks per step). This is the **default** behavior — both reference templates already implement it via the two-stage `wtNav()` logic + `updateNextBtn()` (the Next label toggles "Ver Resposta/Respuesta →" on the Request tab and "Próximo/Siguiente →" on the Response tab; the first click reveals the Response of the current step, the second advances). When you clone `reference/renner-web-index.html` (web) or `reference/cinepolis-index.html` (mobile), keep this logic intact — **never** revert `wtNav()` to a direct `wtGo(cur + d)` / `wtGoStep(cur + dir)` jump. Trail dots and the live-simulation auto-advance still jump straight to a step (which opens on the Request tab).
21. **Create-payment body carries only `customer_payer: { id }`** — pass the Yuno customer UUID, never the full customer object (name/document/etc.) again. The customer was already created in Step 1.
22. **API error parsing must be robust** — error bodies vary by acquirer. Extract with a fallback chain: `data.message || data.error_description || data.error || data.title || data.messages?.[0] || data.errors?.[0]?.message || ('API ' + res.status)`. Never assume a single error shape.
23. **HTTPS detection uses `location.protocol !== 'https:'`** (e.g. for Apple Pay availability) — do NOT use `window.isSecureContext`.
24. **Reset the SDK on "continue shopping"** — call `unmountAllExternalButtons()` (and re-`startCheckout` next run) so wallet buttons don't stack across simulated payments.
25. **SDK init timing may be lazy** — initializing on entry to the payment step (instead of page load) is valid and preferred; the walkthrough order is unchanged. Document whichever timing the demo uses.
26. **Document field is country-driven** — `document_type` comes from the country's `default_document_type`; if it is `null`, omit the `document` object entirely (some markets, e.g. US, don't require it). Phone `country_code` comes from `phone_country_code`.
27. **`startCheckout` needs a top-level `elementSelector`** (e.g. `'#yuno-payment-form'`) IN ADDITION to `renderMode.elementSelector.{apmForm,actionForm}`. Without it the SDK throws `elementSelector=undefined is not valid`.
28. **`#yuno-payment-form` is ONE fixed node — never reparent it.** Moving it in the DOM (e.g. into the selected method's body) destroys the SDK iframe → `Window closed for postrobot_method before ack`. Per-method chrome is separate static HTML toggled around the fixed mount node.
29. **ONE `startCheckout` per session.** Switch methods with `mountCheckoutLite({paymentMethodType})` ONLY — never call `Yuno.initialize()`/`startCheckout()` again per method (it corrupts the SDK's global state and other methods start failing).
30. **Do NOT pass a custom `card.styles`.** It destabilizes CARD teardown so the FIRST switch away from CARD renders the SDK's "Opa, algo deu errado" screen. Use the validated config: `showLoading:false`, `card:{type:'extends', cardSaveEnable:false}` (matches the Invisalign demo). Card-iframe branding is experimental — re-validate switching in a browser if attempted.
31. **Warm up + self-heal early mounts.** The first 1–2 `mountCheckoutLite()` after `startCheckout` can fail on a cold SDK bridge. Prime it with `mountExternalButtons` into a hidden slot, AND wrap mounts in a retry that detects the error screen and re-mounts.
32. **Render the method list from `GET /payment-methods` (only enabled methods)** — keyed by Yuno `payment_method_type`, exactly like the Invisalign demo. Never hardcode the methods (avoids showing methods the account lacks, e.g. PayPal). Wallets require HTTPS → production-only rows on localhost.
33. **Checkout must scroll + clean console.** Keep the checkout in normal document flow (NOT `position:absolute`) so the page scrolls to the CTA. Send `Permissions-Policy: unload=*` and install a benign-noise filter (`postrobot ... ack`, `multiple calls to tags.js`, `removeChild`, and the browser-extension artifact `__chromium_devtools_metrics_reporter`). Present from a clean profile / incognito.

> **See `reference/LIVE-SDK-INTEGRATION-NOTES.md`** for the full validated wiring (reproduced + fixed in headless Chrome), incl. the exact boot sequence and sandbox test card `4111 1111 1111 1111`.

---

## Output Structure (LIVE demo)
```
<output_dir>/
├── .env                    # real keys (Step 0) — gitignored, chmod 600, NEVER committed
├── .gitignore              # contains .env + node_modules/
├── server.js               # backend (from reference/server.example.js) — holds the private key
├── package.json            # express + dotenv; "start": "node server.js"
├── sdk-integration.js      # dev-facing reference copy
├── VISUAL_BRIEF.md         # extracted from screenshots
└── public/
    ├── index.html          # the demo frontend (real SDK wiring, no simulateCheckout)
    ├── <merchant_slug>-logo.png
    ├── product-poster.png  # (mobile only)
    └── [any method asset PNGs]
```

`.env` must stay out of git. The browser only ever receives the public key (via `/api/session`).

---

## When NOT to use this skill
- User wants a production integration (real merchant codebase) → `yuno:add-payment-method` / `yuno:provider-migration`
- User wants PRD → `yuno:prd` / `factory:factory-prd`
- User wants to run provider/method test matrices → `yuno:payment-tester`
- User wants to certify a merchant → `matrix-certification:certification`

This skill produces a **presales demo that runs live against the sandbox** (a merchant-skinned reference integration), not a production-grade codebase. It needs valid sandbox credentials (Step 0).

---

## Notes on references
- `reference/cinepolis-index.html` — mobile, dark theme, 3 phones side-by-side. Validated baseline. 8-step walkthrough with the two-stage Request→Response nav.
- `reference/renner-web-index.html` — web, light theme, country tabs, 3-col checkout with real merchant chrome. Validated for underline (`inputs-line`) forms. Carries `COUNTRY_OVERLAY_CFG` — per-country processing / 3DS / success copy, issuer and amount — so the live simulation works across every tab (not just one country). 8-step walkthrough with two-stage nav.
- `reference/renner-web-VISUAL_BRIEF-example.md` — worked example of what to capture from screenshots.
- `reference/request-bodies-by-country.md` — the canonical 8-step request/response bodies fully resolved for all 9 preset countries (correct document type per country, document omitted where not required, masked keys). Use it to sanity-check a generated walkthrough's bodies for any country.
- Both references are **language-agnostic shells**: the merchant-, country-, and language-specific values are what you swap in (tokens, copy, methods, overlays). The structure, walkthrough, and overlays are standardized.

When in doubt about CSS, layout, or animations, look there. The exception: SDK syntax must always come from current `context7` docs, not from the reference (snapshots in time).
