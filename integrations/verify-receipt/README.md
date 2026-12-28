# Receipt verifier

Zero-dependency Node.js (>= 18.4) helper that checks the Ed25519 signature on a Merchant Legitimacy & Checkout-Fee Estimator result against the public JWKS (kid `merchant-ed25519-2026-12`).

```bash
curl -s -X POST https://merchant.northstarventurestudio.com/v1/estimate_checkout_fees \
  -H 'content-type: application/json' \
  -d '{"checkout_text":"Order summary\nSubtotal $40.00\nShipping: $6.95\nHandling fee $2.00\nService fee: $1.50\nEstimated tax $3.20\nFree shipping on orders over $75","item_subtotal":40,"quoted_total":40,"currency":"USD"}' > result.json

node verify-receipt.mjs result.json
```

If no JWKS is given, the verifier fetches `https://merchant.northstarventurestudio.com/.well-known/merchant-jwks.json`. You can pass a JWKS file or URL as the second argument.

Output is JSON, for example `{"valid":true,"kid":"merchant-ed25519-2026-12"}`. Exit code 0 means valid, 1 means invalid or unverifiable, and 2 means a usage or input error.

The signature covers the canonical, key-sorted JSON of the result without its `receipt`, plus `receipt_id`, `receipt_kid`, and `issued_at` taken from the receipt.
