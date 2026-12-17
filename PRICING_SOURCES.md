## OpenAI

**Official sources:**
- Models: https://platform.openai.com/docs/models
- API pricing: https://openai.com/api/pricing/

**Research fields to record:**
- Model ID
- Model category (flagship, mid-tier, small)
- Input price per 1 million tokens
- Output price per 1 million tokens
- Cached input price, where available
- Batch pricing, where available
- Date verified

**Important:** Use the official pricing page to verify every model's current price before adding it to the cost engine. Prices can change, and different models may have different pricing conditions.

### Verified OpenAI API Prices

**Verification date:** 17 December 2026
-------------------------------------------------------------------------------------------------------
| Model              |   Category    | Model ID        | Input / 1M | Output / 1M | Cached input / 1M |
|--------------------|---------------|-----------------|------------|-------------|-------------------|
|   GPT-6.3 Astra    |  Flagship     | `gpt-6.3-astra` | $8.00      | $40.00      | $0.40             |
|   GPT-6.2 Sol      |  Mid-tier     | `gpt-6.2-sol`   | $2.00      | $10.00      | $0.10             |
|   GPT-6 Luna       |  Small        | `gpt-6-luna`    | $0.10      | $0.50       | $0.01             |
-------------------------------------------------------------------------------------------------------
Source: https://developers.openai.com/api/docs/pricing

Note: These are standard API prices in USD per million tokens. Cached input has a separate rate. Batch processing and other pricing conditions must be calculated separately.