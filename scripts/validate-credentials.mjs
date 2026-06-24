#!/usr/bin/env node
/**
 * Validate Yuno Dashboard credentials with REAL sandbox/staging API calls.
 *
 * Confirms, in order:
 *   1) public-api-key + private-secret-key  → POST /v1/customers   (creates a throwaway check customer)
 *   2) account_code (account_id)            → POST /v1/checkout/sessions
 *
 * Reads the per-country test_customer / currency / amount / document_type from
 * data/countries.json so the check body is valid for the chosen country.
 *
 * Inputs via env vars (so secrets never land in argv / shell history):
 *   YUNO_PUBLIC_API_KEY, YUNO_PRIVATE_SECRET_KEY, YUNO_ACCOUNT_CODE   (required)
 *   YUNO_ENVIRONMENT  (sandbox|staging|production, default sandbox)
 *   YUNO_COUNTRY_CODE (default BR)
 *
 * Exit code 0 = valid, 1 = invalid/error. Never prints the secret key.
 */
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'

const HERE = dirname(fileURLToPath(import.meta.url))
const countries = JSON.parse(readFileSync(resolve(HERE, '../data/countries.json'), 'utf8')).countries

const PUB = (process.env.YUNO_PUBLIC_API_KEY || '').trim()
const SEC = (process.env.YUNO_PRIVATE_SECRET_KEY || '').trim()
const ACC = (process.env.YUNO_ACCOUNT_CODE || '').trim()
const ENV = (process.env.YUNO_ENVIRONMENT || 'sandbox').trim()
const CC  = (process.env.YUNO_COUNTRY_CODE || 'BR').trim().toUpperCase()

const API = ENV === 'production' ? 'https://api.y.uno'
          : ENV === 'staging'    ? 'https://api-staging.y.uno'
          :                        'https://api-sandbox.y.uno'

const mask = (s) => !s ? '(empty)' : s.length <= 10 ? '***' : s.slice(0, 6) + '…' + s.slice(-4)
const fail = (msg) => { console.error(`\n✗ ${msg}`); process.exit(1) }

if (!PUB || !SEC || !ACC) {
  fail('Missing one of YUNO_PUBLIC_API_KEY / YUNO_PRIVATE_SECRET_KEY / YUNO_ACCOUNT_CODE.')
}
if (typeof fetch !== 'function') fail('Node 18+ required (global fetch unavailable).')
const c = countries[CC]
if (!c) fail(`Unknown country ${CC}. Add a preset to data/countries.json first.`)

const headers = {
  'Content-Type': 'application/json',
  'public-api-key': PUB,
  'private-secret-key': SEC,
}

function errMsg(d, status) {
  return (d && (d.message || d.error_description || d.error || d.title
    || (d.messages && d.messages[0]) || (d.errors && d.errors[0] && d.errors[0].message)))
    || `HTTP ${status}`
}

async function main() {
  console.log(`\nValidating credentials → ${API}  (country ${CC}, env ${ENV})`)
  console.log(`  public-api-key:    ${mask(PUB)}`)
  console.log(`  private-secret-key:${mask(SEC)}`)
  console.log(`  account_code:      ${mask(ACC)}`)

  const t = c.test_customer
  const stamp = Date.now()
  const customerBody = {
    merchant_customer_id: `credcheck-${stamp}`,
    first_name: t.first_name, last_name: t.last_name,
    email: `credcheck-${stamp}@example.com`,
    country: CC,
    phone: { country_code: c.phone_country_code, number: t.phone_national },
  }
  if (c.default_document_type) {
    customerBody.document = { document_type: c.default_document_type, document_number: t.document_number }
  }

  // 1) keys → POST /v1/customers
  let r = await fetch(`${API}/v1/customers`, { method: 'POST', headers, body: JSON.stringify(customerBody) })
  let d = await r.json().catch(() => ({}))
  if (!r.ok) {
    if (r.status === 401 || r.status === 403) fail(`Keys rejected (HTTP ${r.status}): ${errMsg(d, r.status)}. Check public/private key and environment (${ENV}).`)
    fail(`POST /v1/customers failed (HTTP ${r.status}): ${errMsg(d, r.status)}`)
  }
  const customerId = d.id
  console.log(`  ✓ keys OK — customer created (${mask(customerId || '')})`)

  // 2) account_code → POST /v1/checkout/sessions
  const sessionBody = {
    merchant_order_id: `credcheck-${stamp}`,
    payment_description: 'Credential check',
    country: CC,
    amount: { currency: c.currency, value: c.amount_example_cents },
    customer_id: customerId,
    account_id: ACC,
  }
  r = await fetch(`${API}/v1/checkout/sessions`, { method: 'POST', headers, body: JSON.stringify(sessionBody) })
  d = await r.json().catch(() => ({}))
  if (!r.ok) {
    fail(`account_code rejected (HTTP ${r.status}): ${errMsg(d, r.status)}. Check the account code is for env "${ENV}" and country ${CC}.`)
  }
  console.log(`  ✓ account_code OK — checkout session created (${mask(d.checkout_session || '')})`)
  console.log(`\n✓ All credentials valid for ${CC} on ${ENV}.\n`)
  process.exit(0)
}

main().catch((e) => fail(`Unexpected error: ${e.message}`))
