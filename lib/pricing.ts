
export type QualityTier = "frontier" | "balanced" | "economy";

export type ModelPricing = {
  provider: string;
  model: string;
  inputPricePerMillion: number;
  outputPricePerMillion: number;
  cachedInputPricePerMillion?: number;
  qualityTier: QualityTier;
  pricingSource: string;
  availability?: "production" | "preview";
};

const OPENAI_PRICING =
  "https://developers.openai.com/api/docs/pricing";

const ANTHROPIC_PRICING =
  "https://platform.claude.com/docs/en/about-claude/pricing";

const GOOGLE_PRICING =
  "https://ai.google.dev/gemini-api/docs/pricing";

const MISTRAL_PRICING =
  "https://docs.mistral.ai/inference/pricing";

const DEEPSEEK_PRICING =
  "https://api-docs.deepseek.com/quick_start/pricing/";

const GROQ_PRICING =
  "https://console.groq.com/docs/models";

export const MODEL_PRICING: ModelPricing[] = [
  // OPENAI
  {
    provider: "OpenAI",
    model: "gpt-6.3-astra",
    inputPricePerMillion: 8,
    outputPricePerMillion: 40,
    cachedInputPricePerMillion: 0.4,
    qualityTier: "frontier",
    pricingSource: OPENAI_PRICING,
  },
  {
    provider: "OpenAI",
    model: "gpt-6.2-sol",
    inputPricePerMillion: 2,
    outputPricePerMillion: 10,
    cachedInputPricePerMillion: 0.1,
    qualityTier: "balanced",
    pricingSource: OPENAI_PRICING,
  },
  {
    provider: "OpenAI",
    model: "gpt-6-luna",
    inputPricePerMillion: 0.1,
    outputPricePerMillion: 0.5,
    cachedInputPricePerMillion: 0.01,
    qualityTier: "economy",
    pricingSource: OPENAI_PRICING,
  },

  // ANTHROPIC
  {
    provider: "Anthropic",
    model: "claude-opus-5-5",
    inputPricePerMillion: 4,
    outputPricePerMillion: 20,
    cachedInputPricePerMillion: 0.2,
    qualityTier: "frontier",
    pricingSource: ANTHROPIC_PRICING,
  },
  {
    provider: "Anthropic",
    model: "claude-sonnet-5-5",
    inputPricePerMillion: 2,
    outputPricePerMillion: 10,
    cachedInputPricePerMillion: 0.1,
    qualityTier: "balanced",
    pricingSource: ANTHROPIC_PRICING,
  },
  {
    provider: "Anthropic",
    model: "claude-haiku-5-5",
    inputPricePerMillion: 0.1,
    outputPricePerMillion: 0.5,
    cachedInputPricePerMillion: 0.01,
    qualityTier: "economy",
    pricingSource: ANTHROPIC_PRICING,
  },

  // GOOGLE GEMINI
  {
    provider: "Google Gemini",
    model: "gemini-3.1-pro-preview",
    inputPricePerMillion: 2,
    outputPricePerMillion: 12,
    cachedInputPricePerMillion: 0.2,
    qualityTier: "frontier",
    pricingSource: GOOGLE_PRICING,
  },
  {
    provider: "Google Gemini",
    model: "gemini-3.8-flash",
    inputPricePerMillion: 0.75,
    outputPricePerMillion: 3.75,
    cachedInputPricePerMillion: 0.075,
    qualityTier: "balanced",
    pricingSource: GOOGLE_PRICING,
  },
  {
    provider: "Google Gemini",
    model: "gemini-3.1-flash-lite",
    inputPricePerMillion: 0.25,
    outputPricePerMillion: 1.5,
    cachedInputPricePerMillion: 0.025,
    qualityTier: "economy",
    pricingSource: GOOGLE_PRICING,
  },

  // MISTRAL
  {
    provider: "Mistral",
    model: "mistral-large-4",
    inputPricePerMillion: 0.7,
    outputPricePerMillion: 2.1,
    cachedInputPricePerMillion: 0.07,
    qualityTier: "frontier",
    pricingSource: MISTRAL_PRICING,
  },
  {
    provider: "Mistral",
    model: "mistral-small-4",
    inputPricePerMillion: 0.15,
    outputPricePerMillion: 0.6,
    qualityTier: "balanced",
    pricingSource: MISTRAL_PRICING,
  },
  {
    provider: "Mistral",
    model: "ministral-3-3b",
    inputPricePerMillion: 0.1,
    outputPricePerMillion: 0.1,
    cachedInputPricePerMillion: 0.01,
    qualityTier: "economy",
    pricingSource: MISTRAL_PRICING,
  },

  // DEEPSEEK
  // Off-peak prices. Peak rates can be 2x higher.
  {
    provider: "DeepSeek",
    model: "deepseek-v4-pro",
    inputPricePerMillion: 0.66,
    outputPricePerMillion: 1.98,
    cachedInputPricePerMillion: 0.022,
    qualityTier: "frontier",
    pricingSource: DEEPSEEK_PRICING,
  },
  {
    provider: "DeepSeek",
    model: "deepseek-flash",
    inputPricePerMillion: 0.15,
    outputPricePerMillion: 0.6,
    cachedInputPricePerMillion: 0.003,
    qualityTier: "economy",
    pricingSource: DEEPSEEK_PRICING,
  },

  // GROQ-HOSTED OPEN-WEIGHT MODELS
  {
    provider: "Groq",
    model: "openai/gpt-oss-120b",
    inputPricePerMillion: 0.33,
    outputPricePerMillion: 0.71,
    cachedInputPricePerMillion: 0.17,
    qualityTier: "frontier",
    pricingSource: GROQ_PRICING,
  },
  {
    provider: "Groq",
    model: "openai/gpt-oss-20b",
    inputPricePerMillion: 0.17,
    outputPricePerMillion: 0.36,
    cachedInputPricePerMillion: 0.09,
    qualityTier: "economy",
    pricingSource: GROQ_PRICING,
  },
  {
    // Preview model: priced, but not recommended for production workloads.
    provider: "Groq",
    model: "qwen/qwen3.8-27b",
    inputPricePerMillion: 0.8,
    outputPricePerMillion: 4,
    qualityTier: "balanced",
    pricingSource: GROQ_PRICING,
    availability: "preview",
  },
];
