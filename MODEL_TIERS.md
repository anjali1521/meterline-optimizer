# Meterline — Quality Tiers and Model Recommendations

## 1. Purpose

Meterline uses configured quality-tier classifications to narrow down model alternatives according to a workload's stated quality requirement.

These classifications act as filtering rules within the recommendation engine. They help determine which models are eligible for cost comparison.

They are catalogue classifications, not independently measured quality scores or guarantees of model performance.

## 2. Quality Tier Classification

The model catalogue in `lib/pricing.ts` defines three quality tiers.

| Tier | Intended classification |
|---|---|
| Frontier | Higher-general-capability models intended for demanding requirements |
| Balanced | Models positioned for general-purpose workloads |
| Economy | Lower-cost models intended for cost-sensitive workloads |

These labels help organize the catalogue. They do not establish that models within a tier deliver identical quality or that a model is suitable for every task.

## 3. Quality Requirement Filtering

The `getAllowedTiers()` function in `lib/calculateCosts.ts` determines which catalogue tiers are eligible for recommendation.

| Configured requirement | Eligible tiers |
|---|---|
| Frontier / Highest accuracy / Must stay | Frontier |
| Cheapest / Lowest cost | Frontier, Balanced, Economy |
| Good enough / Unspecified | Frontier, Balanced |

This approach provides a simple, deterministic way to apply the user's configured quality preference before comparing costs.

The filtering is based on catalogue labels rather than live quality evaluations.

## 4. Recommendation Algorithm

The `getModelRecommendations()` function follows a deterministic sequence:

1. Looks up the currently selected model in the pricing catalogue.
2. Returns no recommendations if the current model is not found.
3. Determines eligible quality tiers using the configured requirement.
4. Estimates the current workload's monthly spending.
5. Returns no recommendations when the estimated current spend is zero or less.
6. Filters the catalogue to eligible models.
7. Excludes the currently selected model and preview models.
8. Estimates the monthly cost of each remaining alternative using the same workload assumptions.
9. Keeps alternatives with a lower estimated cost than the current model.
10. Sorts eligible alternatives by estimated monthly cost.
11. Returns up to three recommendations.

This keeps recommendation decisions explainable through pricing data, workload assumptions, and explicit filtering rules.

## 5. Cost Comparison and Recommendation Interpretation

The recommendation engine compares estimated monthly costs using the configured model prices and workload assumptions.

A cheaper recommendation indicates a potential cost-saving alternative under the application's current rules.

It does not independently establish equivalent output quality, reliability, latency, or production suitability.

Before switching models, users should evaluate alternatives using representative workloads and their own requirements.

## 6. Benchmark Evidence

The current recommendation workflow does not use a live benchmark API or independently measured task-specific performance scores.

The quality tiers are configured catalogue labels. They should not be presented as benchmark results.

Potential external benchmark references and future evaluation ideas are documented separately in `BENCHMARKS.md`.

Keeping pricing calculations, catalogue classifications, and external benchmark evidence distinct makes the recommendation process more transparent.

## 7. Current Implementation and Future Improvements

The current implementation provides:

- Configured quality-tier classifications.
- Requirement-based tier filtering.
- Pricing-based monthly cost comparisons.
- Exclusion of preview models from recommendations.
- Sorting by estimated cost.
- A maximum of three recommendations.

Future improvements could include:

- Task-specific model evaluation.
- Integration of relevant and independently verified benchmark evidence.
- User-defined quality thresholds.
- Evaluation using representative workload samples.
- Additional consideration of latency and reliability.

These improvements should be introduced only when supported by reliable evidence and should preserve the deterministic cost calculation engine.

## 8. Design Principle

Meterline treats cost estimation and model suitability as related but distinct decisions.

The cost engine calculates estimated spending. The recommendation rules identify cheaper alternatives that meet configured catalogue filters.

The final decision to use a model should still consider real workload performance and the application's quality requirements.