export type ModelPricing = {
  provider: string;
  model: string;
  inputPricePerMillion: number;
  outputPricePerMillion: number;
};

export const MODEL_PRICING: ModelPricing[] = [];