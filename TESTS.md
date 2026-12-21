# Meterline Optimizer — Testing & Quality Assurance

## 1. Testing Overview

Meterline Optimizer uses a combination of functional UI verification, cost-calculation logic, recommendation validation, and production-build checks to evaluate application reliability.

Testing focuses on the core workflow: entering AI workloads, estimating current expenditure, identifying cost-saving opportunities, and presenting optimized model recommendations.

The project includes validation of workload management, pricing lookup, token-based cost estimation, caching-based savings, recommendation filtering, and application compilation.

## 2. Workload Input and Persistence

The workload interface was manually verified for the following scenarios.

| Test ID | Test Case | Expected Result | Status |
|---|---|---|---|
| TC-01 | Initial workload display | One workload form appears by default. | Passed |
| TC-02 | Add workload | A new workload form is added. | Passed |
| TC-03 | Remove workload | The selected workload is removed. | Passed |
| TC-04 | Independent workload editing | Editing one workload does not affect another. | Passed |
| TC-05 | Browser refresh | Previously entered workloads are restored. | Passed |

## 3. Cost Calculation Engine

The cost calculation engine is implemented in `lib/calculateCosts.ts` and uses the model pricing catalogue maintained in `lib/pricing.ts`.

### 3.1 Pricing Lookup

The `findModelPricing()` function identifies a model using its provider and model name.

- Normalizes text by trimming whitespace and ignoring letter case.
- Removes non-alphanumeric characters during comparison.
- Returns the matching pricing entry.
- Returns `undefined` when a matching entry is unavailable.

### 3.2 Token-Based Cost Estimation

The `calculateCost()` function estimates expenditure using input tokens, output tokens, monthly requests, and the selected model's pricing.

**Calculation formula:**

Input cost:

`(Input Tokens × Monthly Requests × Input Price per Million) / 1,000,000`

Output cost:

`(Output Tokens × Monthly Requests × Output Price per Million) / 1,000,000`

Total estimated cost:

`Input Cost + Output Cost`

The implementation also handles unknown pricing combinations by returning `null`.

### 3.3 Workload Cost Analysis

The `calculateWorkloadCosts()` function evaluates the current workload and produces:

- Current estimated monthly spend.
- Optimized estimated monthly spend.
- Potential monthly savings.
- Input and output cost breakdown.
- Caching-related savings.
- Batch and capacity savings fields.

Invalid, negative, or non-finite numeric inputs are normalized safely to prevent them from producing negative or invalid cost estimates.

When pricing information is unavailable, the function returns a clear pricing-unavailable result instead of generating an unsupported estimate.

## 4. Optimization Logic

### 4.1 Prompt Caching Estimation

The cost engine supports estimated caching savings when the selected model has cached-input pricing information.

The calculation considers:

- Input expenditure.
- Repeated-prefix share.
- Standard input pricing.
- Cached input pricing.

Caching savings are capped so they cannot exceed the original input cost.

### 4.2 Batch and Capacity Optimization

The calculation structure includes batch and capacity savings fields.

The current implementation keeps both values at zero. This avoids assuming provider-specific batch discounts or committed-capacity discounts without verified pricing and eligibility rules.

## 5. Intelligent Model Recommendation

The `getModelRecommendations()` function identifies alternative models based on the current workload and quality requirement.

The recommendation process follows these steps:

1. Verify that the current provider and model exist in the pricing catalogue.
2. Identify the allowed quality tiers.
3. Exclude the currently selected model.
4. Exclude preview models.
5. Estimate the monthly cost of eligible alternatives.
6. Retain alternatives that are cheaper than the current model after the same caching assumption.
7. Sort alternatives by estimated monthly cost.
8. Return up to three recommendations.

### Quality Requirement Filtering

| Quality Requirement | Eligible Tiers |
|---|---|
| Frontier / Highest | Frontier |
| Economy / Cheapest / Lowest | Frontier, Balanced, Economy |
| Balanced / Good Enough / Unspecified | Frontier, Balanced |

This filtering provides a structured way to balance model cost against the workload's stated quality requirement.

## 6. Cost Engine Validation Scenarios

The following scenarios define the important functional checks for the implemented calculation logic.

| Test ID | Validation Scenario | Expected Behaviour |
|---|---|---|
| TC-06 | Known provider and model | Matching pricing entry is returned. |
| TC-07 | Unknown provider/model | Pricing lookup returns no match. |
| TC-08 | Input and output token calculation | Costs follow the configured per-million-token rates. |
| TC-09 | Zero workload volume | Estimated expenditure is zero. |
| TC-10 | Negative or invalid numeric input | Input is normalized safely. |
| TC-11 | Model with cached-input pricing | Eligible repeated-prefix savings are estimated. |
| TC-12 | Model without cached-input pricing | Caching savings remain zero. |
| TC-13 | Unknown current model pricing | No alternative recommendations are generated. |
| TC-14 | Preview model alternative | Preview model is excluded. |
| TC-15 | Cheaper eligible alternative | Alternative is included in recommendations. |
| TC-16 | More expensive alternative | Alternative is excluded. |
| TC-17 | Recommendation ordering | Lowest estimated monthly cost appears first. |
| TC-18 | Recommendation limit | No more than three alternatives are returned. |

*These are defined validation scenarios for the calculation engine, not claims that an automated test suite has already executed them.*

## 7. Build and Code Quality Validation

The following project-level checks were executed successfully.

| Validation | Command | Result |
|---|---|---|
| ESLint | `npm run lint` | Passed |
| Production compilation | `npm run build` | Passed |
| TypeScript validation | Included in production build | Passed |
| Static page generation | Included in production build | Passed |
| Route compilation | Included in production build | Passed |

The production build successfully compiled the application and generated the available static and dynamic routes.

## 8. Testing Infrastructure

The current repository uses ESLint and Next.js production-build validation.

The project does not currently have an installed Vitest or Jest test runner, and executable automated unit-test files have not yet been configured.

The functional workload checks listed above were manually verified. The calculation-engine scenarios in Section 6 are documented validation cases awaiting automated execution.

## 9. Quality Assurance Summary

Meterline Optimizer has a working workload-management interface, a structured model-pricing catalogue, token-based expenditure calculations, caching-aware optimization estimates, and quality-tier-based model recommendations.

The application has also passed its current ESLint and production-build checks.

Further automated unit and integration testing can extend coverage of the calculation engine, API endpoints, report generation, and recommendation workflows.

---

**Project:** Meterline Optimizer  
**Testing Scope:** Workload Management, Cost Estimation, Model Recommendations, Optimization Logic, and Build Validation  
**Primary Implementation:** `lib/calculateCosts.ts`  
**Pricing Catalogue:** `lib/pricing.ts`