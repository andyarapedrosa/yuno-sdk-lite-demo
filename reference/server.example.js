/**
 * Yuno SDK Lite — LIVE demo backend (agnostic template).
 *
 * Holds the PRIVATE key server-side (never sent to the browser) and exposes three
 * routes the frontend calls. Country / currency / keys all come from .env — nothing
 * merchant- or country-specific is hardcoded here.
 *
 *   npm install express dotenv && node server.js   →   http://localhost:3033
 *
 * .env (written by scripts/setup-credentials.sh, gitignored):
 *   YUNO_ENVIRONMENT, YUNO_PUBLIC_API_KEY, YUNO_PRIVATE_SECRET_KEY,
 *   YUNO_ACCOUNT_CODE, YUNO_COUNTRY_CODE, YUNO_CURRENCY, PORT
 */
require('dotenv').config({ path: require('path').resolve(__dirname, '.env') })
const express = require('express')
const path = require('path')
const crypto = require('crypto')

const app = express()
app.use(express.json())
app.use(express.static(path.join(__dirname, 'public')))

const PORT     = process.env.PORT || 3033
const ENV      = process.env.YUNO_ENVIRONMENT || 'sandbox'
const ACCOUNT  = process.env.YUNO_ACCOUNT_CODE?.trim()
const PUB_KEY  = process.env.YUNO_PUBLIC_API_KEY?.trim()
const SEC_KEY  = process.env.YUNO_PRIVATE_SECRET_KEY?.trim()
const COUNTRY  = process.env.YUNO_COUNTRY_CODE || 'BR'
const CURRENCY = process.env.YUNO_CURRENCY || 'BRL'

const API_BASE = ENV === 'production' ? 'https://api.y.uno'
               : ENV === 'staging'    ? 'https://api-staging.y.uno'
               :                        'https://api-sandbox.y.uno'

const HEADERS = () => ({
  'Content-Type': 'application/json',
  'public-api-key': PUB_KEY,
  'private-secret-key': SEC_KEY,
})

// API errors vary by acquirer — extract defensively (never assume one shape).
function pickErr(d, status) {
  return (d && (d.message || d.error_description || d.error || d.title
    || d.messages?.[0] || d.errors?.[0]?.message)) || `API ${status}`
}

async function yuno(method, endpoint, body, idem) {
  const headers = HEADERS()
  if (idem) headers['X-Idempotency-Key'] = idem
  const res = await fetch(`${API_BASE}${endpoint}`, {
    method, headers, body: body ? JSON.stringify(body) : undefined,
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) { const e = new Error(pickErr(data, res.status)); e.body = data; e.status = res.status; throw e }
  return data
}

// 1) create customer (+ checkout session). `document` is included only when the
//    frontend sends one — markets that need no document (e.g. US) simply omit it.
app.post('/api/session', async (req, res) => {
  try {
    const { firstName, lastName, email, documentType, documentNumber, phoneCountryCode, phone, amount } = req.body
    const customerPayload = {
      merchant_customer_id: `demo-${Date.now()}`,
      first_name: firstName || 'Demo', last_name: lastName || 'Customer',
      email: email || `demo-${Date.now()}@example.com`,
      country: COUNTRY,
    }
    if (documentType && documentNumber) {
      customerPayload.document = { document_type: documentType, document_number: documentNumber }
    }
    if (phone) customerPayload.phone = { country_code: phoneCountryCode || '1', number: phone }

    const customer = await yuno('POST', '/v1/customers', customerPayload)
    const orderId = `demo-order-${Date.now()}`
    const session = await yuno('POST', '/v1/checkout/sessions', {
      merchant_order_id: orderId,
      payment_description: 'Yuno SDK Lite demo',
      country: COUNTRY,
      amount: { currency: CURRENCY, value: amount || 5000 },
      customer_id: customer.id,
      account_id: ACCOUNT,
    })
    res.json({
      publicApiKey: PUB_KEY,                 // only the PUBLIC key reaches the browser
      checkoutSession: session.checkout_session,
      merchantOrderId: orderId, customerId: customer.id,
      amount: session.amount || { currency: CURRENCY, value: amount || 5000 },
      country: COUNTRY,
    })
  } catch (err) { console.error('[/api/session]', err.message); res.status(502).json({ error: err.message, detail: err.body }) }
})

// 2) list payment methods for the session
app.get('/api/payment-methods', async (req, res) => {
  try {
    const { session } = req.query
    if (!session) return res.status(400).json({ error: 'session query param required' })
    res.json(await yuno('GET', `/v1/checkout/sessions/${session}/payment-methods`))
  } catch (err) { console.error('[/api/payment-methods]', err.message); res.status(502).json({ error: err.message }) }
})

// 3) create payment with the One Time Token from the SDK
app.post('/api/pay', async (req, res) => {
  try {
    const { oneTimeToken, checkoutSession, merchantOrderId, amount, customerId, paymentMethodType } = req.body
    const payment = await yuno('POST', '/v1/payments', {
      account_id: ACCOUNT,
      merchant_order_id: merchantOrderId,
      country: COUNTRY,
      description: 'Yuno SDK Lite demo',
      amount: amount || { currency: CURRENCY, value: 5000 },
      customer_payer: { id: customerId },                       // only the id — never the full object again
      checkout: { session: checkoutSession },
      payment_method: { type: paymentMethodType || 'CARD', token: oneTimeToken },  // OTT goes here
      workflow: 'SDK_CHECKOUT',
    }, crypto.randomUUID())
    res.json(payment)
  } catch (err) { console.error('[/api/pay]', err.message); res.status(502).json({ error: err.message, detail: err.body }) }
})

app.listen(PORT, () => {
  if (!PUB_KEY || !SEC_KEY || !ACCOUNT) {
    console.warn('⚠  Missing credentials in .env — run scripts/setup-credentials.sh first.')
  }
  console.log(`Yuno SDK Lite demo · ${ENV} · ${COUNTRY}/${CURRENCY} · http://localhost:${PORT}`)
})
