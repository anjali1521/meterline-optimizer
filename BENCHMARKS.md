
# Meterline Optimizer — Benchmark Intelligence Status

## 1. Purpose

This document describes a possible benchmark integration. It is not a description of a currently implemented benchmark feature.

Meterline helps developers and businesses reduce LLM costs without
unnecessarily sacrificing model quality.

Benchmark Intelligence adds evidence to model recommendations.
It supplements the existing cost calculation and recommendation
engine. It does not replace either one.

## 2. Core product rules

1. Cost calculation remains deterministic and independent of AI.
2. Existing workload inputs and quality requirements remain unchanged.
3. Models can be compared across different providers.
4. Recommendations must consider workload type and quality requirements.
5. Benchmark scores must never be invented or assumed.
6. Missing benchmark data must never prevent a cost report.
7. A cheaper model is not automatically a suitable replacement.
8. Benchmark evidence is guidance, not a guarantee of production quality.

## 3. Benchmark data sources

### Artificial Analysis

Website: https://artificialanalysis.ai/

API documentation:
https://artificialanalysis.ai/data-api/docs

Potential uses:
- Model intelligence scores.
- Coding capability scores.
- Agentic capability scores.
- Task-specific benchmark scores when available.
- Published model pricing and performance information.

Integration notes:
- API access requires an API key.
- Keep the key on the server.
- The free API has a daily request limit.
- The free API is for internal use with attribution.
- Public redistribution requires checking the applicable API licence.
- Do not expose restricted API data in public reports.

### LiveBench

Website: https://livebench.ai/

GitHub:
https://github.com/LiveBench/LiveBench

Potential uses:
- Coding.
- Reasoning.
- Data analysis.
- Agentic workloads.

Integration notes:
- Use published leaderboard results.
- Preserve benchmark version and model identity.
- Attribute LiveBench and link to its leaderboard.
- Published leaderboard results are available under CC BY 4.0.
- Scores from different benchmark versions must not be treated as directly interchangeable.

### SWE-bench

Website: https://www.swebench.com/

Potential uses:
- Software engineering.
- Bug fixing.
- Code generation involving real repositories.

Integration notes:
- Use the appropriate benchmark variant.
- Preserve the evaluation version.
- Do not treat a SWE-bench score as a universal coding-quality score.

## 4. Workload-to-benchmark mapping

| Workload | Relevant evidence |
|---|---|
| Code generation | Coding benchmarks, SWE-bench |
| Customer support | Instruction following, human preference |
| Classification | Classification accuracy |
| Information extraction | Extraction accuracy |
| Summarization | Summarization quality |
| RAG / Q&A | Retrieval and answer correctness |
| Agentic workflows | Tool use and agentic benchmarks |

A benchmark should only be used when it meaningfully represents
the workload being evaluated.

## 5. Recommendation logic

For every workload:

1. Calculate current monthly cost using the existing cost engine.
2. Find cheaper models across supported providers.
3. Check whether benchmark evidence exists for the workload.
4. Compare only relevant benchmark measurements.
5. Apply a documented quality threshold.
6. Rank eligible cheaper models by estimated monthly cost.
7. Explain the evidence and limitations.

A benchmark score alone must not be interpreted as proof of
equivalent production quality.

## 6. Missing data behaviour

If benchmark evidence is unavailable:

- Continue displaying the existing cost report.
- Continue showing cost-based alternatives separately.
- Label quality suitability as unverified.
- Never assign a fabricated benchmark score.
- Never silently change the user's quality requirement.

Benchmark failures must not break the results page.

## 7. Report presentation

Each recommendation may eventually display:

- Recommended model and provider.
- Estimated monthly cost.
- Potential monthly savings.
- Relevant benchmark name.
- Benchmark score and version.
- Source and last-updated date.
- Quality difference, where comparable evidence exists.
- A warning when evidence is insufficient.

## 8. Architecture

Benchmark intelligence must remain a separate layer.

Workload Input
    |
    v
Existing Cost Engine
    |
    v
Existing Model Alternatives
    |
    +------ Benchmark Evidence Layer
    |                  |
    |                  v
    |          Suitability Evaluation
    |                  |
    v                  v
          Results Report

The existing cost engine remains the source of truth for
cost calculations.

Benchmark intelligence provides additional evidence for
recommendations. It must not modify token pricing, usage,
or monthly cost calculations.

## 9. Implementation phases

- [x] Define benchmark integration principles.
- [ ] Add canonical benchmark model identifiers.
- [ ] Create a server-side benchmark data adapter.
- [ ] Add workload-specific benchmark matching.
- [ ] Add benchmark-aware recommendation ranking.
- [ ] Display benchmark evidence in expandable report details.
- [ ] Test missing data and API failure behaviour.
- [ ] Verify attribution and data licensing before deployment.

## 10. Success criteria

The integration is successful when:

- Existing cost reports continue working.
- Benchmark data does not change cost calculations.
- Cross-provider model comparisons are supported.
- Recommendations explain their evidence.
- Missing scores do not break the application.
- No unsupported quality-equivalence claims are made.
