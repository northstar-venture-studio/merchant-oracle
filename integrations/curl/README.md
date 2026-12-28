# curl examples

Base URL: `https://merchant.northstarventurestudio.com`

## Health and discovery

```bash
curl -s https://merchant.northstarventurestudio.com/health
curl -s https://merchant.northstarventurestudio.com/llms.txt
curl -s https://merchant.northstarventurestudio.com/v1/signals
curl -s https://merchant.northstarventurestudio.com/.well-known/merchant-jwks.json
```

## check_merchant_legitimacy

```bash
curl -s -X POST https://merchant.northstarventurestudio.com/v1/check_merchant_legitimacy \
  -H 'content-type: application/json' \
  -d '{"domain":"www.allbirds.com","label":"Allbirds"}'
```

## estimate_checkout_fees

```bash
curl -s -X POST https://merchant.northstarventurestudio.com/v1/estimate_checkout_fees \
  -H 'content-type: application/json' \
  -d '{"checkout_text":"Order summary\nSubtotal $40.00\nShipping: $6.95\nHandling fee $2.00\nService fee: $1.50\nEstimated tax $3.20\nFree shipping on orders over $75","item_subtotal":40,"quoted_total":40,"currency":"USD"}'
```

| Parameter | Tool | Meaning |
| --- | --- | --- |
| `merchant_url` | `check_merchant_legitimacy` | Public https URL of the storefront or product page |
| `domain` | `check_merchant_legitimacy` | Bare merchant domain, checked as `https://domain/` |
| `checkout_url` | `estimate_checkout_fees` | Public https URL of the cart, checkout, product or shipping-policy page |
| `checkout_text` | `estimate_checkout_fees` | Text or HTML of the page, 20 to 400,000 characters. Takes precedence over `checkout_url` |
| `item_subtotal` | `estimate_checkout_fees` | Merchandise subtotal before shipping, fees and tax |
| `quoted_shipping` | `estimate_checkout_fees` | Shipping amount shown in the quote (0 if shown as free) |
| `quoted_total` | `estimate_checkout_fees` | Order total shown, to reconcile against disclosed fees |
| `currency` | `estimate_checkout_fees` | ISO 4217 currency code for the supplied amounts |
| `label` | both | Optional label for the merchant or offer |

## MCP over JSON-RPC

```bash
curl -s https://merchant.northstarventurestudio.com/mcp \
  -H 'content-type: application/json' \
  -H 'accept: application/json, text/event-stream' \
  -d '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-06-18","capabilities":{},"clientInfo":{"name":"curl","version":"1.0"}}}'

curl -s https://merchant.northstarventurestudio.com/mcp \
  -H 'content-type: application/json' \
  -H 'accept: application/json, text/event-stream' \
  -d '{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"check_merchant_legitimacy","arguments":{"domain":"www.allbirds.com","label":"Allbirds"}}}'
```

## Paid calls (x402 v2)

The tools share 10 free calls/day per IP, then cost $0.005 USDC per call on Base. Once the free tier is used, the service returns HTTP 402 with a `PAYMENT-REQUIRED` header. A paying client retries with a `PAYMENT-SIGNATURE` header, and a settled response includes `PAYMENT-RESPONSE`.
