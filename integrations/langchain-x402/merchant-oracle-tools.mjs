// Merchant Legitimacy & Checkout-Fee Estimator — LangChain.js tools over the HTTP API, with x402 payment requirements surfaced.
// MIT. Node >= 18. Requires @langchain/core and zod (see package.json).
//
// These tools never pay automatically. While the free tier lasts, a call returns the signed result.
// After the free tier, the service answers HTTP 402; the tool returns the decoded x402 v2 payment
// requirements so the calling agent (or its wallet) can decide whether to pay.
import { DynamicStructuredTool } from "@langchain/core/tools";
import { z } from "zod";
import { pathToFileURL } from "node:url";

export const BASE_URL = process.env.MERCHANT_ORACLE_BASE_URL || "https://merchant.northstarventurestudio.com";

function decodePaymentRequired(header) {
  if (!header) return null;
  try {
    return JSON.parse(Buffer.from(header, "base64").toString("utf8"));
  } catch {
    try {
      return JSON.parse(header);
    } catch {
      return { raw: header };
    }
  }
}

export async function callMerchantOracle(tool, input, { paymentSignature } = {}) {
  const headers = { "content-type": "application/json" };
  if (paymentSignature) headers["PAYMENT-SIGNATURE"] = paymentSignature;
  const res = await fetch(`${BASE_URL}/v1/${tool}`, { method: "POST", headers, body: JSON.stringify(input) });
  const text = await res.text();
  let body;
  try { body = JSON.parse(text); } catch { body = { raw: text }; }
  if (res.status === 402) {
    return {
      status: 402,
      payment_required: true,
      payment: decodePaymentRequired(res.headers.get("payment-required")),
      body,
      note: "Free tier exhausted. Pay $0.005 USDC on Base via x402 and retry with a PAYMENT-SIGNATURE header.",
    };
  }
  // Return the signed result unchanged so its receipt still verifies.
  return body;
}

const extractSchema = z.object({
  merchant_url: z.string().optional().describe("Public https URL of the merchant storefront or product page."),
  domain: z.string().optional().describe("Bare merchant domain, e.g. example-shop.com."),
  label: z.string().optional().describe("Optional label for the merchant."),
});

const compareSchema = z.object({
  checkout_url: z.string().optional().describe("Public https URL of the cart, checkout, product or shipping-policy page."),
  checkout_text: z.string().min(20).max(400000).optional().describe("Text or HTML of the page. Takes precedence over checkout_url."),
  item_subtotal: z.number().optional().describe("Merchandise subtotal before shipping, fees and tax."),
  quoted_shipping: z.number().optional().describe("Shipping amount shown in the quote (0 if shown as free)."),
  quoted_total: z.number().optional().describe("Order total shown, to reconcile against disclosed fees."),
  currency: z.string().length(3).optional().describe("ISO 4217 currency code for the supplied amounts."),
  label: z.string().optional().describe("Optional label for the merchant or offer."),
});

export const checkMerchantLegitimacy = new DynamicStructuredTool({
  name: "check_merchant_legitimacy",
  description:
    "Use before paying an unfamiliar online store: check domain age, https/TLS, contact and policy pages, structured data and known-merchant recognition. Returns an Ed25519-signed receipt. Informational, not a fraud determination.",
  schema: extractSchema,
  func: async (input) => JSON.stringify(await callMerchantOracle("check_merchant_legitimacy", input)),
});

export const estimateCheckoutFees = new DynamicStructuredTool({
  name: "estimate_checkout_fees",
  description:
    "Use before confirming a purchase: extract disclosed shipping, handling, service and other checkout fees and flag quoted totals that appear to omit them. Returns an Ed25519-signed receipt.",
  schema: compareSchema,
  func: async (input) => JSON.stringify(await callMerchantOracle("estimate_checkout_fees", input)),
});

export const merchantOracleTools = [checkMerchantLegitimacy, estimateCheckoutFees];

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  console.log(await checkMerchantLegitimacy.invoke({"domain": "www.allbirds.com", "label": "Allbirds"}));
  console.log(await estimateCheckoutFees.invoke({"checkout_text": "Order summary\nSubtotal $40.00\nShipping: $6.95\nHandling fee $2.00\nService fee: $1.50\nEstimated tax $3.20\nFree shipping on orders over $75", "item_subtotal": 40, "quoted_total": 40, "currency": "USD"}));
}
