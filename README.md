# Merchant Legitimacy & Checkout-Fee Estimator

[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-northstar-venture-studio-merchant-oracle-b361f84c/badge.svg)](https://www.tensorblock.co/mcp/servers/github-northstar-venture-studio-merchant-oracle-b361f84c)

Deterministic merchant legitimacy signals and checkout-fee estimates for shopping agents, before they pay an unfamiliar online store.

- **`check_merchant_legitimacy`**: takes a public https `merchant_url` or a bare `domain` and collects public signals about the storefront: domain registration date and age from RDAP, https/TLS reachability and http-to-https redirection, presence of contact, returns/refund, privacy and terms pages, schema.org structured data, and recognition as a known major marketplace or retailer. Returns a 0-100 signal score, a per-signal breakdown, a concern level (`LOWER_CONCERN`, `MIXED`, `ELEVATED_CONCERN` or `UNVERIFIED`), red flags and positive signals.
- **`estimate_checkout_fees`**: extracts disclosed fees from an https `checkout_url` or pasted `checkout_text`: shipping, free-shipping thresholds, handling, service, convenience, processing, platform and card fees, surcharges, duties/import fees, and sales tax/VAT, each with quoted evidence. Flags a `quoted_total` or `quoted_shipping` that appears to omit disclosed fees. Amounts only calculated at checkout are returned as `null`.

Every result carries an Ed25519-signed receipt (kid `merchant-ed25519-2026-12`).

This repository is the free MIT integration pack: client configuration for Claude and Cursor, a LangChain / x402 example, curl examples, and a receipt verifier. The hosted server is the product; no API key is required for the free tier.

- Live service: https://merchant.northstarventurestudio.com
- MCP endpoint (Streamable HTTP): `https://merchant.northstarventurestudio.com/mcp`

## Tools and pricing

| Tool | Input | Direct API price |
| --- | --- | --- |
| `check_merchant_legitimacy` | `merchant_url` (public https URL) or `domain`; optional `label` | 10 free calls/day per IP, then $0.005 USDC |
| `estimate_checkout_fees` | `checkout_url` or `checkout_text`; optional `item_subtotal`, `quoted_shipping`, `quoted_total`, `currency`, `label` | 10 free calls/day per IP, then $0.005 USDC |

The direct free tier is shared across both tools and counted per IP per UTC day (IPv6 bucketed by /64). Paid direct calls settle in USDC on Base via x402 v2.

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

## Install the MCP server

### Claude Code

```bash
claude mcp add --transport http merchant-oracle https://merchant.northstarventurestudio.com/mcp
```

See [`integrations/claude-mcp`](integrations/claude-mcp/README.md) for Claude Desktop.

### Cursor

Add to `.cursor/mcp.json` (project) or `~/.cursor/mcp.json` (global):

```json
{
  "mcpServers": {
    "merchant-oracle": {
      "url": "https://merchant.northstarventurestudio.com/mcp"
    }
  }
}
```

See [`integrations/cursor-mcp`](integrations/cursor-mcp/README.md).

### VS Code (GitHub Copilot)

Add to `.vscode/mcp.json`:

```json
{
  "servers": {
    "merchant-oracle": {
      "type": "http",
      "url": "https://merchant.northstarventurestudio.com/mcp"
    }
  }
}
```

## HTTP and x402

```bash
curl -s -X POST https://merchant.northstarventurestudio.com/v1/check_merchant_legitimacy \
  -H 'content-type: application/json' \
  -d '{"domain":"www.allbirds.com","label":"Allbirds"}'

curl -s -X POST https://merchant.northstarventurestudio.com/v1/estimate_checkout_fees \
  -H 'content-type: application/json' \
  -d '{"checkout_text":"Order summary\nSubtotal $40.00\nShipping: $6.95\nHandling fee $2.00\nService fee: $1.50\nEstimated tax $3.20\nFree shipping on orders over $75","item_subtotal":40,"quoted_total":40,"currency":"USD"}'
```

After the free tier, the service returns HTTP 402 with a `PAYMENT-REQUIRED` header (x402 v2). Retry with a `PAYMENT-SIGNATURE` header; a settled response includes `PAYMENT-RESPONSE`.

## LangChain / x402

```js
import { checkMerchantLegitimacy, estimateCheckoutFees } from "./integrations/langchain-x402/merchant-oracle-tools.mjs";

const first = JSON.parse(await checkMerchantLegitimacy.invoke({"domain": "www.allbirds.com", "label": "Allbirds"}));
const result = JSON.parse(await estimateCheckoutFees.invoke({"checkout_text": "Order summary\nSubtotal $40.00\nShipping: $6.95\nHandling fee $2.00\nService fee: $1.50\nEstimated tax $3.20\nFree shipping on orders over $75", "item_subtotal": 40, "quoted_total": 40, "currency": "USD"}));
if (result.payment_required) {
  // result.payment lists the x402 requirements; nothing is paid automatically.
} else {
  console.log(result);
}
```

See [`integrations/langchain-x402`](integrations/langchain-x402/README.md) for installation.

## Integration kits

| Kit | Path | What it does |
| --- | --- | --- |
| Claude MCP | [`integrations/claude-mcp`](integrations/claude-mcp/README.md) | Adds the remote MCP server to Claude Code and Claude Desktop. |
| Cursor MCP | [`integrations/cursor-mcp`](integrations/cursor-mcp/README.md) | Adds the remote MCP server to Cursor, with a rule for agents. |
| LangChain / x402 | [`integrations/langchain-x402`](integrations/langchain-x402/README.md) | LangChain.js tools that surface x402 payment requirements instead of paying automatically. |
| curl | [`integrations/curl`](integrations/curl/README.md) | Plain HTTP and MCP JSON-RPC examples. |
| Receipt verifier | [`integrations/verify-receipt`](integrations/verify-receipt/README.md) | Verifies Ed25519 receipts against the public JWKS. |

## Verify a receipt

```bash
curl -s -X POST https://merchant.northstarventurestudio.com/v1/check_merchant_legitimacy \
  -H 'content-type: application/json' \
  -d '{"domain":"www.allbirds.com","label":"Allbirds"}' > result.json

node integrations/verify-receipt/verify-receipt.mjs result.json https://merchant.northstarventurestudio.com/.well-known/merchant-jwks.json
```

Exit code 0 means the signature is valid for kid `merchant-ed25519-2026-12`.

## Discovery

- Agent discovery: [`/llms.txt`](https://merchant.northstarventurestudio.com/llms.txt), [`/.well-known/mcp.json`](https://merchant.northstarventurestudio.com/.well-known/mcp.json), [`/.well-known/agent.json`](https://merchant.northstarventurestudio.com/.well-known/agent.json), [`/.well-known/agent-card.json`](https://merchant.northstarventurestudio.com/.well-known/agent-card.json), [`/openapi.json`](https://merchant.northstarventurestudio.com/openapi.json)
- Signal catalog: [`/v1/signals`](https://merchant.northstarventurestudio.com/v1/signals)
- Health: [`/health`](https://merchant.northstarventurestudio.com/health)
- Receipt public key: [`/.well-known/merchant-jwks.json`](https://merchant.northstarventurestudio.com/.well-known/merchant-jwks.json)
- MCP Registry manifest: [`server.json`](server.json), name `io.github.northstar-venture-studio/merchant-oracle`

## Data

The service uses deterministic signals only, with no LLM calls and no paid APIs. Domain age comes from public RDAP through the IANA RDAP bootstrap registry. The list of major marketplaces and retailers was compiled on 2026-12-28. URL fetches are https-only, reject private, local and IP-literal hosts, and re-validate every redirect. Unavailable signals are `null` or UNVERIFIED, never guessed.

Some country-code domains publish no RDAP service. TLS is reported only as accepted, failed or unverified; certificate expiry dates are not read. JavaScript-rendered or bot-protected pages can leave policy pages UNVERIFIED. Policy-page detection is keyword based, and fee parsing sees only amounts written in the page text. PDFs are not parsed. Signals describe the domain, not third-party sellers on a marketplace. Informational only; not a fraud determination.

## License

The integration pack in this repository is MIT licensed. See [LICENSE](LICENSE).
