# Meterline — Project Retrospective

## 1. Project Overview

Meterline is an LLM cost optimization tool designed to help teams estimate their AI workload spending and explore potentially more cost-efficient model choices.

The application brings together natural-language workload intake, a model pricing catalogue, deterministic cost calculations, model recommendations, and report-related workflows.

Building Meterline gave me practical experience connecting a frontend application with backend APIs, external AI services, database operations, automated testing, and deployment infrastructure.

## 2. Engineering Decisions and Trade-offs

### Keeping AI Separate from Cost Calculations

One of the most important architectural decisions was to use AI for extracting workload information rather than calculating costs.

Groq helps convert natural-language descriptions into structured workload data. Zod validates the extracted information, and users can review or correct it before proceeding.

The actual cost calculations are handled by application code using the pricing catalogue. This separation makes the financial calculations more predictable, testable, and independent of AI-generated estimates.

### Prioritizing Transparent Cost Estimates

Cost optimization can become misleading when recommendations rely on unsupported discounts or assumptions.

I chose to keep the main calculation logic focused on known input and output token prices. Optional savings mechanisms are treated separately rather than presented as guaranteed savings.

This reinforced the importance of distinguishing calculated estimates from potential optimization opportunities.

### Keeping Recommendations Rule-Based

The recommendation workflow uses pricing information and workload assumptions to identify eligible lower-cost models. It also considers the configured quality requirement and excludes models that should not be recommended under the current rules.

I learned that a recommendation should be explainable through its inputs and filtering rules, rather than presented as an unexplained AI decision.

## 3. What Went Well

- Developed the application using Next.js, React, and TypeScript.
- Integrated Groq for natural-language workload extraction.
- Used Zod to validate incoming data and structured AI responses.
- Implemented manual workload entry and correction.
- Built a deterministic cost calculation engine.
- Developed a model recommendation workflow based on pricing and configured requirements.
- Integrated Supabase for report storage and lead-related workflows.
- Integrated Resend for email-related functionality.
- Deployed the application using Vercel.
- Added automated tests for core cost calculation behaviour.
- Integrated automated tests, linting, and production builds into GitHub Actions.

## 4. Challenges and How I Addressed Them

### AI Output Reliability

AI-generated information can be incomplete, inconsistent, or incorrectly structured.

I addressed this by validating the extracted data, handling structured responses, and allowing users to review and correct workload information before cost analysis.

### Separating Business Logic from AI

An early challenge was deciding which parts of the application should use AI and which should remain deterministic.

Keeping the cost engine independent of AI made the calculations easier to reason about and test. It also reduced the risk of presenting generated numbers as verified financial estimates.

### Pricing and Recommendation Accuracy

Model recommendations depend on consistent token assumptions and reliable pricing information.

I learned that a cheaper model is not automatically a suitable recommendation. Pricing, configured requirements, model availability, and the assumptions behind an estimate all matter.

### Frontend Changes and Scope Control

During development, I explored additional interface and recommendation logic. Some changes made the experience less consistent with the original product direction, so I restored the earlier implementation rather than keeping features that were not sufficiently justified.

This taught me to evaluate changes against the product's core workflow instead of adding complexity simply because it is technically possible.

### API Integration and Deployment

Integrating external services required handling API requests, environment variables, response validation, and failure cases.

Deployment also reinforced the importance of configuring production environment variables separately from local development settings.

## 5. Testing and Validation

I added a Vitest-based automated test suite covering eight core cost-engine scenarios.

The tests cover:

- Finding known models in the pricing catalogue.
- Handling unknown model lookups.
- Calculating input, output, and total costs.
- Handling unknown models during cost calculation.
- Checking pricing availability in workload calculations.
- Handling workloads with no eligible recommendations.

The project also uses GitHub Actions to run automated tests, ESLint, and a production build.

These checks provide a repeatable way to catch regressions. However, the current automated suite focuses on the cost engine; broader API, integration, and end-to-end coverage remain future improvements.

## 6. What I Would Improve Next

1. **Pricing verification:** Establish a regular process for checking model prices against official provider documentation and recording when each price was verified.
2. **Testing:** Expand automated coverage to API routes, workload validation, report workflows, and end-to-end user journeys.
3. **Reliability:** Add stronger monitoring, persistent rate limiting, and more detailed API error reporting.
4. **Optimization accuracy:** Implement caching, batch, and committed-capacity calculations only after validating the applicable provider pricing rules.
5. **Customer validation:** Conduct interviews with developers and teams operating LLM-powered applications to understand their current cost-management workflows.
6. **Accessibility and performance:** Test keyboard navigation, screen-reader usability, responsive layouts, and performance across devices.

## 7. Key Learnings

Meterline taught me that building a useful AI-powered product requires more than integrating an AI API.

The application needs clear boundaries between AI-generated information and deterministic business logic. It also needs validation, transparent assumptions, understandable recommendations, and reliable failure handling.

I also learned the value of controlling scope. A smaller set of well-defined features, supported by tests and clear reasoning, is more valuable than additional complexity that has not been validated.

Most importantly, I gained practical experience making architectural decisions, integrating external services, debugging a full-stack application, testing core logic, and preparing a project for deployment.

## 8. Current Status

Meterline currently includes workload intake, cost analysis, model recommendations, report storage, and lead-related workflows.

The application has a working deployment and an automated CI pipeline covering tests, linting, and production builds.

The next stage is to strengthen pricing verification, broaden test coverage, improve operational monitoring, and validate the product with potential users.