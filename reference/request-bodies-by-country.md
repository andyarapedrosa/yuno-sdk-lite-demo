# Request bodies by country

_Auto-generated reference. Illustrative, country-resolved bodies for the canonical 8-step SDK Lite walkthrough. Keys are masked (`pk_sandbox_...` / `sk_sandbox_...`); `account_id` is an illustrative sandbox value. Test customers are fake values with locally-formatted documents (BR uses the known sandbox customer). The `document` object is omitted for markets with no `default_document_type` (e.g. US)._


---

## 🇲🇽 MX — México  ·  lang `es` · MXN · issuer BBVA · doc `CURP`

Test customer: **Sofía Hernández** · sofia.hernandez@example.mx · doc `HEGS900514MDFRRF09` · phone +52 5555550182 · representative method `CARD`


**Step 1 — Create Customer** (`POST` · `/v1/customers`)

```bash
curl --request POST \
  --url https://api-sandbox.y.uno/v1/customers \
  --header 'Content-Type: application/json' \
  --header 'public-api-key: pk_sandbox_...' \
  --header 'private-secret-key: sk_sandbox_...' \
  --data '{
    "merchant_customer_id": "mx-sofía-hernández",
    "first_name": "Sofía",
    "last_name": "Hernández",
    "email": "sofia.hernandez@example.mx",
    "country": "MX",
    "document": {
      "document_type": "CURP",
      "document_number": "HEGS900514MDFRRF09"
    },
    "phone": {
      "country_code": "52",
      "number": "5555550182"
    }
  }'
```

```json
{
  "id": "9f2c1ab4-7d3e-4c10-8a55-6b2e0f9d1c34",
  "merchant_customer_id": "mx-sofía-hernández",
  "first_name": "Sofía",
  "last_name": "Hernández",
  "email": "sofia.hernandez@example.mx",
  "country": "MX",
  "document": {
    "document_type": "CURP",
    "document_number": "HEGS900514MDFRRF09"
  },
  "phone": {
    "country_code": "52",
    "number": "5555550182"
  },
  "created_at": "2026-06-23T14:02:11.203Z"
}
```

**Step 2 — Create Checkout Session** (`POST` · `/v1/checkout/sessions`)

```bash
curl --request POST \
  --url https://api-sandbox.y.uno/v1/checkout/sessions \
  --header 'Content-Type: application/json' \
  --header 'public-api-key: pk_sandbox_...' \
  --header 'private-secret-key: sk_sandbox_...' \
  --data '{
    "merchant_order_id": "MX-20260623-5521",
    "payment_description": "Demo Product",
    "country": "MX",
    "amount": {
      "currency": "MXN",
      "value": 44800
    },
    "customer_id": "9f2c1ab4-7d3e-4c10-8a55-6b2e0f9d1c34",
    "account_id": "acct_sandbox_mx_demo"
  }'
```

```json
{
  "checkout_session": "cs_aZ8x...Qw",
  "status": "CREATED",
  "amount": {
    "currency": "MXN",
    "value": 44800
  },
  "merchant_order_id": "MX-20260623-5521",
  "expires_at": "2026-06-23T15:02:11.203Z"
}
```

**Step 3 — List Payment Methods** (`GET` · `/v1/checkout/sessions/{checkout_session}/payment-methods`)

```bash
curl --request GET \
  --url "https://api-sandbox.y.uno/v1/checkout/sessions/cs_aZ8x...Qw/payment-methods" \
  --header 'public-api-key: pk_sandbox_...' \
  --header 'private-secret-key: sk_sandbox_...'
```

```json
// Response is a direct array, not wrapped in a key. Use Array.isArray(data) to handle it.
[
  { "payment_method_type": "CARD",          "name": "Cartão de crédito", "category": "CARD" },
  { "payment_method_type": "PIX",           "name": "PIX",               "category": "BANK_TRANSFER" },
  { "payment_method_type": "BOLETO",        "name": "Boleto Bancário",   "category": "CASH" },
  { "payment_method_type": "GOOGLE_PAY",    "name": "Google Pay",        "category": "WALLET" },
  { "payment_method_type": "APPLE_PAY",     "name": "Apple Pay",         "category": "WALLET" }
  // ... other methods returned by Yuno based on account config
]
```

**Step 4 — SDK Lite Integration** (`SDK` · `Yuno.initialize() · startCheckout() · mountCheckoutLite() · submitOneTimeTokenForm()`)

```json
// 1) mountCheckoutLite({ paymentMethodType }) resolves
//    when the method form is ready in #yuno-payment-form

// 2) On pay click, submitOneTimeTokenForm() fires
//    the yunoCreatePayment(oneTimeToken, tokenWithInformation) callback:

// oneTimeToken — opaque single-use UUID v4 (NOT a JWT):
"9f8e7d6c-5b4a-4321-9c8d-1a2b3c4d5e6f"

// tokenWithInformation — optional card metadata:
// { brand: "VISA", last4: "1111", type: "CARD" }

// Valid for ONE call to POST /v1/payments
```

**Step 5 — Create Payment** (`POST` · `/v1/payments`)

```bash
curl --request POST \
  --url https://api-sandbox.y.uno/v1/payments \
  --header 'Content-Type: application/json' \
  --header 'X-Idempotency-Key: idem-7Kd2mWqL9xR3' \
  --header 'public-api-key: pk_sandbox_...' \
  --header 'private-secret-key: sk_sandbox_...' \
  --data '{
    "account_id": "acct_sandbox_mx_demo",
    "merchant_order_id": "MX-20260623-5521",
    "country": "MX",
    "description": "Demo Product",
    "amount": {
      "currency": "MXN",
      "value": 44800
    },
    "customer_payer": {
      "id": "9f2c1ab4-7d3e-4c10-8a55-6b2e0f9d1c34"
    },
    "checkout": {
      "session": "cs_aZ8x...Qw"
    },
    "workflow": "SDK_CHECKOUT",
    "payment_method": {
      "type": "CARD",
      "token": "<oneTimeToken>"
    }
  }'
```

```json
{
  "id": "pay_7Kd2mWqL9xR3",
  "status": "PENDING",
  "merchant_order_id": "MX-20260623-5521",
  "country": "MX",
  "amount": {
    "currency": "MXN",
    "value": 44800
  },
  "checkout": {
    "session": "cs_aZ8x...Qw",
    "sdk_action_required": true
  },
  "created_at": "2026-06-23T14:02:11.203Z"
}
```

**Step 6 — Continue Payment Flow with SDK** (`SDK` · `yunoInstance.continuePayment({ showPaymentStatus: false })`)

```json
// SDK event when 3DS challenge is rendered in #yuno-action-form:
{
  "event": "ACTION_REQUIRED",
  "actionType": "THREE_D_SECURE",
  "challengeType": "CHALLENGE",
  "renderedIn": "#yuno-action-form",
  "threeDSVersion": "2.2.0"
}

// SDK event after user completes OTP at the issuing bank:
{
  "event": "ACTION_COMPLETED",
  "actionType": "THREE_D_SECURE",
  "result": "SUCCESS"
}

// → SDK fires yunoPaymentResult(status) with final status (Step 8)
```

**Step 7 — 3DS Challenge at the Issuing Bank** (`SDK` · `#yuno-action-form ← 3DS iframe injected by SDK (after yunoInstance.continuePayment())`)

```json
{
  "eci": "05",
  "authenticated": true,
  "authentication_value": "AAIBBEVEcQAAAAAAAAAAAAAAAAA=",
  "xid": "MDAwMDAwMDAwMDAxMjM0NTY3ODk=",
  "ds_transaction_id": "97267598-FAE6-48F2-8083-C23433CBEFD4"
}
```

**Step 8 — Show Payment Result** (`CB` · `yunoPaymentResult(status) + POST webhook`)

```json
// yunoPaymentResult(status) — status is a STRING directly:
"SUCCEEDED"

// (NOT an object — compare: status === 'SUCCEEDED', not status.status)

// Webhook server-to-server (POST to merchant backend):
{
  "id": "pay_7Kd2mWqL9xR3",
  "status": "SUCCEEDED",
  "sub_status": "APPROVED",
  "merchant_order_id": "MX-20260623-5521",
  "amount": { "currency": "MXN", "value": 44800 },
  "payment_method": {
    "type": "CARD",
    "payment_method_detail": {
      "card": {
        "card_data": {
          "brand": "VISA",
          "last_four_digits": "4242",
          "holder_name": "SOFÍA HERNÁNDEZ"
        }
      }
    }
  },
  "created_at": "2026-06-23T14:02:11.203Z",
  "updated_at": "2026-06-23T14:02:14.203Z"
}
```

---

## 🇮🇳 IN — India  ·  lang `en` · INR · issuer UPI · doc `PAN`

Test customer: **Aarav Sharma** · aarav.sharma@example.in · doc `ABCDE1234F` · phone +91 9810050182 · representative method `UPI`


**Step 1 — Create Customer** (`POST` · `/v1/customers`)

```bash
curl --request POST \
  --url https://api-sandbox.y.uno/v1/customers \
  --header 'Content-Type: application/json' \
  --header 'public-api-key: pk_sandbox_...' \
  --header 'private-secret-key: sk_sandbox_...' \
  --data '{
    "merchant_customer_id": "in-aarav-sharma",
    "first_name": "Aarav",
    "last_name": "Sharma",
    "email": "aarav.sharma@example.in",
    "country": "IN",
    "document": {
      "document_type": "PAN",
      "document_number": "ABCDE1234F"
    },
    "phone": {
      "country_code": "91",
      "number": "9810050182"
    }
  }'
```

```json
{
  "id": "9f2c1ab4-7d3e-4c10-8a55-6b2e0f9d1c34",
  "merchant_customer_id": "in-aarav-sharma",
  "first_name": "Aarav",
  "last_name": "Sharma",
  "email": "aarav.sharma@example.in",
  "country": "IN",
  "document": {
    "document_type": "PAN",
    "document_number": "ABCDE1234F"
  },
  "phone": {
    "country_code": "91",
    "number": "9810050182"
  },
  "created_at": "2026-06-23T14:02:11.203Z"
}
```

**Step 2 — Create Checkout Session** (`POST` · `/v1/checkout/sessions`)

```bash
curl --request POST \
  --url https://api-sandbox.y.uno/v1/checkout/sessions \
  --header 'Content-Type: application/json' \
  --header 'public-api-key: pk_sandbox_...' \
  --header 'private-secret-key: sk_sandbox_...' \
  --data '{
    "merchant_order_id": "IN-20260623-5521",
    "payment_description": "Demo Product",
    "country": "IN",
    "amount": {
      "currency": "INR",
      "value": 89900
    },
    "customer_id": "9f2c1ab4-7d3e-4c10-8a55-6b2e0f9d1c34",
    "account_id": "acct_sandbox_in_demo"
  }'
```

```json
{
  "checkout_session": "cs_aZ8x...Qw",
  "status": "CREATED",
  "amount": {
    "currency": "INR",
    "value": 89900
  },
  "merchant_order_id": "IN-20260623-5521",
  "expires_at": "2026-06-23T15:02:11.203Z"
}
```

**Step 3 — List Payment Methods** (`GET` · `/v1/checkout/sessions/{checkout_session}/payment-methods`)

```bash
curl --request GET \
  --url "https://api-sandbox.y.uno/v1/checkout/sessions/cs_aZ8x...Qw/payment-methods" \
  --header 'public-api-key: pk_sandbox_...' \
  --header 'private-secret-key: sk_sandbox_...'
```

```json
// Response is a direct array, not wrapped in a key. Use Array.isArray(data) to handle it.
[
  { "payment_method_type": "CARD",          "name": "Cartão de crédito", "category": "CARD" },
  { "payment_method_type": "PIX",           "name": "PIX",               "category": "BANK_TRANSFER" },
  { "payment_method_type": "BOLETO",        "name": "Boleto Bancário",   "category": "CASH" },
  { "payment_method_type": "GOOGLE_PAY",    "name": "Google Pay",        "category": "WALLET" },
  { "payment_method_type": "APPLE_PAY",     "name": "Apple Pay",         "category": "WALLET" }
  // ... other methods returned by Yuno based on account config
]
```

**Step 4 — SDK Lite Integration** (`SDK` · `Yuno.initialize() · startCheckout() · mountCheckoutLite() · submitOneTimeTokenForm()`)

```json
// 1) mountCheckoutLite({ paymentMethodType }) resolves
//    when the method form is ready in #yuno-payment-form

// 2) On pay click, submitOneTimeTokenForm() fires
//    the yunoCreatePayment(oneTimeToken, tokenWithInformation) callback:

// oneTimeToken — opaque single-use UUID v4 (NOT a JWT):
"9f8e7d6c-5b4a-4321-9c8d-1a2b3c4d5e6f"

// tokenWithInformation — optional card metadata:
// { brand: "VISA", last4: "1111", type: "CARD" }

// Valid for ONE call to POST /v1/payments
```

**Step 5 — Create Payment** (`POST` · `/v1/payments`)

```bash
curl --request POST \
  --url https://api-sandbox.y.uno/v1/payments \
  --header 'Content-Type: application/json' \
  --header 'X-Idempotency-Key: idem-7Kd2mWqL9xR3' \
  --header 'public-api-key: pk_sandbox_...' \
  --header 'private-secret-key: sk_sandbox_...' \
  --data '{
    "account_id": "acct_sandbox_in_demo",
    "merchant_order_id": "IN-20260623-5521",
    "country": "IN",
    "description": "Demo Product",
    "amount": {
      "currency": "INR",
      "value": 89900
    },
    "customer_payer": {
      "id": "9f2c1ab4-7d3e-4c10-8a55-6b2e0f9d1c34"
    },
    "checkout": {
      "session": "cs_aZ8x...Qw"
    },
    "workflow": "SDK_CHECKOUT",
    "payment_method": {
      "type": "UPI",
      "token": "<oneTimeToken>"
    }
  }'
```

```json
{
  "id": "pay_7Kd2mWqL9xR3",
  "status": "PENDING",
  "merchant_order_id": "IN-20260623-5521",
  "country": "IN",
  "amount": {
    "currency": "INR",
    "value": 89900
  },
  "checkout": {
    "session": "cs_aZ8x...Qw",
    "sdk_action_required": true
  },
  "created_at": "2026-06-23T14:02:11.203Z"
}
```

**Step 6 — Continue Payment Flow with SDK** (`SDK` · `yunoInstance.continuePayment({ showPaymentStatus: false })`)

```json
// SDK event when 3DS challenge is rendered in #yuno-action-form:
{
  "event": "ACTION_REQUIRED",
  "actionType": "THREE_D_SECURE",
  "challengeType": "CHALLENGE",
  "renderedIn": "#yuno-action-form",
  "threeDSVersion": "2.2.0"
}

// SDK event after user completes OTP at the issuing bank:
{
  "event": "ACTION_COMPLETED",
  "actionType": "THREE_D_SECURE",
  "result": "SUCCESS"
}

// → SDK fires yunoPaymentResult(status) with final status (Step 8)
```

**Step 7 — 3DS Challenge at the Issuing Bank** (`SDK` · `#yuno-action-form ← 3DS iframe injected by SDK (after yunoInstance.continuePayment())`)

```json
{
  "eci": "05",
  "authenticated": true,
  "authentication_value": "AAIBBEVEcQAAAAAAAAAAAAAAAAA=",
  "xid": "MDAwMDAwMDAwMDAxMjM0NTY3ODk=",
  "ds_transaction_id": "97267598-FAE6-48F2-8083-C23433CBEFD4"
}
```

**Step 8 — Show Payment Result** (`CB` · `yunoPaymentResult(status) + POST webhook`)

```json
// yunoPaymentResult(status) — status is a STRING directly:
"SUCCEEDED"

// (NOT an object — compare: status === 'SUCCEEDED', not status.status)

// Webhook server-to-server (POST to merchant backend):
{
  "id": "pay_7Kd2mWqL9xR3",
  "status": "SUCCEEDED",
  "sub_status": "APPROVED",
  "merchant_order_id": "IN-20260623-5521",
  "amount": { "currency": "INR", "value": 89900 },
  "payment_method": {
    "type": "UPI",
    "payment_method_detail": {
      "card": {
        "card_data": {
          "brand": "VISA",
          "last_four_digits": "4242",
          "holder_name": "AARAV SHARMA"
        }
      }
    }
  },
  "created_at": "2026-06-23T14:02:11.203Z",
  "updated_at": "2026-06-23T14:02:14.203Z"
}
```

---

## 🇪🇸 ES — España  ·  lang `es` · EUR · issuer Santander · doc `NIF`

Test customer: **Lucía García** · lucia.garcia@example.es · doc `12345678Z` · phone +34 612345678 · representative method `BIZUM`


**Step 1 — Create Customer** (`POST` · `/v1/customers`)

```bash
curl --request POST \
  --url https://api-sandbox.y.uno/v1/customers \
  --header 'Content-Type: application/json' \
  --header 'public-api-key: pk_sandbox_...' \
  --header 'private-secret-key: sk_sandbox_...' \
  --data '{
    "merchant_customer_id": "es-lucía-garcía",
    "first_name": "Lucía",
    "last_name": "García",
    "email": "lucia.garcia@example.es",
    "country": "ES",
    "document": {
      "document_type": "NIF",
      "document_number": "12345678Z"
    },
    "phone": {
      "country_code": "34",
      "number": "612345678"
    }
  }'
```

```json
{
  "id": "9f2c1ab4-7d3e-4c10-8a55-6b2e0f9d1c34",
  "merchant_customer_id": "es-lucía-garcía",
  "first_name": "Lucía",
  "last_name": "García",
  "email": "lucia.garcia@example.es",
  "country": "ES",
  "document": {
    "document_type": "NIF",
    "document_number": "12345678Z"
  },
  "phone": {
    "country_code": "34",
    "number": "612345678"
  },
  "created_at": "2026-06-23T14:02:11.203Z"
}
```

**Step 2 — Create Checkout Session** (`POST` · `/v1/checkout/sessions`)

```bash
curl --request POST \
  --url https://api-sandbox.y.uno/v1/checkout/sessions \
  --header 'Content-Type: application/json' \
  --header 'public-api-key: pk_sandbox_...' \
  --header 'private-secret-key: sk_sandbox_...' \
  --data '{
    "merchant_order_id": "ES-20260623-5521",
    "payment_description": "Demo Product",
    "country": "ES",
    "amount": {
      "currency": "EUR",
      "value": 4250
    },
    "customer_id": "9f2c1ab4-7d3e-4c10-8a55-6b2e0f9d1c34",
    "account_id": "acct_sandbox_es_demo"
  }'
```

```json
{
  "checkout_session": "cs_aZ8x...Qw",
  "status": "CREATED",
  "amount": {
    "currency": "EUR",
    "value": 4250
  },
  "merchant_order_id": "ES-20260623-5521",
  "expires_at": "2026-06-23T15:02:11.203Z"
}
```

**Step 3 — List Payment Methods** (`GET` · `/v1/checkout/sessions/{checkout_session}/payment-methods`)

```bash
curl --request GET \
  --url "https://api-sandbox.y.uno/v1/checkout/sessions/cs_aZ8x...Qw/payment-methods" \
  --header 'public-api-key: pk_sandbox_...' \
  --header 'private-secret-key: sk_sandbox_...'
```

```json
// Response is a direct array, not wrapped in a key. Use Array.isArray(data) to handle it.
[
  { "payment_method_type": "CARD",          "name": "Cartão de crédito", "category": "CARD" },
  { "payment_method_type": "PIX",           "name": "PIX",               "category": "BANK_TRANSFER" },
  { "payment_method_type": "BOLETO",        "name": "Boleto Bancário",   "category": "CASH" },
  { "payment_method_type": "GOOGLE_PAY",    "name": "Google Pay",        "category": "WALLET" },
  { "payment_method_type": "APPLE_PAY",     "name": "Apple Pay",         "category": "WALLET" }
  // ... other methods returned by Yuno based on account config
]
```

**Step 4 — SDK Lite Integration** (`SDK` · `Yuno.initialize() · startCheckout() · mountCheckoutLite() · submitOneTimeTokenForm()`)

```json
// 1) mountCheckoutLite({ paymentMethodType }) resolves
//    when the method form is ready in #yuno-payment-form

// 2) On pay click, submitOneTimeTokenForm() fires
//    the yunoCreatePayment(oneTimeToken, tokenWithInformation) callback:

// oneTimeToken — opaque single-use UUID v4 (NOT a JWT):
"9f8e7d6c-5b4a-4321-9c8d-1a2b3c4d5e6f"

// tokenWithInformation — optional card metadata:
// { brand: "VISA", last4: "1111", type: "CARD" }

// Valid for ONE call to POST /v1/payments
```

**Step 5 — Create Payment** (`POST` · `/v1/payments`)

```bash
curl --request POST \
  --url https://api-sandbox.y.uno/v1/payments \
  --header 'Content-Type: application/json' \
  --header 'X-Idempotency-Key: idem-7Kd2mWqL9xR3' \
  --header 'public-api-key: pk_sandbox_...' \
  --header 'private-secret-key: sk_sandbox_...' \
  --data '{
    "account_id": "acct_sandbox_es_demo",
    "merchant_order_id": "ES-20260623-5521",
    "country": "ES",
    "description": "Demo Product",
    "amount": {
      "currency": "EUR",
      "value": 4250
    },
    "customer_payer": {
      "id": "9f2c1ab4-7d3e-4c10-8a55-6b2e0f9d1c34"
    },
    "checkout": {
      "session": "cs_aZ8x...Qw"
    },
    "workflow": "SDK_CHECKOUT",
    "payment_method": {
      "type": "BIZUM",
      "token": "<oneTimeToken>"
    }
  }'
```

```json
{
  "id": "pay_7Kd2mWqL9xR3",
  "status": "PENDING",
  "merchant_order_id": "ES-20260623-5521",
  "country": "ES",
  "amount": {
    "currency": "EUR",
    "value": 4250
  },
  "checkout": {
    "session": "cs_aZ8x...Qw",
    "sdk_action_required": true
  },
  "created_at": "2026-06-23T14:02:11.203Z"
}
```

**Step 6 — Continue Payment Flow with SDK** (`SDK` · `yunoInstance.continuePayment({ showPaymentStatus: false })`)

```json
// SDK event when 3DS challenge is rendered in #yuno-action-form:
{
  "event": "ACTION_REQUIRED",
  "actionType": "THREE_D_SECURE",
  "challengeType": "CHALLENGE",
  "renderedIn": "#yuno-action-form",
  "threeDSVersion": "2.2.0"
}

// SDK event after user completes OTP at the issuing bank:
{
  "event": "ACTION_COMPLETED",
  "actionType": "THREE_D_SECURE",
  "result": "SUCCESS"
}

// → SDK fires yunoPaymentResult(status) with final status (Step 8)
```

**Step 7 — 3DS Challenge at the Issuing Bank** (`SDK` · `#yuno-action-form ← 3DS iframe injected by SDK (after yunoInstance.continuePayment())`)

```json
{
  "eci": "05",
  "authenticated": true,
  "authentication_value": "AAIBBEVEcQAAAAAAAAAAAAAAAAA=",
  "xid": "MDAwMDAwMDAwMDAxMjM0NTY3ODk=",
  "ds_transaction_id": "97267598-FAE6-48F2-8083-C23433CBEFD4"
}
```

**Step 8 — Show Payment Result** (`CB` · `yunoPaymentResult(status) + POST webhook`)

```json
// yunoPaymentResult(status) — status is a STRING directly:
"SUCCEEDED"

// (NOT an object — compare: status === 'SUCCEEDED', not status.status)

// Webhook server-to-server (POST to merchant backend):
{
  "id": "pay_7Kd2mWqL9xR3",
  "status": "SUCCEEDED",
  "sub_status": "APPROVED",
  "merchant_order_id": "ES-20260623-5521",
  "amount": { "currency": "EUR", "value": 4250 },
  "payment_method": {
    "type": "BIZUM",
    "payment_method_detail": {
      "card": {
        "card_data": {
          "brand": "VISA",
          "last_four_digits": "4242",
          "holder_name": "LUCÍA GARCÍA"
        }
      }
    }
  },
  "created_at": "2026-06-23T14:02:11.203Z",
  "updated_at": "2026-06-23T14:02:14.203Z"
}
```

---

## 🇧🇷 BR — Brasil  ·  lang `pt` · BRL · issuer Itaú · doc `CPF`

Test customer: **Bruno Oliveira** · bruno.oliveira@yunotest.com · doc `71452516715` · phone +55 11930680044 · representative method `PIX`


**Step 1 — Create Customer** (`POST` · `/v1/customers`)

```bash
curl --request POST \
  --url https://api-sandbox.y.uno/v1/customers \
  --header 'Content-Type: application/json' \
  --header 'public-api-key: pk_sandbox_...' \
  --header 'private-secret-key: sk_sandbox_...' \
  --data '{
    "merchant_customer_id": "br-bruno-oliveira",
    "first_name": "Bruno",
    "last_name": "Oliveira",
    "email": "bruno.oliveira@yunotest.com",
    "country": "BR",
    "document": {
      "document_type": "CPF",
      "document_number": "71452516715"
    },
    "phone": {
      "country_code": "55",
      "number": "11930680044"
    }
  }'
```

```json
{
  "id": "9f2c1ab4-7d3e-4c10-8a55-6b2e0f9d1c34",
  "merchant_customer_id": "br-bruno-oliveira",
  "first_name": "Bruno",
  "last_name": "Oliveira",
  "email": "bruno.oliveira@yunotest.com",
  "country": "BR",
  "document": {
    "document_type": "CPF",
    "document_number": "71452516715"
  },
  "phone": {
    "country_code": "55",
    "number": "11930680044"
  },
  "created_at": "2026-06-23T14:02:11.203Z"
}
```

**Step 2 — Create Checkout Session** (`POST` · `/v1/checkout/sessions`)

```bash
curl --request POST \
  --url https://api-sandbox.y.uno/v1/checkout/sessions \
  --header 'Content-Type: application/json' \
  --header 'public-api-key: pk_sandbox_...' \
  --header 'private-secret-key: sk_sandbox_...' \
  --data '{
    "merchant_order_id": "BR-20260623-5521",
    "payment_description": "Demo Product",
    "country": "BR",
    "amount": {
      "currency": "BRL",
      "value": 53701
    },
    "customer_id": "9f2c1ab4-7d3e-4c10-8a55-6b2e0f9d1c34",
    "account_id": "acct_sandbox_br_demo"
  }'
```

```json
{
  "checkout_session": "cs_aZ8x...Qw",
  "status": "CREATED",
  "amount": {
    "currency": "BRL",
    "value": 53701
  },
  "merchant_order_id": "BR-20260623-5521",
  "expires_at": "2026-06-23T15:02:11.203Z"
}
```

**Step 3 — List Payment Methods** (`GET` · `/v1/checkout/sessions/{checkout_session}/payment-methods`)

```bash
curl --request GET \
  --url "https://api-sandbox.y.uno/v1/checkout/sessions/cs_aZ8x...Qw/payment-methods" \
  --header 'public-api-key: pk_sandbox_...' \
  --header 'private-secret-key: sk_sandbox_...'
```

```json
// Response is a direct array, not wrapped in a key. Use Array.isArray(data) to handle it.
[
  { "payment_method_type": "CARD",          "name": "Cartão de crédito", "category": "CARD" },
  { "payment_method_type": "PIX",           "name": "PIX",               "category": "BANK_TRANSFER" },
  { "payment_method_type": "BOLETO",        "name": "Boleto Bancário",   "category": "CASH" },
  { "payment_method_type": "GOOGLE_PAY",    "name": "Google Pay",        "category": "WALLET" },
  { "payment_method_type": "APPLE_PAY",     "name": "Apple Pay",         "category": "WALLET" }
  // ... other methods returned by Yuno based on account config
]
```

**Step 4 — SDK Lite Integration** (`SDK` · `Yuno.initialize() · startCheckout() · mountCheckoutLite() · submitOneTimeTokenForm()`)

```json
// 1) mountCheckoutLite({ paymentMethodType }) resolves
//    when the method form is ready in #yuno-payment-form

// 2) On pay click, submitOneTimeTokenForm() fires
//    the yunoCreatePayment(oneTimeToken, tokenWithInformation) callback:

// oneTimeToken — opaque single-use UUID v4 (NOT a JWT):
"9f8e7d6c-5b4a-4321-9c8d-1a2b3c4d5e6f"

// tokenWithInformation — optional card metadata:
// { brand: "VISA", last4: "1111", type: "CARD" }

// Valid for ONE call to POST /v1/payments
```

**Step 5 — Create Payment** (`POST` · `/v1/payments`)

```bash
curl --request POST \
  --url https://api-sandbox.y.uno/v1/payments \
  --header 'Content-Type: application/json' \
  --header 'X-Idempotency-Key: idem-7Kd2mWqL9xR3' \
  --header 'public-api-key: pk_sandbox_...' \
  --header 'private-secret-key: sk_sandbox_...' \
  --data '{
    "account_id": "acct_sandbox_br_demo",
    "merchant_order_id": "BR-20260623-5521",
    "country": "BR",
    "description": "Demo Product",
    "amount": {
      "currency": "BRL",
      "value": 53701
    },
    "customer_payer": {
      "id": "9f2c1ab4-7d3e-4c10-8a55-6b2e0f9d1c34"
    },
    "checkout": {
      "session": "cs_aZ8x...Qw"
    },
    "workflow": "SDK_CHECKOUT",
    "payment_method": {
      "type": "PIX",
      "token": "<oneTimeToken>"
    }
  }'
```

```json
{
  "id": "pay_7Kd2mWqL9xR3",
  "status": "PENDING",
  "merchant_order_id": "BR-20260623-5521",
  "country": "BR",
  "amount": {
    "currency": "BRL",
    "value": 53701
  },
  "checkout": {
    "session": "cs_aZ8x...Qw",
    "sdk_action_required": true
  },
  "created_at": "2026-06-23T14:02:11.203Z"
}
```

**Step 6 — Continue Payment Flow with SDK** (`SDK` · `yunoInstance.continuePayment({ showPaymentStatus: false })`)

```json
// SDK event when 3DS challenge is rendered in #yuno-action-form:
{
  "event": "ACTION_REQUIRED",
  "actionType": "THREE_D_SECURE",
  "challengeType": "CHALLENGE",
  "renderedIn": "#yuno-action-form",
  "threeDSVersion": "2.2.0"
}

// SDK event after user completes OTP at the issuing bank:
{
  "event": "ACTION_COMPLETED",
  "actionType": "THREE_D_SECURE",
  "result": "SUCCESS"
}

// → SDK fires yunoPaymentResult(status) with final status (Step 8)
```

**Step 7 — 3DS Challenge at the Issuing Bank** (`SDK` · `#yuno-action-form ← 3DS iframe injected by SDK (after yunoInstance.continuePayment())`)

```json
{
  "eci": "05",
  "authenticated": true,
  "authentication_value": "AAIBBEVEcQAAAAAAAAAAAAAAAAA=",
  "xid": "MDAwMDAwMDAwMDAxMjM0NTY3ODk=",
  "ds_transaction_id": "97267598-FAE6-48F2-8083-C23433CBEFD4"
}
```

**Step 8 — Show Payment Result** (`CB` · `yunoPaymentResult(status) + POST webhook`)

```json
// yunoPaymentResult(status) — status is a STRING directly:
"SUCCEEDED"

// (NOT an object — compare: status === 'SUCCEEDED', not status.status)

// Webhook server-to-server (POST to merchant backend):
{
  "id": "pay_7Kd2mWqL9xR3",
  "status": "SUCCEEDED",
  "sub_status": "APPROVED",
  "merchant_order_id": "BR-20260623-5521",
  "amount": { "currency": "BRL", "value": 53701 },
  "payment_method": {
    "type": "PIX",
    "payment_method_detail": {
      "card": {
        "card_data": {
          "brand": "VISA",
          "last_four_digits": "4242",
          "holder_name": "BRUNO OLIVEIRA"
        }
      }
    }
  },
  "created_at": "2026-06-23T14:02:11.203Z",
  "updated_at": "2026-06-23T14:02:14.203Z"
}
```

---

## 🇨🇴 CO — Colombia  ·  lang `es` · COP · issuer Bancolombia · doc `CC`

Test customer: **Mariana Rodríguez** · mariana.rodriguez@example.co · doc `1012345678` · phone +57 3001234567 · representative method `CARD`


**Step 1 — Create Customer** (`POST` · `/v1/customers`)

```bash
curl --request POST \
  --url https://api-sandbox.y.uno/v1/customers \
  --header 'Content-Type: application/json' \
  --header 'public-api-key: pk_sandbox_...' \
  --header 'private-secret-key: sk_sandbox_...' \
  --data '{
    "merchant_customer_id": "co-mariana-rodríguez",
    "first_name": "Mariana",
    "last_name": "Rodríguez",
    "email": "mariana.rodriguez@example.co",
    "country": "CO",
    "document": {
      "document_type": "CC",
      "document_number": "1012345678"
    },
    "phone": {
      "country_code": "57",
      "number": "3001234567"
    }
  }'
```

```json
{
  "id": "9f2c1ab4-7d3e-4c10-8a55-6b2e0f9d1c34",
  "merchant_customer_id": "co-mariana-rodríguez",
  "first_name": "Mariana",
  "last_name": "Rodríguez",
  "email": "mariana.rodriguez@example.co",
  "country": "CO",
  "document": {
    "document_type": "CC",
    "document_number": "1012345678"
  },
  "phone": {
    "country_code": "57",
    "number": "3001234567"
  },
  "created_at": "2026-06-23T14:02:11.203Z"
}
```

**Step 2 — Create Checkout Session** (`POST` · `/v1/checkout/sessions`)

```bash
curl --request POST \
  --url https://api-sandbox.y.uno/v1/checkout/sessions \
  --header 'Content-Type: application/json' \
  --header 'public-api-key: pk_sandbox_...' \
  --header 'private-secret-key: sk_sandbox_...' \
  --data '{
    "merchant_order_id": "CO-20260623-5521",
    "payment_description": "Demo Product",
    "country": "CO",
    "amount": {
      "currency": "COP",
      "value": 8500000
    },
    "customer_id": "9f2c1ab4-7d3e-4c10-8a55-6b2e0f9d1c34",
    "account_id": "acct_sandbox_co_demo"
  }'
```

```json
{
  "checkout_session": "cs_aZ8x...Qw",
  "status": "CREATED",
  "amount": {
    "currency": "COP",
    "value": 8500000
  },
  "merchant_order_id": "CO-20260623-5521",
  "expires_at": "2026-06-23T15:02:11.203Z"
}
```

**Step 3 — List Payment Methods** (`GET` · `/v1/checkout/sessions/{checkout_session}/payment-methods`)

```bash
curl --request GET \
  --url "https://api-sandbox.y.uno/v1/checkout/sessions/cs_aZ8x...Qw/payment-methods" \
  --header 'public-api-key: pk_sandbox_...' \
  --header 'private-secret-key: sk_sandbox_...'
```

```json
// Response is a direct array, not wrapped in a key. Use Array.isArray(data) to handle it.
[
  { "payment_method_type": "CARD",          "name": "Cartão de crédito", "category": "CARD" },
  { "payment_method_type": "PIX",           "name": "PIX",               "category": "BANK_TRANSFER" },
  { "payment_method_type": "BOLETO",        "name": "Boleto Bancário",   "category": "CASH" },
  { "payment_method_type": "GOOGLE_PAY",    "name": "Google Pay",        "category": "WALLET" },
  { "payment_method_type": "APPLE_PAY",     "name": "Apple Pay",         "category": "WALLET" }
  // ... other methods returned by Yuno based on account config
]
```

**Step 4 — SDK Lite Integration** (`SDK` · `Yuno.initialize() · startCheckout() · mountCheckoutLite() · submitOneTimeTokenForm()`)

```json
// 1) mountCheckoutLite({ paymentMethodType }) resolves
//    when the method form is ready in #yuno-payment-form

// 2) On pay click, submitOneTimeTokenForm() fires
//    the yunoCreatePayment(oneTimeToken, tokenWithInformation) callback:

// oneTimeToken — opaque single-use UUID v4 (NOT a JWT):
"9f8e7d6c-5b4a-4321-9c8d-1a2b3c4d5e6f"

// tokenWithInformation — optional card metadata:
// { brand: "VISA", last4: "1111", type: "CARD" }

// Valid for ONE call to POST /v1/payments
```

**Step 5 — Create Payment** (`POST` · `/v1/payments`)

```bash
curl --request POST \
  --url https://api-sandbox.y.uno/v1/payments \
  --header 'Content-Type: application/json' \
  --header 'X-Idempotency-Key: idem-7Kd2mWqL9xR3' \
  --header 'public-api-key: pk_sandbox_...' \
  --header 'private-secret-key: sk_sandbox_...' \
  --data '{
    "account_id": "acct_sandbox_co_demo",
    "merchant_order_id": "CO-20260623-5521",
    "country": "CO",
    "description": "Demo Product",
    "amount": {
      "currency": "COP",
      "value": 8500000
    },
    "customer_payer": {
      "id": "9f2c1ab4-7d3e-4c10-8a55-6b2e0f9d1c34"
    },
    "checkout": {
      "session": "cs_aZ8x...Qw"
    },
    "workflow": "SDK_CHECKOUT",
    "payment_method": {
      "type": "CARD",
      "token": "<oneTimeToken>"
    }
  }'
```

```json
{
  "id": "pay_7Kd2mWqL9xR3",
  "status": "PENDING",
  "merchant_order_id": "CO-20260623-5521",
  "country": "CO",
  "amount": {
    "currency": "COP",
    "value": 8500000
  },
  "checkout": {
    "session": "cs_aZ8x...Qw",
    "sdk_action_required": true
  },
  "created_at": "2026-06-23T14:02:11.203Z"
}
```

**Step 6 — Continue Payment Flow with SDK** (`SDK` · `yunoInstance.continuePayment({ showPaymentStatus: false })`)

```json
// SDK event when 3DS challenge is rendered in #yuno-action-form:
{
  "event": "ACTION_REQUIRED",
  "actionType": "THREE_D_SECURE",
  "challengeType": "CHALLENGE",
  "renderedIn": "#yuno-action-form",
  "threeDSVersion": "2.2.0"
}

// SDK event after user completes OTP at the issuing bank:
{
  "event": "ACTION_COMPLETED",
  "actionType": "THREE_D_SECURE",
  "result": "SUCCESS"
}

// → SDK fires yunoPaymentResult(status) with final status (Step 8)
```

**Step 7 — 3DS Challenge at the Issuing Bank** (`SDK` · `#yuno-action-form ← 3DS iframe injected by SDK (after yunoInstance.continuePayment())`)

```json
{
  "eci": "05",
  "authenticated": true,
  "authentication_value": "AAIBBEVEcQAAAAAAAAAAAAAAAAA=",
  "xid": "MDAwMDAwMDAwMDAxMjM0NTY3ODk=",
  "ds_transaction_id": "97267598-FAE6-48F2-8083-C23433CBEFD4"
}
```

**Step 8 — Show Payment Result** (`CB` · `yunoPaymentResult(status) + POST webhook`)

```json
// yunoPaymentResult(status) — status is a STRING directly:
"SUCCEEDED"

// (NOT an object — compare: status === 'SUCCEEDED', not status.status)

// Webhook server-to-server (POST to merchant backend):
{
  "id": "pay_7Kd2mWqL9xR3",
  "status": "SUCCEEDED",
  "sub_status": "APPROVED",
  "merchant_order_id": "CO-20260623-5521",
  "amount": { "currency": "COP", "value": 8500000 },
  "payment_method": {
    "type": "CARD",
    "payment_method_detail": {
      "card": {
        "card_data": {
          "brand": "VISA",
          "last_four_digits": "4242",
          "holder_name": "MARIANA RODRÍGUEZ"
        }
      }
    }
  },
  "created_at": "2026-06-23T14:02:11.203Z",
  "updated_at": "2026-06-23T14:02:14.203Z"
}
```

---

## 🇦🇷 AR — Argentina  ·  lang `es` · ARS · issuer Galicia · doc `DNI`

Test customer: **Mateo Fernández** · mateo.fernandez@example.ar · doc `30123456` · phone +54 1123456789 · representative method `CARD`


**Step 1 — Create Customer** (`POST` · `/v1/customers`)

```bash
curl --request POST \
  --url https://api-sandbox.y.uno/v1/customers \
  --header 'Content-Type: application/json' \
  --header 'public-api-key: pk_sandbox_...' \
  --header 'private-secret-key: sk_sandbox_...' \
  --data '{
    "merchant_customer_id": "ar-mateo-fernández",
    "first_name": "Mateo",
    "last_name": "Fernández",
    "email": "mateo.fernandez@example.ar",
    "country": "AR",
    "document": {
      "document_type": "DNI",
      "document_number": "30123456"
    },
    "phone": {
      "country_code": "54",
      "number": "1123456789"
    }
  }'
```

```json
{
  "id": "9f2c1ab4-7d3e-4c10-8a55-6b2e0f9d1c34",
  "merchant_customer_id": "ar-mateo-fernández",
  "first_name": "Mateo",
  "last_name": "Fernández",
  "email": "mateo.fernandez@example.ar",
  "country": "AR",
  "document": {
    "document_type": "DNI",
    "document_number": "30123456"
  },
  "phone": {
    "country_code": "54",
    "number": "1123456789"
  },
  "created_at": "2026-06-23T14:02:11.203Z"
}
```

**Step 2 — Create Checkout Session** (`POST` · `/v1/checkout/sessions`)

```bash
curl --request POST \
  --url https://api-sandbox.y.uno/v1/checkout/sessions \
  --header 'Content-Type: application/json' \
  --header 'public-api-key: pk_sandbox_...' \
  --header 'private-secret-key: sk_sandbox_...' \
  --data '{
    "merchant_order_id": "AR-20260623-5521",
    "payment_description": "Demo Product",
    "country": "AR",
    "amount": {
      "currency": "ARS",
      "value": 8990000
    },
    "customer_id": "9f2c1ab4-7d3e-4c10-8a55-6b2e0f9d1c34",
    "account_id": "acct_sandbox_ar_demo"
  }'
```

```json
{
  "checkout_session": "cs_aZ8x...Qw",
  "status": "CREATED",
  "amount": {
    "currency": "ARS",
    "value": 8990000
  },
  "merchant_order_id": "AR-20260623-5521",
  "expires_at": "2026-06-23T15:02:11.203Z"
}
```

**Step 3 — List Payment Methods** (`GET` · `/v1/checkout/sessions/{checkout_session}/payment-methods`)

```bash
curl --request GET \
  --url "https://api-sandbox.y.uno/v1/checkout/sessions/cs_aZ8x...Qw/payment-methods" \
  --header 'public-api-key: pk_sandbox_...' \
  --header 'private-secret-key: sk_sandbox_...'
```

```json
// Response is a direct array, not wrapped in a key. Use Array.isArray(data) to handle it.
[
  { "payment_method_type": "CARD",          "name": "Cartão de crédito", "category": "CARD" },
  { "payment_method_type": "PIX",           "name": "PIX",               "category": "BANK_TRANSFER" },
  { "payment_method_type": "BOLETO",        "name": "Boleto Bancário",   "category": "CASH" },
  { "payment_method_type": "GOOGLE_PAY",    "name": "Google Pay",        "category": "WALLET" },
  { "payment_method_type": "APPLE_PAY",     "name": "Apple Pay",         "category": "WALLET" }
  // ... other methods returned by Yuno based on account config
]
```

**Step 4 — SDK Lite Integration** (`SDK` · `Yuno.initialize() · startCheckout() · mountCheckoutLite() · submitOneTimeTokenForm()`)

```json
// 1) mountCheckoutLite({ paymentMethodType }) resolves
//    when the method form is ready in #yuno-payment-form

// 2) On pay click, submitOneTimeTokenForm() fires
//    the yunoCreatePayment(oneTimeToken, tokenWithInformation) callback:

// oneTimeToken — opaque single-use UUID v4 (NOT a JWT):
"9f8e7d6c-5b4a-4321-9c8d-1a2b3c4d5e6f"

// tokenWithInformation — optional card metadata:
// { brand: "VISA", last4: "1111", type: "CARD" }

// Valid for ONE call to POST /v1/payments
```

**Step 5 — Create Payment** (`POST` · `/v1/payments`)

```bash
curl --request POST \
  --url https://api-sandbox.y.uno/v1/payments \
  --header 'Content-Type: application/json' \
  --header 'X-Idempotency-Key: idem-7Kd2mWqL9xR3' \
  --header 'public-api-key: pk_sandbox_...' \
  --header 'private-secret-key: sk_sandbox_...' \
  --data '{
    "account_id": "acct_sandbox_ar_demo",
    "merchant_order_id": "AR-20260623-5521",
    "country": "AR",
    "description": "Demo Product",
    "amount": {
      "currency": "ARS",
      "value": 8990000
    },
    "customer_payer": {
      "id": "9f2c1ab4-7d3e-4c10-8a55-6b2e0f9d1c34"
    },
    "checkout": {
      "session": "cs_aZ8x...Qw"
    },
    "workflow": "SDK_CHECKOUT",
    "payment_method": {
      "type": "CARD",
      "token": "<oneTimeToken>"
    }
  }'
```

```json
{
  "id": "pay_7Kd2mWqL9xR3",
  "status": "PENDING",
  "merchant_order_id": "AR-20260623-5521",
  "country": "AR",
  "amount": {
    "currency": "ARS",
    "value": 8990000
  },
  "checkout": {
    "session": "cs_aZ8x...Qw",
    "sdk_action_required": true
  },
  "created_at": "2026-06-23T14:02:11.203Z"
}
```

**Step 6 — Continue Payment Flow with SDK** (`SDK` · `yunoInstance.continuePayment({ showPaymentStatus: false })`)

```json
// SDK event when 3DS challenge is rendered in #yuno-action-form:
{
  "event": "ACTION_REQUIRED",
  "actionType": "THREE_D_SECURE",
  "challengeType": "CHALLENGE",
  "renderedIn": "#yuno-action-form",
  "threeDSVersion": "2.2.0"
}

// SDK event after user completes OTP at the issuing bank:
{
  "event": "ACTION_COMPLETED",
  "actionType": "THREE_D_SECURE",
  "result": "SUCCESS"
}

// → SDK fires yunoPaymentResult(status) with final status (Step 8)
```

**Step 7 — 3DS Challenge at the Issuing Bank** (`SDK` · `#yuno-action-form ← 3DS iframe injected by SDK (after yunoInstance.continuePayment())`)

```json
{
  "eci": "05",
  "authenticated": true,
  "authentication_value": "AAIBBEVEcQAAAAAAAAAAAAAAAAA=",
  "xid": "MDAwMDAwMDAwMDAxMjM0NTY3ODk=",
  "ds_transaction_id": "97267598-FAE6-48F2-8083-C23433CBEFD4"
}
```

**Step 8 — Show Payment Result** (`CB` · `yunoPaymentResult(status) + POST webhook`)

```json
// yunoPaymentResult(status) — status is a STRING directly:
"SUCCEEDED"

// (NOT an object — compare: status === 'SUCCEEDED', not status.status)

// Webhook server-to-server (POST to merchant backend):
{
  "id": "pay_7Kd2mWqL9xR3",
  "status": "SUCCEEDED",
  "sub_status": "APPROVED",
  "merchant_order_id": "AR-20260623-5521",
  "amount": { "currency": "ARS", "value": 8990000 },
  "payment_method": {
    "type": "CARD",
    "payment_method_detail": {
      "card": {
        "card_data": {
          "brand": "VISA",
          "last_four_digits": "4242",
          "holder_name": "MATEO FERNÁNDEZ"
        }
      }
    }
  },
  "created_at": "2026-06-23T14:02:11.203Z",
  "updated_at": "2026-06-23T14:02:14.203Z"
}
```

---

## 🇵🇪 PE — Perú  ·  lang `es` · PEN · issuer BCP · doc `DNI`

Test customer: **Valentina Quispe** · valentina.quispe@example.pe · doc `70123456` · phone +51 987654321 · representative method `CARD`


**Step 1 — Create Customer** (`POST` · `/v1/customers`)

```bash
curl --request POST \
  --url https://api-sandbox.y.uno/v1/customers \
  --header 'Content-Type: application/json' \
  --header 'public-api-key: pk_sandbox_...' \
  --header 'private-secret-key: sk_sandbox_...' \
  --data '{
    "merchant_customer_id": "pe-valentina-quispe",
    "first_name": "Valentina",
    "last_name": "Quispe",
    "email": "valentina.quispe@example.pe",
    "country": "PE",
    "document": {
      "document_type": "DNI",
      "document_number": "70123456"
    },
    "phone": {
      "country_code": "51",
      "number": "987654321"
    }
  }'
```

```json
{
  "id": "9f2c1ab4-7d3e-4c10-8a55-6b2e0f9d1c34",
  "merchant_customer_id": "pe-valentina-quispe",
  "first_name": "Valentina",
  "last_name": "Quispe",
  "email": "valentina.quispe@example.pe",
  "country": "PE",
  "document": {
    "document_type": "DNI",
    "document_number": "70123456"
  },
  "phone": {
    "country_code": "51",
    "number": "987654321"
  },
  "created_at": "2026-06-23T14:02:11.203Z"
}
```

**Step 2 — Create Checkout Session** (`POST` · `/v1/checkout/sessions`)

```bash
curl --request POST \
  --url https://api-sandbox.y.uno/v1/checkout/sessions \
  --header 'Content-Type: application/json' \
  --header 'public-api-key: pk_sandbox_...' \
  --header 'private-secret-key: sk_sandbox_...' \
  --data '{
    "merchant_order_id": "PE-20260623-5521",
    "payment_description": "Demo Product",
    "country": "PE",
    "amount": {
      "currency": "PEN",
      "value": 13900
    },
    "customer_id": "9f2c1ab4-7d3e-4c10-8a55-6b2e0f9d1c34",
    "account_id": "acct_sandbox_pe_demo"
  }'
```

```json
{
  "checkout_session": "cs_aZ8x...Qw",
  "status": "CREATED",
  "amount": {
    "currency": "PEN",
    "value": 13900
  },
  "merchant_order_id": "PE-20260623-5521",
  "expires_at": "2026-06-23T15:02:11.203Z"
}
```

**Step 3 — List Payment Methods** (`GET` · `/v1/checkout/sessions/{checkout_session}/payment-methods`)

```bash
curl --request GET \
  --url "https://api-sandbox.y.uno/v1/checkout/sessions/cs_aZ8x...Qw/payment-methods" \
  --header 'public-api-key: pk_sandbox_...' \
  --header 'private-secret-key: sk_sandbox_...'
```

```json
// Response is a direct array, not wrapped in a key. Use Array.isArray(data) to handle it.
[
  { "payment_method_type": "CARD",          "name": "Cartão de crédito", "category": "CARD" },
  { "payment_method_type": "PIX",           "name": "PIX",               "category": "BANK_TRANSFER" },
  { "payment_method_type": "BOLETO",        "name": "Boleto Bancário",   "category": "CASH" },
  { "payment_method_type": "GOOGLE_PAY",    "name": "Google Pay",        "category": "WALLET" },
  { "payment_method_type": "APPLE_PAY",     "name": "Apple Pay",         "category": "WALLET" }
  // ... other methods returned by Yuno based on account config
]
```

**Step 4 — SDK Lite Integration** (`SDK` · `Yuno.initialize() · startCheckout() · mountCheckoutLite() · submitOneTimeTokenForm()`)

```json
// 1) mountCheckoutLite({ paymentMethodType }) resolves
//    when the method form is ready in #yuno-payment-form

// 2) On pay click, submitOneTimeTokenForm() fires
//    the yunoCreatePayment(oneTimeToken, tokenWithInformation) callback:

// oneTimeToken — opaque single-use UUID v4 (NOT a JWT):
"9f8e7d6c-5b4a-4321-9c8d-1a2b3c4d5e6f"

// tokenWithInformation — optional card metadata:
// { brand: "VISA", last4: "1111", type: "CARD" }

// Valid for ONE call to POST /v1/payments
```

**Step 5 — Create Payment** (`POST` · `/v1/payments`)

```bash
curl --request POST \
  --url https://api-sandbox.y.uno/v1/payments \
  --header 'Content-Type: application/json' \
  --header 'X-Idempotency-Key: idem-7Kd2mWqL9xR3' \
  --header 'public-api-key: pk_sandbox_...' \
  --header 'private-secret-key: sk_sandbox_...' \
  --data '{
    "account_id": "acct_sandbox_pe_demo",
    "merchant_order_id": "PE-20260623-5521",
    "country": "PE",
    "description": "Demo Product",
    "amount": {
      "currency": "PEN",
      "value": 13900
    },
    "customer_payer": {
      "id": "9f2c1ab4-7d3e-4c10-8a55-6b2e0f9d1c34"
    },
    "checkout": {
      "session": "cs_aZ8x...Qw"
    },
    "workflow": "SDK_CHECKOUT",
    "payment_method": {
      "type": "CARD",
      "token": "<oneTimeToken>"
    }
  }'
```

```json
{
  "id": "pay_7Kd2mWqL9xR3",
  "status": "PENDING",
  "merchant_order_id": "PE-20260623-5521",
  "country": "PE",
  "amount": {
    "currency": "PEN",
    "value": 13900
  },
  "checkout": {
    "session": "cs_aZ8x...Qw",
    "sdk_action_required": true
  },
  "created_at": "2026-06-23T14:02:11.203Z"
}
```

**Step 6 — Continue Payment Flow with SDK** (`SDK` · `yunoInstance.continuePayment({ showPaymentStatus: false })`)

```json
// SDK event when 3DS challenge is rendered in #yuno-action-form:
{
  "event": "ACTION_REQUIRED",
  "actionType": "THREE_D_SECURE",
  "challengeType": "CHALLENGE",
  "renderedIn": "#yuno-action-form",
  "threeDSVersion": "2.2.0"
}

// SDK event after user completes OTP at the issuing bank:
{
  "event": "ACTION_COMPLETED",
  "actionType": "THREE_D_SECURE",
  "result": "SUCCESS"
}

// → SDK fires yunoPaymentResult(status) with final status (Step 8)
```

**Step 7 — 3DS Challenge at the Issuing Bank** (`SDK` · `#yuno-action-form ← 3DS iframe injected by SDK (after yunoInstance.continuePayment())`)

```json
{
  "eci": "05",
  "authenticated": true,
  "authentication_value": "AAIBBEVEcQAAAAAAAAAAAAAAAAA=",
  "xid": "MDAwMDAwMDAwMDAxMjM0NTY3ODk=",
  "ds_transaction_id": "97267598-FAE6-48F2-8083-C23433CBEFD4"
}
```

**Step 8 — Show Payment Result** (`CB` · `yunoPaymentResult(status) + POST webhook`)

```json
// yunoPaymentResult(status) — status is a STRING directly:
"SUCCEEDED"

// (NOT an object — compare: status === 'SUCCEEDED', not status.status)

// Webhook server-to-server (POST to merchant backend):
{
  "id": "pay_7Kd2mWqL9xR3",
  "status": "SUCCEEDED",
  "sub_status": "APPROVED",
  "merchant_order_id": "PE-20260623-5521",
  "amount": { "currency": "PEN", "value": 13900 },
  "payment_method": {
    "type": "CARD",
    "payment_method_detail": {
      "card": {
        "card_data": {
          "brand": "VISA",
          "last_four_digits": "4242",
          "holder_name": "VALENTINA QUISPE"
        }
      }
    }
  },
  "created_at": "2026-06-23T14:02:11.203Z",
  "updated_at": "2026-06-23T14:02:14.203Z"
}
```

---

## 🇺🇾 UY — Uruguay  ·  lang `es` · UYU · issuer Itaú UY · doc `CI`

Test customer: **Joaquín Píriz** · joaquin.piriz@example.uy · doc `12345678` · phone +598 99123456 · representative method `CARD`


**Step 1 — Create Customer** (`POST` · `/v1/customers`)

```bash
curl --request POST \
  --url https://api-sandbox.y.uno/v1/customers \
  --header 'Content-Type: application/json' \
  --header 'public-api-key: pk_sandbox_...' \
  --header 'private-secret-key: sk_sandbox_...' \
  --data '{
    "merchant_customer_id": "uy-joaquín-píriz",
    "first_name": "Joaquín",
    "last_name": "Píriz",
    "email": "joaquin.piriz@example.uy",
    "country": "UY",
    "document": {
      "document_type": "CI",
      "document_number": "12345678"
    },
    "phone": {
      "country_code": "598",
      "number": "99123456"
    }
  }'
```

```json
{
  "id": "9f2c1ab4-7d3e-4c10-8a55-6b2e0f9d1c34",
  "merchant_customer_id": "uy-joaquín-píriz",
  "first_name": "Joaquín",
  "last_name": "Píriz",
  "email": "joaquin.piriz@example.uy",
  "country": "UY",
  "document": {
    "document_type": "CI",
    "document_number": "12345678"
  },
  "phone": {
    "country_code": "598",
    "number": "99123456"
  },
  "created_at": "2026-06-23T14:02:11.203Z"
}
```

**Step 2 — Create Checkout Session** (`POST` · `/v1/checkout/sessions`)

```bash
curl --request POST \
  --url https://api-sandbox.y.uno/v1/checkout/sessions \
  --header 'Content-Type: application/json' \
  --header 'public-api-key: pk_sandbox_...' \
  --header 'private-secret-key: sk_sandbox_...' \
  --data '{
    "merchant_order_id": "UY-20260623-5521",
    "payment_description": "Demo Product",
    "country": "UY",
    "amount": {
      "currency": "UYU",
      "value": 2150000
    },
    "customer_id": "9f2c1ab4-7d3e-4c10-8a55-6b2e0f9d1c34",
    "account_id": "acct_sandbox_uy_demo"
  }'
```

```json
{
  "checkout_session": "cs_aZ8x...Qw",
  "status": "CREATED",
  "amount": {
    "currency": "UYU",
    "value": 2150000
  },
  "merchant_order_id": "UY-20260623-5521",
  "expires_at": "2026-06-23T15:02:11.203Z"
}
```

**Step 3 — List Payment Methods** (`GET` · `/v1/checkout/sessions/{checkout_session}/payment-methods`)

```bash
curl --request GET \
  --url "https://api-sandbox.y.uno/v1/checkout/sessions/cs_aZ8x...Qw/payment-methods" \
  --header 'public-api-key: pk_sandbox_...' \
  --header 'private-secret-key: sk_sandbox_...'
```

```json
// Response is a direct array, not wrapped in a key. Use Array.isArray(data) to handle it.
[
  { "payment_method_type": "CARD",          "name": "Cartão de crédito", "category": "CARD" },
  { "payment_method_type": "PIX",           "name": "PIX",               "category": "BANK_TRANSFER" },
  { "payment_method_type": "BOLETO",        "name": "Boleto Bancário",   "category": "CASH" },
  { "payment_method_type": "GOOGLE_PAY",    "name": "Google Pay",        "category": "WALLET" },
  { "payment_method_type": "APPLE_PAY",     "name": "Apple Pay",         "category": "WALLET" }
  // ... other methods returned by Yuno based on account config
]
```

**Step 4 — SDK Lite Integration** (`SDK` · `Yuno.initialize() · startCheckout() · mountCheckoutLite() · submitOneTimeTokenForm()`)

```json
// 1) mountCheckoutLite({ paymentMethodType }) resolves
//    when the method form is ready in #yuno-payment-form

// 2) On pay click, submitOneTimeTokenForm() fires
//    the yunoCreatePayment(oneTimeToken, tokenWithInformation) callback:

// oneTimeToken — opaque single-use UUID v4 (NOT a JWT):
"9f8e7d6c-5b4a-4321-9c8d-1a2b3c4d5e6f"

// tokenWithInformation — optional card metadata:
// { brand: "VISA", last4: "1111", type: "CARD" }

// Valid for ONE call to POST /v1/payments
```

**Step 5 — Create Payment** (`POST` · `/v1/payments`)

```bash
curl --request POST \
  --url https://api-sandbox.y.uno/v1/payments \
  --header 'Content-Type: application/json' \
  --header 'X-Idempotency-Key: idem-7Kd2mWqL9xR3' \
  --header 'public-api-key: pk_sandbox_...' \
  --header 'private-secret-key: sk_sandbox_...' \
  --data '{
    "account_id": "acct_sandbox_uy_demo",
    "merchant_order_id": "UY-20260623-5521",
    "country": "UY",
    "description": "Demo Product",
    "amount": {
      "currency": "UYU",
      "value": 2150000
    },
    "customer_payer": {
      "id": "9f2c1ab4-7d3e-4c10-8a55-6b2e0f9d1c34"
    },
    "checkout": {
      "session": "cs_aZ8x...Qw"
    },
    "workflow": "SDK_CHECKOUT",
    "payment_method": {
      "type": "CARD",
      "token": "<oneTimeToken>"
    }
  }'
```

```json
{
  "id": "pay_7Kd2mWqL9xR3",
  "status": "PENDING",
  "merchant_order_id": "UY-20260623-5521",
  "country": "UY",
  "amount": {
    "currency": "UYU",
    "value": 2150000
  },
  "checkout": {
    "session": "cs_aZ8x...Qw",
    "sdk_action_required": true
  },
  "created_at": "2026-06-23T14:02:11.203Z"
}
```

**Step 6 — Continue Payment Flow with SDK** (`SDK` · `yunoInstance.continuePayment({ showPaymentStatus: false })`)

```json
// SDK event when 3DS challenge is rendered in #yuno-action-form:
{
  "event": "ACTION_REQUIRED",
  "actionType": "THREE_D_SECURE",
  "challengeType": "CHALLENGE",
  "renderedIn": "#yuno-action-form",
  "threeDSVersion": "2.2.0"
}

// SDK event after user completes OTP at the issuing bank:
{
  "event": "ACTION_COMPLETED",
  "actionType": "THREE_D_SECURE",
  "result": "SUCCESS"
}

// → SDK fires yunoPaymentResult(status) with final status (Step 8)
```

**Step 7 — 3DS Challenge at the Issuing Bank** (`SDK` · `#yuno-action-form ← 3DS iframe injected by SDK (after yunoInstance.continuePayment())`)

```json
{
  "eci": "05",
  "authenticated": true,
  "authentication_value": "AAIBBEVEcQAAAAAAAAAAAAAAAAA=",
  "xid": "MDAwMDAwMDAwMDAxMjM0NTY3ODk=",
  "ds_transaction_id": "97267598-FAE6-48F2-8083-C23433CBEFD4"
}
```

**Step 8 — Show Payment Result** (`CB` · `yunoPaymentResult(status) + POST webhook`)

```json
// yunoPaymentResult(status) — status is a STRING directly:
"SUCCEEDED"

// (NOT an object — compare: status === 'SUCCEEDED', not status.status)

// Webhook server-to-server (POST to merchant backend):
{
  "id": "pay_7Kd2mWqL9xR3",
  "status": "SUCCEEDED",
  "sub_status": "APPROVED",
  "merchant_order_id": "UY-20260623-5521",
  "amount": { "currency": "UYU", "value": 2150000 },
  "payment_method": {
    "type": "CARD",
    "payment_method_detail": {
      "card": {
        "card_data": {
          "brand": "VISA",
          "last_four_digits": "4242",
          "holder_name": "JOAQUÍN PÍRIZ"
        }
      }
    }
  },
  "created_at": "2026-06-23T14:02:11.203Z",
  "updated_at": "2026-06-23T14:02:14.203Z"
}
```

---

## 🇺🇸 US — United States  ·  lang `en` · USD · issuer Chase · doc `—` (none required)

Test customer: **Alex Morgan** · alex.morgan@example.com · doc `—` (none required) · phone +1 4155550199 · representative method `CARD`


**Step 1 — Create Customer** (`POST` · `/v1/customers`)

```bash
curl --request POST \
  --url https://api-sandbox.y.uno/v1/customers \
  --header 'Content-Type: application/json' \
  --header 'public-api-key: pk_sandbox_...' \
  --header 'private-secret-key: sk_sandbox_...' \
  --data '{
    "merchant_customer_id": "us-alex-morgan",
    "first_name": "Alex",
    "last_name": "Morgan",
    "email": "alex.morgan@example.com",
    "country": "US",
    "phone": {
      "country_code": "1",
      "number": "4155550199"
    }
  }'
```

```json
{
  "id": "9f2c1ab4-7d3e-4c10-8a55-6b2e0f9d1c34",
  "merchant_customer_id": "us-alex-morgan",
  "first_name": "Alex",
  "last_name": "Morgan",
  "email": "alex.morgan@example.com",
  "country": "US",
  "phone": {
    "country_code": "1",
    "number": "4155550199"
  },
  "created_at": "2026-06-23T14:02:11.203Z"
}
```

**Step 2 — Create Checkout Session** (`POST` · `/v1/checkout/sessions`)

```bash
curl --request POST \
  --url https://api-sandbox.y.uno/v1/checkout/sessions \
  --header 'Content-Type: application/json' \
  --header 'public-api-key: pk_sandbox_...' \
  --header 'private-secret-key: sk_sandbox_...' \
  --data '{
    "merchant_order_id": "US-20260623-5521",
    "payment_description": "Demo Product",
    "country": "US",
    "amount": {
      "currency": "USD",
      "value": 2999
    },
    "customer_id": "9f2c1ab4-7d3e-4c10-8a55-6b2e0f9d1c34",
    "account_id": "acct_sandbox_us_demo"
  }'
```

```json
{
  "checkout_session": "cs_aZ8x...Qw",
  "status": "CREATED",
  "amount": {
    "currency": "USD",
    "value": 2999
  },
  "merchant_order_id": "US-20260623-5521",
  "expires_at": "2026-06-23T15:02:11.203Z"
}
```

**Step 3 — List Payment Methods** (`GET` · `/v1/checkout/sessions/{checkout_session}/payment-methods`)

```bash
curl --request GET \
  --url "https://api-sandbox.y.uno/v1/checkout/sessions/cs_aZ8x...Qw/payment-methods" \
  --header 'public-api-key: pk_sandbox_...' \
  --header 'private-secret-key: sk_sandbox_...'
```

```json
// Response is a direct array, not wrapped in a key. Use Array.isArray(data) to handle it.
[
  { "payment_method_type": "CARD",          "name": "Cartão de crédito", "category": "CARD" },
  { "payment_method_type": "PIX",           "name": "PIX",               "category": "BANK_TRANSFER" },
  { "payment_method_type": "BOLETO",        "name": "Boleto Bancário",   "category": "CASH" },
  { "payment_method_type": "GOOGLE_PAY",    "name": "Google Pay",        "category": "WALLET" },
  { "payment_method_type": "APPLE_PAY",     "name": "Apple Pay",         "category": "WALLET" }
  // ... other methods returned by Yuno based on account config
]
```

**Step 4 — SDK Lite Integration** (`SDK` · `Yuno.initialize() · startCheckout() · mountCheckoutLite() · submitOneTimeTokenForm()`)

```json
// 1) mountCheckoutLite({ paymentMethodType }) resolves
//    when the method form is ready in #yuno-payment-form

// 2) On pay click, submitOneTimeTokenForm() fires
//    the yunoCreatePayment(oneTimeToken, tokenWithInformation) callback:

// oneTimeToken — opaque single-use UUID v4 (NOT a JWT):
"9f8e7d6c-5b4a-4321-9c8d-1a2b3c4d5e6f"

// tokenWithInformation — optional card metadata:
// { brand: "VISA", last4: "1111", type: "CARD" }

// Valid for ONE call to POST /v1/payments
```

**Step 5 — Create Payment** (`POST` · `/v1/payments`)

```bash
curl --request POST \
  --url https://api-sandbox.y.uno/v1/payments \
  --header 'Content-Type: application/json' \
  --header 'X-Idempotency-Key: idem-7Kd2mWqL9xR3' \
  --header 'public-api-key: pk_sandbox_...' \
  --header 'private-secret-key: sk_sandbox_...' \
  --data '{
    "account_id": "acct_sandbox_us_demo",
    "merchant_order_id": "US-20260623-5521",
    "country": "US",
    "description": "Demo Product",
    "amount": {
      "currency": "USD",
      "value": 2999
    },
    "customer_payer": {
      "id": "9f2c1ab4-7d3e-4c10-8a55-6b2e0f9d1c34"
    },
    "checkout": {
      "session": "cs_aZ8x...Qw"
    },
    "workflow": "SDK_CHECKOUT",
    "payment_method": {
      "type": "CARD",
      "token": "<oneTimeToken>"
    }
  }'
```

```json
{
  "id": "pay_7Kd2mWqL9xR3",
  "status": "PENDING",
  "merchant_order_id": "US-20260623-5521",
  "country": "US",
  "amount": {
    "currency": "USD",
    "value": 2999
  },
  "checkout": {
    "session": "cs_aZ8x...Qw",
    "sdk_action_required": true
  },
  "created_at": "2026-06-23T14:02:11.203Z"
}
```

**Step 6 — Continue Payment Flow with SDK** (`SDK` · `yunoInstance.continuePayment({ showPaymentStatus: false })`)

```json
// SDK event when 3DS challenge is rendered in #yuno-action-form:
{
  "event": "ACTION_REQUIRED",
  "actionType": "THREE_D_SECURE",
  "challengeType": "CHALLENGE",
  "renderedIn": "#yuno-action-form",
  "threeDSVersion": "2.2.0"
}

// SDK event after user completes OTP at the issuing bank:
{
  "event": "ACTION_COMPLETED",
  "actionType": "THREE_D_SECURE",
  "result": "SUCCESS"
}

// → SDK fires yunoPaymentResult(status) with final status (Step 8)
```

**Step 7 — 3DS Challenge at the Issuing Bank** (`SDK` · `#yuno-action-form ← 3DS iframe injected by SDK (after yunoInstance.continuePayment())`)

```json
{
  "eci": "05",
  "authenticated": true,
  "authentication_value": "AAIBBEVEcQAAAAAAAAAAAAAAAAA=",
  "xid": "MDAwMDAwMDAwMDAxMjM0NTY3ODk=",
  "ds_transaction_id": "97267598-FAE6-48F2-8083-C23433CBEFD4"
}
```

**Step 8 — Show Payment Result** (`CB` · `yunoPaymentResult(status) + POST webhook`)

```json
// yunoPaymentResult(status) — status is a STRING directly:
"SUCCEEDED"

// (NOT an object — compare: status === 'SUCCEEDED', not status.status)

// Webhook server-to-server (POST to merchant backend):
{
  "id": "pay_7Kd2mWqL9xR3",
  "status": "SUCCEEDED",
  "sub_status": "APPROVED",
  "merchant_order_id": "US-20260623-5521",
  "amount": { "currency": "USD", "value": 2999 },
  "payment_method": {
    "type": "CARD",
    "payment_method_detail": {
      "card": {
        "card_data": {
          "brand": "VISA",
          "last_four_digits": "4242",
          "holder_name": "ALEX MORGAN"
        }
      }
    }
  },
  "created_at": "2026-06-23T14:02:11.203Z",
  "updated_at": "2026-06-23T14:02:14.203Z"
}
```
