# Claude MCP setup

Merchant Legitimacy & Checkout-Fee Estimator is a remote Streamable HTTP MCP server. No API key is needed for the free tier (10 calls/day per IP across both tools, then paid per call via x402 on Base).

Endpoint: `https://merchant.northstarventurestudio.com/mcp`

## Claude Code

```bash
claude mcp add --transport http merchant-oracle https://merchant.northstarventurestudio.com/mcp
claude mcp list
```

## Claude Desktop

Add to `claude_desktop_config.json` (Settings, Developer, Edit Config). Claude Desktop connects to remote servers through `mcp-remote`:

```json
{
  "mcpServers": {
    "merchant-oracle": {
      "command": "npx",
      "args": [
        "-y",
        "mcp-remote",
        "https://merchant.northstarventurestudio.com/mcp"
      ]
    }
  }
}
```

Restart Claude Desktop after saving.

## Tools

- `check_merchant_legitimacy` — `{"domain":"www.allbirds.com","label":"Allbirds"}`
- `estimate_checkout_fees` — `{"checkout_text":"Order summary\nSubtotal $40.00\nShipping: $6.95\nHandling fee $2.00\nService fee: $1.50\nEstimated tax $3.20\nFree shipping on orders over $75","item_subtotal":40,"quoted_total":40,"currency":"USD"}`

Ask, for example: "How old is this store's domain, does it publish a returns policy, and does the checkout total include all disclosed fees?"

Each result includes an Ed25519-signed receipt. Verify it with [`../verify-receipt`](../verify-receipt/README.md).
