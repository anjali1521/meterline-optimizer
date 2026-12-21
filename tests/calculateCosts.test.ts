
import { describe, expect, it } from "vitest";
import {
  findModelPricing,
  calculateCost,
  calculateWorkloadCosts,
  getModelRecommendations,
} from "../lib/calculateCosts";

describe("Model pricing", () => {
  it("finds a model using its provider and model name", () => {
    const pricing = findModelPricing("OpenAI", "gpt-6.3-astra");

    expect(pricing).toBeDefined();
    expect(pricing?.inputPricePerMillion).toBe(8);
    expect(pricing?.outputPricePerMillion).toBe(40);
  });

  it("returns undefined for an unknown model", () => {
    expect(
      findModelPricing("Unknown", "unknown-model")
    ).toBeUndefined();
  });
});

describe("Cost calculation", () => {
  it("calculates input and output costs correctly", () => {
    const result = calculateCost(
      "OpenAI",
      "gpt-6.3-astra",
      1_000_000,
      500_000,
      1
    );

    expect(result).not.toBeNull();
    expect(result?.inputCost).toBeCloseTo(8);
    expect(result?.outputCost).toBeCloseTo(20);
    expect(result?.totalCost).toBeCloseTo(28);
  });

  it("returns null when pricing is unavailable", () => {
    const result = calculateCost(
      "Unknown",
      "unknown-model",
      1_000_000,
      500_000,
      1
    );

    expect(result).toBeNull();
  });
});

describe("Workload cost analysis", () => {
  it("reports when model pricing is unavailable", () => {
    const result = calculateWorkloadCosts({
      provider: "Unknown",
      model: "unknown-model",
      monthlyRequests: 100,
      inputTokens: 1000,
      outputTokens: 500,
    });

    expect(result.pricingFound).toBe(false);
  });

  it("recognizes a model with available pricing", () => {
    const result = calculateWorkloadCosts({
      provider: "OpenAI",
      model: "gpt-6.3-astra",
      monthlyRequests: 100,
      inputTokens: 1000,
      outputTokens: 500,
    });

    expect(result.pricingFound).toBe(true);
  });
});

describe("Model recommendations", () => {
  it("returns no recommendations for an unknown current model", () => {
    const result = getModelRecommendations({
      provider: "Unknown",
      model: "unknown-model",
      monthlyRequests: 100,
      inputTokens: 1000,
      outputTokens: 500,
    });

    expect(result).toEqual([]);
  });

  it("returns no recommendations for a zero-cost workload", () => {
    const result = getModelRecommendations({
      provider: "OpenAI",
      model: "gpt-6.3-astra",
      monthlyRequests: 100,
      inputTokens: 0,
      outputTokens: 0,
    });

    expect(result).toEqual([]);
  });
});
