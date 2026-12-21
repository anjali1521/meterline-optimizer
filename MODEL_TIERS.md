# Meterline Optimizer — Quality Tiers and Task Suitability

## Quality tiers

The application uses three catalogue labels in `lib/pricing.ts`:

| Tier | Application meaning |
|---|---|
| Frontier | Higher-general-capability option for the most demanding requirements |
| Balanced | Mid-tier option for everyday or good-enough quality |
| Economy | Lower-cost option for focused, repetitive or cost-sensitive workloads |

The labels are catalogue classifications, not verified benchmark scores. They do not prove that one model's output is comparable to another model's output.

## Quality requirements

`getAllowedTiers` allows:

- Frontier, highest accuracy or "must stay" requirements: frontier models only.
- Cheapest or lowest-cost requirements: all tiers.
- Good-enough or unspecified requirements: frontier and balanced models.

## Task-suitability heuristic

The task profile in `lib/calculateCosts.ts` applies these preferences:

| Task | Preferred tier(s) | Heuristic |
|---|---|---|
| Code generation | Frontier, balanced | Higher general-capability tiers |
| Agentic/multi-step | Frontier | Complex workflows |
| RAG/Q&A | Frontier, balanced | Grounded answer workloads |
| Classification/extraction | Economy, balanced, frontier | Allows lower-cost focused models |
| Summarisation | Economy, balanced, frontier | Allows economical models |
| Chat | Balanced, frontier | General conversational workloads |
| General/no task | All tiers | No specific preference |

This is a transparent rule-based ranking aid. It is not a benchmark result, live model test or production quality guarantee.

## Where capability information comes from

Capability information in the current application comes from:

- the task type selected or extracted for the workload;
- the quality requirement selected or extracted for the workload;
- the tier stored on each catalogue entry;
- the local preferred-tier logic in `lib/calculateCosts.ts`.

There is no benchmark model table, live benchmark API or measured result in the recommendation path. Verified evidence and unverified suitability must therefore be kept separate:

- **Verified evidence:** only provider billing and workload values supplied by the user can be measured; this repository does not demonstrate benchmark verification.
- **Unverified or unknown:** code, extraction, RAG, agentic and other task suitability remain unverified unless independently tested.

## Cost comparison

After quality and availability filters, the engine compares estimated spend for other production catalogue models. It keeps only models cheaper than the current model and sorts task matches first, then by monthly cost. It returns at most three recommendations.
