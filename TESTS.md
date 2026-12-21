# Meterline Optimizer — Testing & Quality Assurance

## 1. Testing Overview

Meterline Optimizer uses automated unit tests, manual functional verification, static code analysis, and production-build validation to evaluate application reliability.

Testing focuses on the core workflow: entering AI workloads, estimating current expenditure, identifying cost-saving opportunities, and presenting optimized model recommendations.

The project currently includes:
- Automated unit tests for pricing lookup, cost calculations, workload pricing availability, and recommendation fallback behaviour.
- Manual verification of workload management and persistence.
- ESLint validation.
- TypeScript validation through the production build.
- GitHub Actions CI automation.

## 2. Workload Input and Persistence

The workload interface has been manually verified for the following scenarios.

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

Unknown pricing combinations return `null` rather than generating an unsupported estimate.

### 3.3 Workload Cost Analysis

The `calculateWorkloadCosts()` function evaluates the current workload and produces:

- Current estimated monthly spend.
- Optimized estimated monthly spend.
- Potential monthly savings.
- Input and output cost breakdown.
- Caching-related savings.
- Batch and capacity savings fields.

Invalid, negative, or non-finite numeric inputs are normalized safely to prevent them from producing negative or invalid cost estimates.

When pricing information is unavailable, the function returns a clear pricing-unavailable result.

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
6. Retain alternatives that are cheaper than the current model under the same workload assumptions.
7. Sort alternatives by estimated monthly cost.
8. Return up to three recommendations.

### Quality Requirement Filtering

| Quality Requirement | Eligible Tiers |
|---|---|
| Frontier / Highest | Frontier |
| Economy / Cheapest / Lowest | Frontier, Balanced, Economy |
| Balanced / Good Enough / Unspecified | Frontier, Balanced |

This filtering provides a structured way to balance model cost against the workload's stated quality requirement.

## 6. Automated Unit Testing

The project uses **Vitest 3.2.7** for automated testing.

Test file: `tests/calculateCosts.test.ts`

The current automated suite contains eight passing tests.

| Test ID | Automated Test | Expected Behaviour | Status |
|---|---|---|---|
| AT-01 | Known model lookup | Returns the matching pricing entry. | Passed |
| AT-02 | Unknown model lookup | Returns `undefined`. | Passed |
| AT-03 | Input/output cost calculation | Calculates costs using configured token rates. | Passed |
| AT-04 | Unknown model cost calculation | Returns `null`. | Passed |
| AT-05 | Unknown workload pricing | Reports `pricingFound: false`. | Passed |
| AT-06 | Known workload pricing | Reports `pricingFound: true`. | Passed |
| AT-07 | Unknown model recommendations | Returns an empty recommendation list. | Passed |
| AT-08 | Zero-cost workload recommendations | Returns an empty recommendation list. | Passed |

**Execution command:**

`npm run test`

**Latest recorded result:**

- Test files: 1 passed.
- Tests: 8 passed.
- Failed tests: 0.

The automated suite currently covers core pricing and cost-engine behaviour. More detailed tests for caching calculations, numeric input normalization, recommendation ordering, and quality-tier filtering remain opportunities for extending coverage.

## 7. Build and Code Quality Validation

The following project-level checks have been executed successfully.

| Validation | Command | Result |
|---|---|---|
| Automated unit tests | `npm run test` | Passed |
| ESLint | `npm run lint` | Passed in GitHub Actions |
| Production compilation | `npm run build` | Passed |
| TypeScript validation | Included in production build | Passed |
| Static page generation | Included in production build | Passed |
| Route compilation | Included in production build | Passed |

The production build successfully compiled the application and generated its available static, partially prerendered, and dynamic routes.

## 8. Continuous Integration

The project uses GitHub Actions through `.github/workflows/ci.yml`.

The workflow runs automatically on pushes and pull requests targeting the `main` branch.

### CI Pipeline

1. Check out the repository.
2. Set up Node.js 22.
3. Install dependencies using `npm ci`.
4. Execute automated tests using `npm run test`.
5. Run ESLint using `npm run lint`.
6. Build the application using `npm run build`.

**Latest recorded CI result:** Successful (green workflow status).

This ensures that the automated test suite, lint checks, and production build are checked as part of the repository's continuous integration process.

## 9. Quality Assurance Summary

Meterline Optimizer combines automated cost-engine testing, manual workload-interface verification, and continuous integration to improve application reliability.

The implemented quality checks cover:

- Model pricing lookup and unknown-model handling.
- Token-based expenditure calculations.
- Workload pricing availability.
- Recommendation fallback behaviour.
- Workload management and persistence.
- Code quality and production compilation.
- Automated testing through GitHub Actions.

The current automated suite provides a foundation for further testing of caching calculations, recommendation filtering, API endpoints, and report-generation workflows.

---

**Project:** Meterline Optimizer  
**Testing Scope:** Workload Management, Cost Estimation, Model Recommendations, Optimization Logic, and Build Validation  
**Automated Testing Framework:** Vitest 3.2.7  
**Primary Implementation:** `lib/calculateCosts.ts`  
**Pricing Catalogue:** `lib/pricing.ts`  
**CI Configuration:** `.github/workflows/ci.yml`