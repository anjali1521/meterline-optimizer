# Meterline Optimizer — Model Pricing Catalogue

The catalogue used by the application is `lib/pricing.ts`. It contains provider, model ID, quality tier, standard input/output prices, optional cached-input price and a pricing-documentation URL.

Prices are stored as USD per one million tokens. The application does not retrieve live provider prices at request time.

## Catalogue entries

| Provider | Model | Quality tier | Input / 1M | Output / 1M | Cached input / 1M |
|---|---|---|---:|---:|---:|
| OpenAI | `gpt-6.3-astra` | Frontier | $8 | $40 | $0.40 |
| OpenAI | `gpt-6.2-sol` | Balanced | $2 | $10 | $0.10 |
| OpenAI | `gpt-6-luna` | Economy | $0.10 | $0.50 | $0.01 |
| Anthropic | `claude-opus-5-5` | Frontier | $4 | $20 | $0.20 |
| Anthropic | `claude-sonnet-5-5` | Balanced | $2 | $10 | $0.10 |
| Anthropic | `claude-haiku-5-5` | Economy | $0.10 | $0.50 | $0.01 |
| Google Gemini | `gemini-3.1-pro-preview` | Frontier | $2 | $12 | $0.20 |
| Google Gemini | `gemini-3.8-flash` | Balanced | $0.75 | $3.75 | $0.075 |
| Google Gemini | `gemini-3.1-flash-lite` | Economy | $0.25 | $1.50 | $0.025 |
| Mistral | `mistral-large-4` | Frontier | $0.70 | $2.10 | $0.07 |
| Mistral | `mistral-small-4` | Balanced | $0.15 | $0.60 | $0.015 |
| Mistral | `ministral-3-3b` | Economy | $0.10 | $0.10 | $0.01 |
| DeepSeek | `deepseek-v4-pro` | Frontier | $0.66 | $1.98 | $0.022 |
| DeepSeek | `deepseek-flash` | Economy | $0.15 | $0.60 | $0.003 |
| Groq | `openai/gpt-oss-120b` | Frontier | $0.33 | $0.71 | $0.17 |
| Groq | `openai/gpt-oss-20b` | Economy | $0.17 | $0.36 | $0.09 |
| Groq | `qwen/qwen3.8-27b` | Balanced | $0.80 | $4 | no entry |

The Qwen entry is marked as a preview and is excluded from recommendations. The catalogue also contains model names whose current existence or official price should be verified; this document must not be interpreted as independent verification of those providers.

## Source links in the catalogue

- OpenAI: `https://developers.openai.com/api/docs/pricing`
- Anthropic: `https://platform.claude.com/docs/en/about-claude/pricing`
- Google Gemini: `https://ai.google.dev/gemini-api/docs/pricing`
- Mistral: `https://docs.mistral.ai/inference/pricing`
- DeepSeek: `https://api-docs.deepseek.com/quick_start/pricing/`
- Groq: `https://console.groq.com/docs/models`

These URLs are metadata on catalogue entries. The project does not automatically validate the prices against these pages.

## Cache assumptions

The engine applies caching only when the candidate has a `cachedInputPricePerMillion`. It multiplies the input cost by the repeated-prefix share, then applies the difference between standard and cached input prices.

The repeated-prefix share does not represent a measured cache-hit rate. The user enters or extracts an estimate.

## Unsupported discounts

The calculator sets batch and capacity savings to zero. It does not verify or apply:

- peak/off-peak pricing;
- batch discounts;
- reserved or committed usage;
- context-length pricing tiers;
- provider taxes or minimum charges;
- contractual discounts.

## Maintenance

Before changing `lib/pricing.ts`, confirm the exact model ID and applicable price against official documentation. Update the source URL and this catalogue together. Remove preview entries from recommendations while they have `availability: "preview"`.
