# Meterline — Benchmark Intelligence and Evaluation Strategy

## 1. Purpose

Meterline currently compares model costs using configured pricing information and deterministic recommendation rules.

Benchmark Intelligence is a proposed future enhancement that would introduce independent performance evidence into model-selection decisions.

Its purpose is to help users evaluate whether a cheaper model may also be suitable for a particular workload.

This document describes a proposed architecture and implementation strategy. It does not claim that benchmark integration is currently implemented.

## 2. Core Design Principles

The proposed integration follows these principles:

1. Cost calculations remain deterministic and independent of AI.
2. Existing workload inputs and cost assumptions remain unchanged.
3. Models can be evaluated across supported providers.
4. Benchmark evidence must be relevant to the workload being evaluated.
5. Benchmark scores must never be invented or inferred.
6. Missing benchmark data must not prevent cost analysis.
7. Lower cost does not automatically mean equivalent quality.
8. Benchmark results are evidence for evaluation, not guarantees of production performance.
9. Benchmark versions, model identities, and sources must be preserved.

## 3. Potential Benchmark Data Sources

### Artificial Analysis

Website: https://artificialanalysis.ai/

API documentation: https://artificialanalysis.ai/data-api/docs

Potential applications:

- Comparing model intelligence scores.
- Exploring coding and reasoning capabilities.
- Reviewing published performance information.
- Finding relevant model evaluations where available.

**Integration considerations:**

- API access and authentication requirements must be reviewed.
- API credentials should remain server-side.
- Request limits and permitted usage must be checked against the applicable plan.
- Attribution and redistribution requirements must be reviewed before displaying external data.
- Public reports must not expose data beyond the permitted licence.

### LiveBench

Website: https://livebench.ai/

GitHub: https://github.com/LiveBench/LiveBench

Potential applications:

- Coding evaluation.
- Mathematical reasoning.
- Data analysis.
- Other supported benchmark categories.

**Integration considerations:**

- Preserve benchmark versions and model identities.
- Attribute the original benchmark source.
- Verify the applicable licence before redistribution.
- Avoid comparing results from incompatible benchmark versions.

### SWE-bench

Website: https://www.swebench.com/

Potential applications:

- Software engineering tasks.
- Repository-level bug fixing.
- Evaluating coding agents on real-world software issues.

**Integration considerations:**

- Select the appropriate benchmark variant.
- Preserve evaluation settings and versions.
- Interpret results within the software engineering domain.
- Do not treat a SWE-bench score as a universal measure of coding ability.

## 4. Workload-to-Benchmark Mapping

Different workloads require different forms of evaluation.

| Workload | Potential evaluation evidence |
|---|---|
| Code generation | Coding benchmarks and SWE-bench |
| Customer support | Instruction following and human evaluations |
| Classification | Classification accuracy |
| Information extraction | Extraction accuracy |
| Summarization | Summarization quality |
| RAG / Q&A | Retrieval quality and answer correctness |
| Agentic workflows | Tool-use and agentic benchmarks |

A benchmark should only influence a recommendation when its tasks and evaluation methodology meaningfully represent the workload.

Not every workload will have suitable public benchmark evidence.

## 5. Proposed Recommendation Enhancement

The future benchmark-aware recommendation workflow could follow these steps:

1. Calculate current monthly spending using the existing cost engine.
2. Identify eligible lower-cost alternatives.
3. Retrieve available benchmark evidence for those models.
4. Match benchmark categories to the workload type.
5. Check benchmark versions and evaluation compatibility.
6. Apply documented suitability criteria where comparable evidence exists.
7. Rank eligible alternatives using estimated cost and the selected evaluation rules.
8. Explain the supporting evidence and its limitations.

Benchmark-based suitability should remain separate from the existing cost calculation.

The system must not claim that a model is equally capable merely because it has a similar score on an unrelated benchmark.

## 6. Missing Data and Failure Handling

Benchmark availability should be optional.

If benchmark evidence is unavailable or an external service fails:

- Existing cost calculations should continue.
- Existing cost-based recommendations should remain available.
- Benchmark suitability should be labelled as unverified.
- No missing score should be fabricated.
- The user's configured quality requirement should remain unchanged.
- The results page should remain functional.

This keeps the core product useful even when external benchmark services are unavailable.

## 7. Proposed Report Presentation

A future benchmark-aware report could display:

- Recommended model and provider.
- Estimated monthly cost.
- Potential monthly savings.
- Relevant benchmark name.
- Benchmark score and version.
- Original source and retrieval date.
- Evaluation context and limitations.
- An indication when suitable evidence is unavailable.

Cost estimates and benchmark measurements should be presented as separate pieces of information.

## 8. Proposed Architecture

Benchmark Intelligence should remain an independent layer alongside the existing cost and recommendation logic.

```text
             Workload Input
                   |
          +--------+--------+
          |                 |
          v                 v
    Existing Cost      Benchmark Data
       Engine             Adapter
          |                 |
          v                 v
    Cost-Based         Benchmark Evidence
    Alternatives            |
          |                 v
          |           Suitability Evaluation
          |                 |
          +--------+--------+
                   |
                   v
             Results Report
```

The existing cost engine remains the source of truth for cost calculations.

The benchmark layer provides additional evidence for evaluating alternatives. It must not modify token usage, pricing inputs, or monthly cost calculations.

## 9. Implementation Roadmap

- [x] Define benchmark integration principles.
- [ ] Establish canonical benchmark model identifiers.
- [ ] Create a server-side benchmark data adapter.
- [ ] Implement workload-specific benchmark matching.
- [ ] Define evidence-based suitability criteria.
- [ ] Introduce benchmark-aware recommendation evaluation.
- [ ] Display benchmark evidence in report details.
- [ ] Test missing-data and external API failure scenarios.
- [ ] Verify attribution, API permissions, and licensing.

## 10. Success Criteria

The proposed integration will be considered successful when:

- Existing cost calculations remain unchanged.
- Cost reports continue working without benchmark data.
- Cross-provider comparisons use consistent model identities.
- Benchmark evidence is relevant to the workload.
- Scores include their source and version.
- Recommendations explain the evidence behind suitability claims.
- Missing data does not break the application.
- No unsupported quality-equivalence claims are presented.

## 11. Current Status

Benchmark Intelligence is a documented future enhancement, not a completed application feature.

Meterline's current recommendation workflow uses configured quality-tier classifications and deterministic pricing comparisons.

The proposed benchmark layer would extend that workflow with independent performance evidence while preserving the existing cost engine.