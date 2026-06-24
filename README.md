# SDK Lite Demo Generator

Generate presales-grade interactive demos of any merchant's checkout integrated with Yuno SDK Lite — replicating the merchant's real UI with pixel fidelity.

## Key features

- **Pixel fidelity to merchant UI** — acts as expert front-end designer, reads real merchant screenshots via multimodal Read and replicates layout, copy, icons, spacing exactly (not "inspired by").
- **Two reference templates** — mobile (3 phones, Cinépolis-style) and web (3 country tabs, Renner-style 3-column checkout).
- **Interactive pain-points discovery** — asks the user via `AskUserQuestion` which pains the merchant has today (mono-acquirer, slow APMs, legacy PIX, etc.) and maps each to a Yuno capability.
- **Solutions-only recommendations** — never exposes merchant gaps; renders positive Yuno feature cards. Every card is grounded in real Yuno documentation (no invented features).
- **LIVE payment flow** — the CTA runs the real Yuno SDK Lite flow against the sandbox (create customer → session → SDK → payment → continuePayment → result). A small Node backend holds the private key; the browser only gets the public key.
- **8-step SDK walkthrough** — Request/Response tabs per step (two-stage Next nav), validated against Yuno SDK Web docs and a real working sandbox integration.
- **Language & country agnostic** — every demo-facing string (methods, walkthrough, recommendations, overlays) renders in the country's language (`pt`/`es`/`en`); document type, phone code, currency, issuer and 3DS variant all follow the country with zero hardcoding.
- **Fully responsive** — 4 breakpoints (1280 / 1100 / 900 / 640) with mandatory CSS hygiene to prevent horizontal overflow.
- **9 countries, 21 payment methods preset** — MX, IN, ES, BR, CO, AR, PE, UY, US covering CARD, PIX, OXXO, PSE, ABITAB, BIZUM, SEPA, NU_PAY, etc.

## Usage examples

```
> Cria uma demo Yuno SDK Lite pro merchant Renner
> Generate a presales demo for merchant X covering BR, AR, UY
> Demo SDK Lite for Cinépolis mobile
> Create checkout demo for Despegar
```

## Workflow

1. **Step 0 (blocking):** collect + validate credentials (`scripts/setup-credentials.sh`) → writes gitignored `.env`
2. **Step 0a:** asks platform (web or mobile) + market scope (single vs multi-country)
3. **Step 0b:** requires screenshot of the PAYMENT STEP specifically + per-method UI screenshots
4. **Step 0c:** interactive pain-points discovery (multi-select)
5. **Step 0d:** collects merchant inputs (name, design tokens, countries, language, customer, output dir)
6. **Step 1:** validates SDK signatures against context7 / `/yuno-payments/yuno-sdk-web`
7. **Step 2-4:** resolves config from data files + reads reference + builds the frontend (real SDK wiring)
8. **Step 5-7:** backend (`server.js` from `reference/server.example.js`) + package.json + assets + run
9. **Step 8:** verification (no placeholders, secret only in `.env`, responsive, live payment reaches a status)

## Trigger keywords

`demo SDK Lite`, `demo SDK Lite for <merchant>`, `create Yuno demo`, `presales demo`, `merchant demo`, `gerar demo Yuno`, `demo presales`, `checkout demo`

## Credentials required (collected up front)

A live demo needs three Yuno Dashboard values — **public API key**, **private secret key**, **account code** (Developers → API keys). Step 0 runs `scripts/setup-credentials.sh`, which prompts (masked), validates them against the real API (`scripts/validate-credentials.mjs`), and writes a gitignored `.env`. The private key stays server-side; the browser only ever gets the public key. Node 18+ required.

## Output

```
<output_dir>/
├── .env                    # real keys — gitignored, chmod 600, NEVER committed
├── .gitignore              # .env + node_modules/
├── server.js               # backend (holds the private key)
├── package.json            # express + dotenv
├── sdk-integration.js      # dev-facing reference copy
├── VISUAL_BRIEF.md         # extracted from screenshots
└── public/
    ├── index.html          # demo frontend (real SDK wiring)
    └── [logo / product / method assets]
```

Run with `npm install && npm start` → `http://localhost:3033`.

## Reference templates

- `reference/cinepolis-index.html` — mobile reference (3 phone mockups, dark theme). Validated through 30+ commits on the original Cinépolis demo.
- `reference/renner-web-index.html` — web reference (3 country tabs, light theme, 3-column Renner-style checkout). Built and validated against real Renner screenshots.

## Data files

- `data/steps.json` — 8 canonical SDK walkthrough steps in PT + ES + EN, fully templated with `{{PLACEHOLDERS}}`, validated against context7 SDK docs and a real working integration
- `data/payment-methods.json` — 21 methods with inline logos
- `data/countries.json` — 9 countries with defaults (currency, default methods, language, document type, phone code, 3DS variant, issuer color)
- `data/design-tokens.json` — canonical `:root` token spec (the only merchant-specific CSS), with two anonymized example archetypes

## When NOT to use

- Real integration → use `add-payment-method` or `provider-migration`
- PRD → use `prd` or `factory:factory-prd`
- Real payment testing → use `payment-tester`
- Merchant certification → use the `matrix-certification` skill (separate plugin)

This skill produces sales/presales demo material, **not production code**.
