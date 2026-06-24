/**
 * Cinepolis Go — Yuno SDK Lite Integration
 * Reference file for the development team
 */

// 1. Load the SDK via a script tag in the HTML:
//    <script src="https://sdk-web.y.uno/v1/static/js/main.min.js"></script>

// NOTE: Yuno.initialize, startCheckout and mountCheckoutLite are all async — always await.
// This file is written as if inside an async context (top-level await).
//
// ⚠️  For a *live* build, also follow reference/LIVE-SDK-INTEGRATION-NOTES.md (validated in a
//     real browser). Key gotchas it covers: top-level `elementSelector` is required; never
//     reparent #yuno-payment-form; ONE startCheckout per session; do NOT pass a custom
//     `card.styles` (breaks the first method switch); render methods from GET /payment-methods.

// ── Initialization ────────────────────────────────────────────────────────────
const yuno = await Yuno.initialize(PUBLIC_API_KEY);

// ── Configure the checkout BEFORE mounting (call ONCE per session) ────────────
await yuno.startCheckout({
  checkoutSession,              // obtained from the Cinepolis backend
  elementSelector: '#yuno-payment-form',  // REQUIRED top-level selector (SDK throws without it)
  countryCode: 'MX',
  language: 'es',
  showLoading: true,
  showPaymentStatus: false,     // Cinepolis shows its own status screen
  showPayButton: false,         // Cinepolis custom button ("Pagar MXN 844.00")

  renderMode: {
    type: 'element',
    elementSelector: {
      apmForm: '#yuno-payment-form',    // div where the method list is rendered
      actionForm: '#yuno-action-form',  // div for action forms (OTP, redirect)
    },
  },

  card: {
    type: 'extends',            // form expanded inline (not a step)
    cardSaveEnable: true,       // allows saving the card for the next purchase
    styles: `
      /* Card iframe customization with Cinepolis colors */
      body { background: #1A1A1A; font-family: -apple-system, sans-serif; }
      .Yuno-input__container { background: #242424; border-color: #2E2E2E; border-radius: 12px; }
      .Yuno-input__container:focus-within { border-color: #E30613; }
      .Yuno-input__label { color: #8A8A8A; }
      .Yuno-input__element { color: #FFFFFF; }
      .Yuno-button { background: #E30613; border-radius: 16px; font-weight: 700; }
    `,
  },

  // Main callback: called after the One Time Token is generated.
  // TWO params: oneTimeToken (→ backend) and tokenWithInformation (card brand/last4, method type).
  async yunoCreatePayment(oneTimeToken, tokenWithInformation) {
    try {
      const paymentMethodType = tokenWithInformation?.payment_method_type
        || tokenWithInformation?.paymentMethodType
        || 'CARD';

      // Call the Cinepolis backend to create the payment in Yuno.
      // The backend puts the OTT in payment_method.token (never checkout.one_time_token).
      const result = await fetch('/api/payments/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          oneTimeToken,
          checkoutSession,
          paymentMethodType,
          amount: 844_00,           // cents
          currency: 'MXN',
          orderId: currentOrderId,
        }),
      }).then(r => r.json());

      // Call continuePayment ALWAYS after the POST /v1/payments succeeds (2xx) —
      // never gate it on sdk_action_required. The SDK decides internally whether an
      // extra action (3DS, redirect, OTP) is needed and renders it in #yuno-action-form.
      yuno.continuePayment({ showPaymentStatus: false });

    } catch (err) {
      console.error('[Cinepolis] Error creating payment', err);
      showErrorToast('Could not process the payment. Please try again.');
    }
  },

  // Called when the user selects a payment method
  yunoPaymentMethodSelected(data) {
    console.log('[Cinepolis] Selected method:', data.paymentMethodType);
    // Enable/disable the "Pay" button as needed
    updatePayButton(data.paymentMethodType !== null);
  },

  // Final status callback.
  // SDK enum: READY_TO_PAY | CREATED | SUCCEEDED | REJECTED | CANCELLED | ERROR | DECLINED | PENDING
  yunoPaymentResult(status) {
    // SDK passes status as a STRING directly (not an object)
    if (status === 'SUCCEEDED') {
      router.push('/confirmacao');
    } else if (status === 'REJECTED' || status === 'DECLINED' || status === 'ERROR' || status === 'CANCELLED') {
      showErrorModal(status);
    }
  },

  onLoading({ isLoading, type }) {
    if (type === 'ONE_TIME_TOKEN') {
      setPayButtonLoading(isLoading);
    }
  },
});

// ── Wallets use mountExternalButtons (NOT mountCheckoutLite) ─────────────────────
// GOOGLE_PAY / APPLE_PAY render their own buttons. Apple Pay only works over HTTPS —
// detect with location.protocol (never window.isSecureContext).
const walletMethods = enabledMethods.filter(m => m === 'GOOGLE_PAY' || m === 'APPLE_PAY');
if (walletMethods.length) {
  await yuno.mountExternalButtons(
    walletMethods.map(type => ({
      paymentMethodType: type,
      elementSelector: `#wallet-${type}`,
      disabled: type === 'APPLE_PAY' && location.protocol !== 'https:',
    }))
  );
}

// ── Mount the lite component in the #yuno-payment-form div ───────────────────────
// Always async, always pass paymentMethodType. Re-call only mountCheckoutLite on
// method change — do NOT call startCheckout again.
await yuno.mountCheckoutLite({
  paymentMethodType: 'CARD',    // opens directly in the card form
  // vaultedToken: 'xxx',       // pass when the user has a saved card
});

// ── Trigger for the custom "Pagar MXN 844.00" button ─────────────────────────
document.getElementById('btn-pay').addEventListener('click', () => {
  yuno.submitOneTimeTokenForm();
  // The SDK will call yunoCreatePayment() with the generated token
});

// ── Reset between simulated payments ("continue shopping") ───────────────────
// Unmount wallet buttons so they don't stack across runs, then start a fresh session.
function resetCheckout() {
  try { yuno.unmountAllExternalButtons(); } catch (e) {}
}
