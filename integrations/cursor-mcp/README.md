# Cursor MCP setup

Endpoint (Streamable HTTP, no API key for the free tier): `https://merchant.northstarventurestudio.com/mcp`

## Add the server

Add to `.cursor/mcp.json` (project) or `~/.cursor/mcp.json` (global). A copy is in [`mcp.snippet.json`](mcp.snippet.json).

```json
{
  "mcpServers": {
    "merchant-oracle": {
      "url": "https://merchant.northstarventurestudio.com/mcp"
    }
  }
}
```

Then open Cursor Settings, MCP, and confirm `merchant-oracle` shows its two tools.

## Optional rule

Copy [`merchant.mdc`](merchant.mdc) to `.cursor/rules/merchant.mdc` so the agent uses Merchant Legitimacy & Checkout-Fee Estimator at the right moment.

## Tools

- `check_merchant_legitimacy` — `merchant_url` (public https URL) or `domain`; optional `label`
- `estimate_checkout_fees` — `checkout_url` or `checkout_text`; optional `item_subtotal`, `quoted_shipping`, `quoted_total`, `currency`, `label`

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

Free tier: 10 calls/day per IP across both tools, then paid per call via x402 on Base.
