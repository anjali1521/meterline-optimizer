import { MODEL_PRICING } from "./pricing";

export function calculateCost(
  model: string,
  inputTokens: number,
  outputTokens: number,
  requests: number
) {
  const pricing = MODEL_PRICING.find((item) => item.model === model);

  if (!pricing) return null;

  const inputCost =
    (inputTokens * requests * pricing.inputPricePerMillion) / 1_000_000;

  const outputCost =
    (outputTokens * requests * pricing.outputPricePerMillion) / 1_000_000;

  return {
    inputCost,
    outputCost,
    totalCost: inputCost + outputCost,
  };
}