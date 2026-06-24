# Skill Adjustments — Running Changelog

**Status: v3 on 2026-06-23.** Skill now produces a LIVE demo (real sandbox calls) with up-front credential collection + validation (see v3 entry). v2 (same day) made it country/language agnostic + corrected the walkthrough to 8 steps. v1.1 (2026-05-22) added pain-points discovery + docs-grounded sourcing.

---

## 2026-06-23 · v3 — LIVE demo: credential collection + validation + backend

### Motivation
A visual simulation can't actually create a customer/session/payment. To demo the *real* SDK Lite flow we need the **public key + private secret key + account code** — and since the private key must never reach the browser, every demo now ships a small backend (the Invisalign `server.js` pattern, made agnostic).

### Adjustments applied
1. **Step 0 (blocking, first)** in `SKILL.md` — collect + validate credentials before any design work.
2. **`scripts/setup-credentials.sh`** — masked prompt for the 3 values (never echoes the secret), runs the validator, writes `<demo_dir>/.env` (`chmod 600`) + `.gitignore` (`.env`). Always collects fresh (does NOT read `~/.zshenv`), per decision.
3. **`scripts/validate-credentials.mjs`** — real API validation: `POST /v1/customers` (checks the keys) → `POST /v1/checkout/sessions` (checks the account code), per chosen country/env, reusing the per-country `test_customer`. Masks keys in output; exit 0/1. Tested live: fake keys → HTTP 401 → clean ✗.
4. **`reference/server.example.js`** — agnostic Express backend (keys/country/currency from `.env`; 3 routes; `customer_payer.id` only; OTT in `payment_method.token`; robust error extraction; only the public key reaches the frontend). Plus `reference/.env.example` and `reference/demo.gitignore` (fixes the Invisalign gap where `.env` was not gitignored).
5. **Directive #2 rewritten** — LIVE flow (real SDK wiring) replaces `simulateCheckout()`; output is `server.js` + `public/index.html` + `.env` + `.gitignore` + `package.json`. SKILL.md Output Structure, Step 5–8 and README updated; GitHub Pages publish removed (a live demo needs the backend).

### Security
- Private key lives only in `.env` (gitignored, chmod 600), never printed/committed, never sent to the browser. Frontend gets the public key via `/api/session`.

### Status
- [x] Applied 2026-06-23. Validator verified live (401 path). Full live generation depends on the user supplying a valid account code (several countries pending per `DEMOS/CREDENTIALS.md`).

---

## 2026-06-23 · v2 — Agnostic refactor + cross-demo insights + 8-step correction (Invisalign ground truth)

### Motivation
The skill had drifted toward Brazil/Portuguese assumptions. Separately, the walkthrough step count had **regressed to 10** in some artifacts. The **8-step walkthrough is canonical** — it is what the most up-to-date working demo (**Invisalign**, the only one with a real Express backend) actually ships, and what the repo's `data/steps.json` + `SKILL.md` already used. The 10-step variant (which split "SDK Lite Integration" into Initialize+mount / User selects / Get OTT) is the stale model; it leaked into the local skill copy and the reference templates, and is what made the **Mercado Livre** demo render 10 steps. This pass (a) makes the skill **country/language/issuer/document agnostic** and (b) **re-aligns everything to 8 steps**, including fixing the reference templates that still walked 10.

### Source of truth used
- `DEMOS/Invisalign/public/index.html` (the demo that actually runs, 8 steps) + `server.js` — validated SDK call patterns and the canonical 8-step walkthrough.
- `DEMOS/Invisalign/sdk-integration.js` was found **stale** (pre-2026-05-26-audit): no-await `initialize`/`startCheckout`, 1-param `yunoCreatePayment`, conditional `continuePayment`, `data.status`. The running `public/index.html` uses the corrected forms — confirming the Content Rules are ground truth, so reference `*-sdk-integration.js` files must match them.

### The 8 canonical steps (per Invisalign working demo)
1 Create Customer · 2 Create Checkout Session · 3 List Payment Methods · 4 SDK Lite Integration (initialize · startCheckout · mountExternalButtons · mountCheckoutLite · submitOneTimeTokenForm) · 5 Create Payment · 6 continuePayment · 7 3DS Challenge · 8 Payment Result.

### Adjustments applied
1. **Kept `data/steps.json` at 8 steps** (the repo was already correct) and made the step bodies agnostic: `document_type` → `{{DOCUMENT_TYPE}}`, document number → `{{CUSTOMER_DOCUMENT}}`, phone `country_code` → `{{PHONE_COUNTRY_CODE}}`.
2. **Fixed the reference templates from 10 → 8 steps** (`reference/cinepolis-index.html`, `reference/renner-web-index.html`) — merged the three split SDK sub-steps back into a single "SDK Lite Integration" step and renumbered, so cloning a template no longer generates a 10-step walkthrough. Two-stage nav and `COUNTRY_OVERLAY_CFG` preserved.
3. **`data/countries.json`** — added `default_document_type` (CPF/DNI/CC/CI/NIF/CURP/PAN; `null` = no document), `phone_country_code` and an illustrative `test_customer` (realistic name + locally-formatted document; null where the market needs none) per country; added PAYPAL to UY; documented the agnostic contract.
   Plus **`reference/request-bodies-by-country.md`** — the 8-step request/response bodies fully resolved for all 9 countries (correct document type, document omitted for US, masked keys), so every country has a reviewable valid body set. Validated end-to-end by generating a US/en demo (document omitted, English, USD/Chase, no BR/PT leakage) and the MX/es contrast (document present, CURP, Spanish).
   Credentials are never collected/embedded — the visual demo is a simulation; walkthrough keys are masked (`pk_sandbox_...`). Documented in SKILL.md Step 0d.
4. **`data/payment-methods.json`** — added **NU_PAY** (BR wallet, validated in Invisalign). Now 21 methods.
5. **`data/design-tokens.json`** — renamed merchant-named examples (`invisalign_example` / `renner_example`) to anonymized archetypes (`example_a` / `example_b`) + added `_examples_note`.
6. **`SKILL.md`** — kept 8-step numbering; new **Directive #6 (Language & locale agnostic)**; Step 0a market-scope (single vs multi-country); Step 0d document/phone/language are country-driven; Step 2 resolves issuer/doc/lang/challenge per country; Step 4 renders the 3DS overlay per `challenge_variant`; new Content Rules #21–#26 (customer_payer.id only, robust API-error extraction, `location.protocol` HTTPS check, `unmountAllExternalButtons` reset, lazy SDK init, country-driven document).
7. **`reference/cinepolis-sdk-integration.js`** — **fixed stale patterns** so the Step 5 clone template matches the Content Rules and the working Invisalign demo: `await Yuno.initialize` / `await startCheckout`, 2-param `yunoCreatePayment(oneTimeToken, tokenWithInformation)`, unconditional `continuePayment`, wallet `mountExternalButtons` + Apple Pay `location.protocol` gate + `unmountAllExternalButtons` reset.
8. **`README.md`** — counts updated (8 steps / 21 methods / 9 countries) + agnostic feature note.

### Lesson
The 10-step split was a regression. Canonical = **8 steps** (Invisalign). Any future demo that comes out with 10 steps was generated from a stale template — regenerate against the 8-step `steps.json` + fixed reference templates.

### What did NOT change
- Two-stage Request→Response walkthrough nav + `COUNTRY_OVERLAY_CFG` (from PR #128).
- The design token contract and responsive breakpoints.

### Status
- [x] All v2 adjustments applied 2026-06-23
- [ ] Validate on a fresh non-BR, non-Portuguese demo generation (e.g. ES/MX or EN/US) — recommended next test

Track each future iteration here. Each adjustment should be:
1. Recorded here with date + motivation
2. Reflected in `SKILL.md` (workflow steps) or `data/*.json` (parameterization)
3. Validated on a fresh demo generation

---

## 2026-05-22 · Test #1 (Renner) — feedback

### Pain points observed
- Demo herdou o visual da Cinépolis (mobile app de cinema). Não parecia uma demo da Renner.
- Faltou input de **plataforma** (web vs mobile) — a skill assume mobile (3 phones).
- Faltou input de **referências visuais** do merchant — sem isso, o output é só "Cinépolis com cor e nome trocados".

### Adjustments to apply
1. **Step 0 — Add platform choice (mobile / web).** Default mobile. Web variant precisará de um template separado (browser viewport ao invés de phone shell).
2. **Step 0 — Require visual references.** Pedir 1-3 screenshots do checkout real do merchant (foto/print do site ou app). Skill deve LER essas imagens (Claude multimodal) pra extrair:
   - Paleta exata (não só o accent)
   - Tipografia (família + pesos)
   - Layout do hero do produto
   - Treatment do botão CTA
   - Padrões de UI específicos (tabs, cards, headers)
3. **Step 3 (read reference) — Adapt visuals based on screenshots.** Antes de fazer o substituting, comparar reference Cinépolis com screenshots fornecidos, listar deltas visuais a aplicar.

### Status
- [x] Adjustment #1 (platform choice) — applied 2026-05-22
- [x] Adjustment #2 (visual references) — applied 2026-05-22
- [x] Adjustment #3 (deltas pass on read reference) — applied 2026-05-22 (Step 3b in SKILL.md)
- [x] Web variant template — first build 2026-05-22 (DEMOS/Renner-web/index.html — to be promoted to reference/ once stable)

---

## 2026-05-22 · Test #2 (Renner-web) — feedback

### Pain points observed
- `data/countries.json` faltava UY (Uruguay). Tive que adicionar inline.
- `data/payment-methods.json` faltava ABITAB (UY cash voucher). Tive que adicionar inline.
- Web template não existia — construí do zero baseado em 5 screenshots Renner.
- Walkthrough section foi re-escrito em light-theme — vale virar reference/ pra próximos demos web.

### Adjustments applied
1. **Added UY preset** to `data/countries.json` (UYU, Itaú UY issuer, Card+MercadoPago+Abitab+PayPal).
2. **Added ABITAB method** to `data/payment-methods.json`.
3. **Web template generated** at `DEMOS/Renner-web/index.html` — needs to be copied to `reference/renner-web-index.html` next iteration so future web demos can use it as the worked example (same way `cinepolis-index.html` serves mobile demos).

### Status
- [x] UY preset
- [x] ABITAB method
- [ ] Promote Renner-web to reference/ — pending user validation of the visual fidelity first

### Open questions
- Should web demos default to Option B (3 tabs) or Option A (single viewport)? Currently the SKILL.md doesn't prescribe.
- Walkthrough light-theme styling should be extracted into a separate snippet so it can be applied to web demos without copying the whole reference/.

---

## 2026-05-22 · Test #2 follow-up — screenshot of WRONG step led to wrong layout

### Pain point
User initially provided screenshots of: home, product detail, cart, and **identification step** (not payment step). I built a 2-column checkout based on those, but when user shared the actual PAGAMENTO step (screenshot #6), the layout was completely different:

**Real Renner PAGAMENTO step (3 columns):**
1. Left recap (~25%): summary of completed Identificação + Entrega data + "Alterar" link
2. Middle method list (~25%): vertical list of methods with small inline icons (NOT tiles with radio + sub + logo cluster)
3. Center stage (~50%): "ESCOLHA A FORMA DE PAGAMENTO" placeholder until method clicked

Also: step chevron header had `✓` checkmarks on done states, PAGAMENTO was **solid black** (not the brand red I assumed), and a `GRÁTIS` red rounded badge on the Frete row.

### Adjustment to skill
1. **Step 0b update:** the skill MUST request a screenshot of the **specific step being demoed** (`PAGAMENTO` for SDK Lite demos). Just "checkout screenshot" is ambiguous — cart, identification, shipping, and payment all have different layouts.
2. New mandatory wording: "Required: at least one screenshot of the **payment step specifically** (not cart, not identification, not order summary). If you don't have it, the demo will guess wrong."
3. Optional but ideal: also provide success/confirmation page if that's part of the demo.

### Status
- [x] Updated `VISUAL_BRIEF.md` with screenshot #6 findings
- [x] Rewrote BR/AR/UY checkout to 3-column with method list + center stage
- [x] Fixed step chevron header (✓ + black active)
- [x] Added GRÁTIS red rounded badge in Frete block
- [x] Updated SKILL.md Step 0b to require payment-step screenshot specifically

---

## 2026-05-22 · Test #3 (Renner-web) — final-stretch directives

User provided 7 screenshots of EACH payment method in detail (Cartão Renner, PIX, Cartão de crédito, Meu Cartão, Cartão-Presente, Cartão Virtual Caixa, Click to Pay) and 4 critical directives:

### Directives saved into SKILL.md
1. **Act as expert front-end designer — pixel fidelity.** Not "inspired by", but exact replication: layout, copy verbatim, spacing, icons, helper text. Read every screenshot via multimodal Read.
2. **Iterative flow (not static).** User must be able to click `FINALIZAR PEDIDO` and trigger: spinner → 3DS overlay (for card) or QR Code overlay (for PIX) → success overlay. Simulates SDK Lite behavior.
3. **Pre-walkthrough recommendations section.** Before the 10-step walkthrough, render a visual pain-points → Yuno solutions section. New required input: `merchant_pain_points: array of {pain, yuno_solution, doc_link}`. Solutions must cite real Yuno docs (via context7 or Glean).
4. **Save directives in skill.** Done — these are now permanent directives at the top of `SKILL.md` under "Core directives."

### Renner-specific pain points captured (for future reference)
| # | Pain today | Yuno solution |
|---|---|---|
| 1 | Mono-acquirer | Multi-acquirer routing + failover |
| 2 | Slow APM rollout (tech bottleneck) | Dashboard-driven, zero-deploy method enablement |
| 3 | Legacy PIX UX | Native PIX in `#yuno-payment-form` + webhook auto-confirm |
| 4 | Inflexible 3DS / installments | 3DS orchestration + smart routing by BIN/value |

### Status
- [x] Core directives section added at top of SKILL.md
- [x] `merchant_pain_points` added to Step 0c required inputs
- [x] Each of 7 BR payment methods reskinned with pixel fidelity (titles, fields, helper text, save-card box, 2-cards toggle, PIX dicas with green icons)
- [x] Iterative flow implemented: `simulateCheckout(method)` → processing → 3DS / PIX QR / success
- [x] Recommendations section (4 cards) inserted before walkthrough
- [x] Renner mini-footer (Nossas Lojas + newsletter signup) added below checkout

---

## 2026-05-22 · Test #3 follow-up — responsive + solutions-only

### Two important refinements requested

**1. Responsive design** — the demo had a single weak `@media (max-width: 900px)` rule that only collapsed the sidebar. Sales demos happen on laptops AND phones/tablets — must work cleanly across breakpoints.

Applied: three breakpoints (1100 / 900 / 640) covering category nav scroll, sidebar collapse, 3-col → stacked, step header vertical stack, header wrap, all overlays full-width on mobile.

**2. Solutions-only recommendations (no pain exposure)** — original section had "Dor hoje" cards explicitly calling out the merchant's gaps (mono-acquirer, slow APMs, etc). This felt like pointing at their shortcomings to their face.

Applied: rewrote section as positive feature cards — icon + title + detail + docs link. Title changed from "Como a Yuno resolve os desafios atuais" to "Um checkout pronto para escalar." Pain points are kept as INTERNAL research informing which capabilities to highlight, but never displayed to the merchant.

### Directives added to SKILL.md Core directives section
- **Directive 3 reframed:** solutions-only, no pain language. Title must be positive.
- **Directive 4 added:** responsive design as non-negotiable with 3 mandatory breakpoints.

### Status
- [x] Recommendations section rewritten to solutions-only (4 cards, icon-led)
- [x] 3 responsive breakpoints implemented (1100 / 900 / 640)
- [x] SKILL.md directive 3 updated with phrasing rule and example mapping
- [x] SKILL.md directive 4 added covering required breakpoints

---

## 2026-05-22 · Test #3 follow-up #2 — overflow at ~1280px

### Pain point
At ~1280px viewport (common laptop width), the checkout sidebar (340px wide) plus main column was overflowing the page horizontally — `RESUMO DA COMPRA` getting clipped on the right edge, `GRÁTIS` badge cut off, total amount cut.

### Root causes identified
1. `.checkout-inner` used bare `1fr 340px` — `1fr` doesn't include `min-width: 0`, so content (like the long pay-recap address) was forcing the main column wider than its share, pushing sidebar past the viewport.
2. `.pay-grid` used `220px 260px 1fr` — fixed first 2 columns meant `1fr` was constrained to whatever was left, but if the sum exceeded available space, the grid would overflow rather than shrink.
3. No `overflow-x: hidden` on body as safety net.
4. 900px breakpoint was too late — sidebar collapse should happen at typical laptop widths.

### Fixes applied
- `html, body { overflow-x: hidden; }` global safety net
- `.checkout-inner { grid-template-columns: minmax(0, 1fr) 300px; }` — main column can now shrink properly
- `.pay-grid { grid-template-columns: minmax(160px, 200px) minmax(200px, 240px) minmax(0, 1fr); }` — all columns shrinkable
- `min-width: 0` on `.co-main`, `.co-side`, `.pay-recap`
- New 1280px breakpoint added: sidebar narrows to 280px, pay-grid columns shrink
- 1100px breakpoint: sidebar fully collapses below main content
- 900px breakpoint: pay-grid stacks (was previously 900 = sidebar collapse, now moved to grid stack)

### SKILL.md directive #4 expanded
Added mandatory CSS hygiene rules and a 4th breakpoint (1280px). The directive now explicitly forbids bare `1fr` in grids containing flexible content, and requires `overflow-x: hidden` as safety net.

### Status
- [x] Body overflow-x hidden
- [x] Grid columns use minmax(0, 1fr)
- [x] min-width: 0 on grid children
- [x] 4 breakpoints: 1280 / 1100 / 900 / 640
- [x] SKILL.md directive 4 expanded with CSS hygiene

---

## 2026-05-22 · Test #3 follow-up #3 — center stage was too narrow

### Pain point
The 3-col pay-grid had recap (200px) + methods (240px) = 440px, leaving the center stage only ~340px in a 780px main column. PIX content (and any form) felt squeezed — texts wrapped to 3 lines that should be 2, content looked off vs the real Renner.

Comparing to the real Renner screenshots, the center stage occupies ~44% of the checkout width. My version had it at ~30%. The recap and methods columns were too wide.

### Fixes applied
- `pay-grid` columns tightened: `minmax(140px, 170px) minmax(180px, 210px) minmax(0, 1fr)` — recap and methods are now smaller, center stage gets the rest.
- `checkout-wrap` max-width expanded from 1200 → 1280 to give the whole layout more breathing room on common laptop widths.
- `rm-screen` max-width 560 → 600 (slight bump for form readability).
- `pix-tip-row` changed from `align-items: flex-start` + `padding-top: 12px` to `align-items: center` — text vertically centers with icon instead of being pushed down, looks cleaner.
- `pix-tips` gap reduced 22 → 18 and removed left padding for tighter, more compact look matching the real Renner.

### Rule added to skill: center stage = ~50% of width
For any merchant where the payment-step layout has a 3-col grid (recap | methods | content), the **content column must occupy at least half the available width**. Otherwise the SDK Lite form looks squeezed and disproportionate to the real merchant's UI.

### Status
- [x] Pay-grid columns rebalanced
- [x] checkout-wrap max-width 1280
- [x] PIX tip layout fixed
- [x] rm-screen max-width 600
- [x] Lesson added below directive 4 in SKILL.md

---

## 2026-05-26 · Design token system — padronização entre demos

### Motivação
Demos estavam customizando design de forma ad-hoc, aplicando deltas diferentes sem uma estrutura clara. O objetivo é que novas demos sejam "plug-and-play": só a `:root` muda, o resto do CSS é padronizado e usa `var(--token)`.

### Adjustments applied
1. **`data/design-tokens.json` criado** — spec canônica de todos os tokens: descrição, como extrair de screenshots, exemplos Invisalign e Renner
2. **SKILL.md Step 0b atualizado** — extração de screenshots agora mapeia diretamente para tokens (tabela screenshot element → token var)
3. **SKILL.md Step 0d atualizado** — `brand_accent_hex` substituído por `design_tokens` (mapa completo) + `input_style` class
4. **SKILL.md Step 3 reescrito** — não é mais "lista de deltas", é "popular tokens no VISUAL_BRIEF". A única mudança de CSS por merchant é a `:root` block
5. **SKILL.md Step 4 reescrito** — geração em 6 etapas ordenadas: `:root` → body class → font link → content → STEPS → issuer
6. **Nova seção "Directive #4 — Design token system"** no SKILL.md com o `:root` canônico + CSS de input styles (boxed e line)
7. **Regra adicionada**: zero hex hardcoded fora do `:root`. Qualquer novo valor de design vira token.

### O que NÃO mudou
- Invisalign demo (não tocado)
- Estrutura HTML, JS, walkthrough, overlays — permanece padronizada
- `data/steps.json`, `data/countries.json`, `data/payment-methods.json`

### Status
- [x] Todos os ajustes aplicados em 2026-05-26

---

## 2026-05-26 · Invisalign walkthrough audit — technical accuracy pass

### Pain points observed
- Step 1 request/response omitia `document` (CPF) e `phone` — mas o server.js realmente os envia
- `Yuno.initialize()` e `startCheckout()` eram documentados como sem `await`, mas o código real usa `await` em ambos
- `continuePayment` era mostrado condicional em `sdk_action_required` — código real chama sempre
- `yunoPaymentResult` era mostrado como `yunoPaymentResult(data)` com `data.status` — código real recebe `status` como string direta
- `yunoCreatePayment` sem o segundo parâmetro `tokenWithInformation` em vários lugares
- `account_id` ausente nos requests de `/v1/checkout/sessions` e `/v1/payments` no `steps.json`
- Botão "Próximo" avançava o step diretamente — não passava por Request → Response

### Adjustments applied
1. **Step 1**: `document` (CPF) + `phone` adicionados a request_curl e response_body em `steps.json` e walkthrough Invisalign
2. **Content rule #2 corrigida**: `Yuno.initialize()` IS async (await). `startCheckout()` IS async (await). Documentado em SKILL.md e SDK_LITE_IMPLEMENTATION.md
3. **Content rule nova**: `startCheckout` chamado UMA VEZ por sessão — nunca rechamar por método
4. **Content rule nova**: `continuePayment` chamado SEMPRE após POST 2xx — não condicional
5. **Content rule nova**: `yunoPaymentResult(status)` — status é STRING direta, não objeto
6. **`yunoCreatePayment` assinatura**: `(oneTimeToken, tokenWithInformation)` em todos os lugares
7. **Step 6 response**: mostra OTT (UUID v4) + estrutura completa do `tokenWithInformation`
8. **Step 7 request**: `account_id` adicionado ao body em `steps.json`
9. **Step 8 requestCode**: removida verificação condicional de `sdk_action_required`; `continuePayment` sempre chamado
10. **Step 10**: `yunoPaymentResult(status)` com status string; response mostra string direta, não objeto
11. **Navegação walkthrough**: botão "Próximo" agora faz Request → Response → próximo passo. Implementado `updateNextBtn()` pattern

### Files updated
- `data/steps.json` — fonte canônica para novas demos
- `SKILL.md` — content rules reescritas (era regra #2, virou regras #1-#20)
- `memory/demos/SDK_LITE_IMPLEMENTATION.md` — guia canônico atualizado
- `DEMOS/Invisalign/public/index.html` — walkthrough steps 8 e 10 corrigidos + step 1 CPF

### Status
- [x] Todos os ajustes aplicados em 2026-05-26

---

## Template for future adjustments

```
## YYYY-MM-DD · Test #N (Merchant) — feedback

### Pain points observed
- ...

### Adjustments to apply
1. **Step X — ...**

### Status
- [ ] Adjustment #N — pending / applied YYYY-MM-DD
```

---

# 🟢 v1 closed — 2026-05-22

## Summary of what shipped

**Two reference templates:**
- `reference/cinepolis-index.html` — mobile, 3 phones, dark theme (validated through 30+ Cinépolis commits)
- `reference/renner-web-index.html` — web, 3 country tabs, light theme, 3-col Renner-style checkout (built through 7 iterations with real Renner screenshots)
- `reference/renner-web-VISUAL_BRIEF-example.md` — worked example of visual extraction

**Data files:**
- `data/steps.json` — 10 canonical steps, validated against context7 SDK docs
- `data/payment-methods.json` — 19 methods (incl. ABITAB added in v1)
- `data/countries.json` — 9 countries (incl. UY added in v1)

**Core directives consolidated in `SKILL.md`:**
1. **Pixel fidelity** — act as expert front-end designer, replicate merchant UI exactly. No "inspired by." Read every screenshot via multimodal Read.
2. **Iterative flow** — `FINALIZAR PEDIDO` triggers spinner → 3DS / PIX QR / success overlay simulating Yuno SDK Lite.
3. **Solutions-only recommendations** — never expose merchant pain points. Frame as positive Yuno capabilities. Pain points are research input, never displayed.
4. **Responsive 4 breakpoints** (1280 / 1100 / 900 / 640) with mandatory CSS hygiene: `overflow-x: hidden` on body, `minmax(0, 1fr)` for grids, `min-width: 0` on children.

**Proportion rule** (added v1): in 3-col checkout layouts, content column ≥ ~50% of width. Recap and methods columns use tight `minmax()`.

## Lessons learned (consolidated)

| # | Lesson | Where applied |
|---|---|---|
| 1 | Ask platform (web/mobile) FIRST | SKILL.md Step 0a |
| 2 | Visual references mandatory — without them, demo = Cinépolis with name swapped | SKILL.md Step 0b |
| 3 | Screenshot of PAYMENT STEP specifically (not cart, not identification) | SKILL.md Step 0b |
| 4 | Per-method screenshots needed for fidelity (Renner needed 7) | SKILL.md Step 0b |
| 5 | Validation gate before generation: SDK signatures via context7 | SKILL.md Step 1 |
| 6 | Solutions-only framing, no pain exposure | Directive #3 |
| 7 | Iterative flow is mandatory (not static mockup) | Directive #2 |
| 8 | Responsive across 4 breakpoints, with overflow-x safety net | Directive #4 |
| 9 | 3-col content column ≥ 50% width | Directive #4 proportion rule |

## What's next (when v2 happens)
- Web template currently single-merchant (Renner-shaped). Future merchants with different web checkout layouts may need their own reference variant.
- Walkthrough light-theme styling could be extracted into a snippet so web demos don't have to clone Cinépolis dark walkthrough.
- `simulateCheckout()` function only handles the BR country — AR/UY currently don't trigger overlays (no impact on demo storytelling but worth adding for completeness).

---

# 🟡 v1.1 — 2026-05-22 (post-v1 patch)

User clarifications received after v1 close:

### 1. Pain points must be COLLECTED INTERACTIVELY
Previously `merchant_pain_points` was listed as a required input but the workflow didn't explicitly tell Claude to ASK the user about them. Result: Claude might guess or skip the discovery step.

**Fix:** added a dedicated **Step 0c — Pain points discovery** in `SKILL.md`. Uses `AskUserQuestion` with a multi-select of common payment pain categories (mono-acquirência, slow APM rollout, legacy PIX UX, rigid 3DS, low approval rate, missing local methods, poor observability, PCI scope cost). User picks the relevant ones OR pastes free text.

The other input fields renumbered to Step 0d.

### 2. Recommendations MUST be grounded in Yuno docs (no invention)
Previously the recommendations were drafted from a starter matrix without explicit verification. Risk: Claude could invent or misrepresent a Yuno capability.

**Fix:** added a **Critical sourcing rule** to Directive #3:
- Every card MUST be backed by an actual `mcp__plugin_yuno_context7__query-docs` result fetched before rendering.
- Card text uses the doc's own terminology (no creative paraphrasing).
- Cite a real doc URL — never link to a doc that wasn't verified.
- If a capability isn't in docs, drop it and pick another.

Added `doc_excerpt` to the pain-points config schema so the source text is preserved alongside the URL.

### Status
- [x] Step 0c added (interactive pain-points discovery with AskUserQuestion)
- [x] Directive #3 strengthened with sourcing rule + per-card verification process
- [x] Pain matrix in Step 0c re-framed as starting candidates, not approved list — every entry must be verified via context7 before rendering

### What didn't change from v1
- 4 directives still in place
- 2 references (cinepolis-index, renner-web-index) unchanged
- Data files unchanged
- Responsive breakpoints unchanged
