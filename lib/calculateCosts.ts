
import { MODEL_PRICING, type ModelPricing } from "./pricing";

export type WorkloadInput = {
  provider: string | null;
  model: string | null;
  monthlyRequests: number | "";
  inputTokens: number | "";
  outputTokens: number | "";
  repeatedPrefixShare?: number | "";
  batchEligibleShare?: number | "";
  qualityRequirement?: string | null;
};

function normalize(value: string) {
  return value.trim().toLowerCase().replace(/[^a-z0-9]/g, "");
}

export function findModelPricing(
  provider: string | null,
  model: string | null
): ModelPricing | undefined {
  if (!provider || !model) return undefined;

  return MODEL_PRICING.find(
    (item) =>
      normalize(item.provider) === normalize(provider) &&
      normalize(item.model) === normalize(model)
  );
}

function numeric(value: number | "" | null | undefined): number {
  return typeof value === "number" && Number.isFinite(value)
    ? Math.max(0, value)
    : 0;
}

// Accepts either 0–1 or 0–100 percentages.
function share(value: number | "" | null | undefined): number {
  const amount = numeric(value);
  return Math.min(1, amount > 1 ? amount / 100 : amount);
}

function calculateCachingSavings(
  pricing: ModelPricing,
  inputCost: number,
  repeatedPrefixShare: number
): number {
  if (
    pricing.cachedInputPricePerMillion === undefined ||
    pricing.inputPricePerMillion <= 0
  ) {
    return 0;
  }

  const cacheSavings =
    inputCost *
    repeatedPrefixShare *
    (1 -
      pricing.cachedInputPricePerMillion /
        pricing.inputPricePerMillion);

  return Math.max(0, Math.min(inputCost, cacheSavings));
}

function estimateMonthlySpend(
  pricing: ModelPricing,
  inputTokens: number,
  outputTokens: number,
  requests: number,
  repeatedPrefixShare: number
) {
  const inputCost =
    (inputTokens * requests * pricing.inputPricePerMillion) / 1_000_000;

  const outputCost =
    (outputTokens * requests * pricing.outputPricePerMillion) / 1_000_000;

  const currentSpend = inputCost + outputCost;

  const cachingSavings = calculateCachingSavings(
    pricing,
    inputCost,
    repeatedPrefixShare
  );

  return {
    inputCost,
    outputCost,
    currentSpend,
    cachingSavings,
    estimatedSpend: Math.max(0, currentSpend - cachingSavings),
  };
}

export function calculateCost(
  provider: string,
  model: string,
  inputTokens: number,
  outputTokens: number,
  requests: number
) {
  const pricing = findModelPricing(provider, model);

  if (!pricing) return null;

  const safeInputTokens = numeric(inputTokens);
  const safeOutputTokens = numeric(outputTokens);
  const safeRequests = numeric(requests);

  const inputCost =
    (safeInputTokens * safeRequests * pricing.inputPricePerMillion) /
    1_000_000;

  const outputCost =
    (safeOutputTokens * safeRequests * pricing.outputPricePerMillion) /
    1_000_000;

  return {
    inputCost,
    outputCost,
    totalCost: inputCost + outputCost,
  };
}

export function calculateWorkloadCosts(workload: WorkloadInput) {
  const provider = workload.provider ?? "";
  const model = workload.model ?? "";
  const pricing = findModelPricing(provider, model);

  if (!pricing) {
    return {
      pricingFound: false as const,
      provider,
      model,
      currentSpend: 0,
      optimizedSpend: 0,
      savings: 0,
      inputCost: 0,
      outputCost: 0,
      cachingSavings: 0,
      batchSavings: 0,
      capacitySavings: 0,
      message: "Pricing unavailable for this provider/model combination.",
    };
  }

  const requests = numeric(workload.monthlyRequests);
  const inputTokens = numeric(workload.inputTokens);
  const outputTokens = numeric(workload.outputTokens);
  const repeatedShare = share(workload.repeatedPrefixShare);

  const estimate = estimateMonthlySpend(
    pricing,
    inputTokens,
    outputTokens,
    requests,
    repeatedShare
  );

  // Batch savings are disabled until verified provider-specific
  // batch pricing and eligibility rules are implemented.
  const batchSavings = 0;

  // No committed-capacity discount without explicit user confirmation.
  const capacitySavings = 0;

  const optimizedSpend = Math.max(
    0,
    estimate.currentSpend -
      estimate.cachingSavings -
      batchSavings -
      capacitySavings
  );

  return {
    pricingFound: true as const,
    provider,
    model,
    currentSpend: estimate.currentSpend,
    optimizedSpend,
    savings: estimate.currentSpend - optimizedSpend,
    inputCost: estimate.inputCost,
    outputCost: estimate.outputCost,
    cachingSavings: estimate.cachingSavings,
    batchSavings,
    capacitySavings,
    message: null,
  };
}

function getAllowedTiers(qualityRequirement?: string | null) {
  const quality = normalize(qualityRequirement ?? "");

  if (
    quality.includes("frontier") ||
    quality.includes("muststay") ||
    quality.includes("highest")
  ) {
    return ["frontier"];
  }

  if (
    quality.includes("economy") ||
    quality.includes("cheapest") ||
    quality.includes("lowest")
  ) {
    return ["frontier", "balanced", "economy"];
  }

  // Balanced quality, good enough, and unspecified quality.
  return ["frontier", "balanced"];
}

export function getModelRecommendations(workload: WorkloadInput) {
  const currentPricing = findModelPricing(
    workload.provider,
    workload.model
  );

  // Never recommend alternatives if current model pricing is unknown.
  if (!currentPricing) return [];

  const allowedTiers = getAllowedTiers(workload.qualityRequirement);

  const requests = numeric(workload.monthlyRequests);
  const inputTokens = numeric(workload.inputTokens);
  const outputTokens = numeric(workload.outputTokens);
  const repeatedShare = share(workload.repeatedPrefixShare);

  const currentEstimate = estimateMonthlySpend(
    currentPricing,
    inputTokens,
    outputTokens,
    requests,
    repeatedShare
  );

  if (currentEstimate.estimatedSpend <= 0) return [];

  return MODEL_PRICING
    .filter((candidate) => {
      const isAllowedTier = allowedTiers.includes(candidate.qualityTier);

      const isProductionModel =
        candidate.availability !== "preview";

      const isDifferentModel = !(
        normalize(candidate.provider) ===
          normalize(currentPricing.provider) &&
        normalize(candidate.model) === normalize(currentPricing.model)
      );

      return isAllowedTier && isProductionModel && isDifferentModel;
    })
    .map((candidate) => {
      const estimate = estimateMonthlySpend(
        candidate,
        inputTokens,
        outputTokens,
        requests,
        repeatedShare
      );

      return {
        ...candidate,
        estimatedMonthlyCost: estimate.estimatedSpend,
      };
    })
    // Only recommend alternatives that are cheaper after
    // applying the same estimated caching assumption.
    .filter(
      (item) =>
        item.estimatedMonthlyCost < currentEstimate.estimatedSpend
    )
    .sort(
      (a, b) =>
        a.estimatedMonthlyCost - b.estimatedMonthlyCost
    )
    .slice(0, 3);
}
