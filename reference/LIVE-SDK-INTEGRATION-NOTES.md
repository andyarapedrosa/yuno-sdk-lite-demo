# Live SDK Lite Integration — Validated Notes (HostGator build)

Hard-won rules for wiring the **real** Yuno SDK Lite flow in a generated demo. Every item
here was reproduced and fixed against a running SDK in headless Chrome (Chrome DevTools
Protocol), not just read from docs. Apply these when generating `public/index.html`.

> TL;DR of the bugs a naive "live" wiring hits (all fixed below):
> 1. `startCheckout` throws **`elementSelector=undefined is not valid`** — needs a top-level `elementSelector`.
> 2. Reparenting `#yuno-payment-form` → **`Window closed for postrobot_method before ack`**.
> 3. Re-`Yuno.initialize()` per method → SDK global state breaks (Boleto/PIX start failing).
> 4. A custom **`card.styles`** string → the first method switch *away from CARD* renders the SDK's **"Opa, algo deu errado"** screen.
> 5. First 1–2 mounts after `startCheckout` can fail on a "cold" SDK bridge.
> 6. Method list hardcoded → shows methods the account doesn't actually have.

---

## 1. `startCheckout` — required top-level `elementSelector`

The SDK validates a **top-level** `elementSelector` *in addition to* `renderMode.elementSelector`.
Omitting it throws `elementSelector=undefined is not valid`.

```js
await yuno.startCheckout({
  checkoutSession,
  elementSelector: '#yuno-payment-form',          // ← REQUIRED (top level), not only in renderMode
  countryCode: 'BR',
  language: 'pt',
  showLoading: false,                              // see rule 4
  showPaymentStatus: false,                        // merchant shows its own status screen
  showPayButton: false,                            // merchant uses its own CTA
  renderMode: {
    type: 'element',
    elementSelector: { apmForm: '#yuno-payment-form', actionForm: '#yuno-action-form' },
  },
  card: { type: 'extends', cardSaveEnable: false },// see rule 4 — NO custom `styles`
  async yunoCreatePayment(ott, info) { /* POST /api/pay → yuno.continuePayment({showPaymentStatus:false}) */ },
  yunoPaymentResult(status) { /* status is a STRING */ },
})
```

## 2. `#yuno-payment-form` is a SINGLE, FIXED node — never reparent it

Mount the method rows as plain selectors and keep **one** `#yuno-payment-form` in a fixed
place. Moving that node in the DOM (e.g. `appendChild` into the selected method's body) tears
down the SDK iframe and throws **`Window closed for postrobot_method before ack`**. The
merchant's per-method chrome (card art, PIX info box) is separate static HTML that you show/hide;
only the SDK mount node stays put.

## 3. ONE `startCheckout` per session — never re-initialize per method

`Yuno.initialize()` + `startCheckout()` run **once** at boot. Switch methods with
`mountCheckoutLite({ paymentMethodType })` only. Calling `Yuno.initialize()` again per method
(to "get a clean instance") corrupts the SDK's global state — other methods start failing.

## 4. Do NOT pass a custom `card.styles` — it destabilizes CARD teardown

This was the root cause of "switching doesn't work". With a custom `card.styles` string (and
`cardSaveEnable:true` / `showLoading:true`), the **first switch away from CARD** renders the
SDK's **"Opa, algo deu errado"** error screen. Matching the validated Invisalign config fixes it:

```js
showLoading: false,
card: { type: 'extends', cardSaveEnable: false },   // no `styles`
```

Trade-off: the card iframe uses Yuno's default styling (you lose custom input theming). Keep the
rest of the checkout merchant-branded. If branding the card iframe is required, treat it as
experimental and re-validate switching in a browser — minimal color-only styles *may* be safe.

## 5. Warm up the SDK + self-heal the first mounts

The first 1–2 `mountCheckoutLite()` calls right after `startCheckout` can fail on a cold SDK
bridge. Two mitigations (use both):

- **Warm-up**: mount an external wallet button into a hidden slot (this is the priming the
  Invisalign demo gets for free from its wallets):
  ```html
  <div id="yuno-warmup" style="position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden"></div>
  ```
  ```js
  try { await yuno.mountExternalButtons([{ paymentMethodType:'APPLE_PAY', elementSelector:'#yuno-warmup' }]); } catch(e){}
  ```
- **Self-heal retry**: after each `mountCheckoutLite`, poll the form; if it shows the error
  screen, clear and re-mount (a few attempts):
  ```js
  async function mountWithRetry(type) {
    for (var i = 0; i < 6; i++) {
      await yuno.mountCheckoutLite({ paymentMethodType: type });
      if (await mountRendered(2000)) return true;          // iframe present OR "Insira…"/"titular"/"Gerar"
      document.getElementById('yuno-payment-form').innerHTML = '';
      await new Promise(r => setTimeout(r, 300));
    }
    return false;
  }
  ```

## 6. Render methods from GET /payment-methods (only what's enabled)

Do **not** hardcode the method list. Fetch `GET /v1/checkout/sessions/{session}/payment-methods`
(direct array — `Array.isArray`), then render only the returned types you have styling for
(keyed by Yuno `payment_method_type`). This drops methods the account doesn't have (e.g. PayPal)
and surfaces ones it does (e.g. MODO). Wallets (APPLE_PAY/GOOGLE_PAY) require HTTPS — render them
as production-only rows on `http://localhost`. This mirrors the Invisalign demo.

## 7. Layout must scroll — checkout in normal flow, not `position:absolute`

If the checkout/modal is `position:absolute; inset:0`, its lower half (incl. the pay button) is
outside the document flow and **unreachable** — looks "broken". Keep the checkout in normal flow
so the page scrolls to the CTA. Use an absolute backdrop for any "dimmed dashboard" effect.

## 8. Keep the demo console clean

- **`Permissions-Policy: unload=*`** response header — the SDK iframes register `unload`
  handlers; without this Chrome floods the console with "unload is not allowed" violations on
  every re-mount. (Can't fully eliminate — some come from Yuno's cross-origin iframes.)
- **Benign-noise filter** (a `window 'error'` + `console.error` wrapper) for confirmed non-bugs:
  `postrobot_method before ack`, `multiple calls to tags.js`, `removeChild`, and the
  browser-extension artifact `__chromium_devtools_metrics_reporter` (this last one is injected by
  a Chrome extension — absent from our code AND the Yuno SDK bundle; present in some users' Chrome
  and floods via the SDK's `fp.js` timer). **Always present demos from a clean profile / incognito.**

## 9. Sandbox test cards (so the demo reaches SUCCEEDED, not DECLINED)

Approval card: **`4111 1111 1111 1111`**, any future expiry (e.g. `10/26`), CVV `456` (or `123`).
Other numbers return DECLINED. Complete any 3DS challenge rendered in `#yuno-action-form`.
(Source: docs.y.uno/reference/cards.)

---

### Boot sequence (the validated order)

```
POST /api/session  →  Yuno.initialize(pub)  →  startCheckout(config)        // once
  →  GET /api/payment-methods  →  renderMethods(enabledTypes)                 // dynamic
  →  mountExternalButtons(APPLE_PAY → hidden warm-up slot)                    // prime bridge
  →  selectMethod(firstEnabled)                                              // mountWithRetry
```

Per method switch: `selectMethod(type)` → `mountWithRetry(type)` (direct `mountCheckoutLite`,
no unmountSdk, no re-startCheckout). CTA → `submitOneTimeTokenForm()` →
`yunoCreatePayment(ott)` → `POST /api/pay` → `continuePayment({showPaymentStatus:false})` →
`yunoPaymentResult(status)` renders the merchant's success screen.
