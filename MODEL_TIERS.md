# Meterline Optimizer — Quality Tiers and Model Recommendations

## 1. Purpose

Meterline uses quality-tier classifications to help narrow down model alternatives according to a workload's stated quality requirement.

These classifications provide a practical filtering mechanism before cost comparison. They are catalogue labels, not independently measured quality scores.

## 2. Quality Tiers

The model catalogue in `lib/pricing.ts` uses three quality tiers:

| Tier | Application meaning |
|---|---|
| Frontier | Higher-general-capability models for demanding requirements |
| Balanced | Models positioned for general-purpose workloads |
| Economy | Lower-cost options for cost-sensitive workloads |

The tiers are configured classifications. They should not be interpreted as proof of equivalent output quality, benchmark performance, or production suitability.

## 3. Quality Requirement Filtering

The `getAllowedTiers()` function in `lib/calculateCosts.ts` determines which catalogue tiers are eligible for recommendation.

| Workload requirement | Eligible tiers |
|---|---|
| Frontier / highest accuracy / must stay | Frontier |
| Cheapest / lowest cost | Frontier, Balanced, Economy |
| Good-enough / unspecified | Frontier, Balanced |

This filtering helps align the alternatives with the quality preference supplied for a workload.

## 4. Recommendation Process

The `getModelRecommendations()` function follows this process:

1. Looks up the current model's pricing.
2. Determines eligible quality tiers from the workload's quality requirement.
3. Estimates the current workload's monthly cost.
4. Filters the catalogue to eligible models.
5. Excludes preview models and the currently selected model.
6. Estimates monthly costs for the remaining alternatives.
7. Keeps alternatives that are cheaper than the current model.
8. Sorts the alternatives by estimated monthly cost.
9. Returns up to three recommendations.

Recommendations therefore represent cheaper eligible catalogue alternatives based on configured pricing and tier classifications.

## 5. How to Interpret Recommendations

A recommendation indicates a potential cost-saving alternative under the application's configured pricing and filtering rules.

It does not independently establish that the alternative will produce equivalent results for a particular workload.

Before switching models in production, users should evaluate output quality, reliability, latency, and task-specific performance using their own workloads.

## 6. Benchmark Evidence

The current recommendation workflow does not use a live benchmark API or measured benchmark results.

External benchmark integration is documented separately in `BENCHMARKS.md` as a possible future enhancement.

Keeping benchmark evidence separate prevents catalogue classifications from being mistaken for independently verified model performance.

## 7. Future Enhancement

A future version could introduce task-specific suitability evaluation using relevant benchmark evidence and documented quality thresholds.

Such an enhancement should preserve the existing deterministic cost calculation engine and clearly distinguish measured evidence from estimated suitability.