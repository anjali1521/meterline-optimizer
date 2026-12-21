# Meterline — Engineering Decisions

This document records the important technical decisions made during the development of Meterline Optimizer, including the reasoning behind the chosen architecture, implementation approach, and trade-offs.

## 1. Next.js App Router for Application Structure

**Decision:** Use Next.js with the App Router.

**Reasoning:**
Meterline requires both an interactive frontend and backend API endpoints. Next.js allows these application layers to exist within one project.

**Benefits:**
- Organizes pages and API routes in a consistent structure.
- Supports server-side handling of external service requests.
- Keeps frontend and backend development within one codebase.

## 2. AI-Assisted Extraction Instead of AI-Based Cost Calculation

**Decision:** Use an LLM to interpret natural-language workload descriptions, but keep financial calculations in deterministic application code.

**Reasoning:**
An AI model can help users convert descriptions into structured workload information. However, cost calculations require predictable arithmetic based on configured model prices and usage assumptions.

**Implementation:**
- Groq handles natural-language workload extraction.
- Structured responses are validated using Zod.
- The user can review and correct extracted information.
- The cost engine performs calculations independently of the LLM.

**Trade-off:**
AI extraction can make mistakes or infer incomplete information. User review and validation reduce the risk of incorrect input reaching the calculation workflow.

## 3. Centralized Model Pricing Catalogue

**Decision:** Maintain model pricing information in a centralized catalogue.

**Reasoning:**
Scattering model prices throughout the application would make maintenance difficult and could lead to inconsistent calculations.

**Implementation:**
- Store provider, model, input pricing, output pricing, and quality-tier information in one location.
- Use centralized lookup functions.
- Keep pricing data separate from calculation logic.

**Trade-off:**
The catalogue requires maintenance as providers change prices, introduce models, or update availability. Estimates are only as reliable as the configured pricing information.

## 4. Rule-Based Model Recommendations

**Decision:** Use deterministic eligibility and cost rules to recommend alternatives instead of asking an LLM to select the cheapest model.

**Reasoning:**
Recommendations should be reproducible and based on actual configured pricing rather than generated opinions.

**Implementation:**
- Apply quality-tier eligibility rules.
- Exclude the currently selected model.
- Exclude preview models from the recommendation candidates.
- Calculate eligible alternatives using the same workload assumptions.
- Return cheaper eligible alternatives, ordered by estimated cost.

**Trade-off:**
The current recommendation engine primarily evaluates pricing and configured quality tiers. It does not independently benchmark the actual output quality of every model for a particular task.

## 5. Multiple Independent Workloads

**Decision:** Support multiple workload entries instead of restricting users to a single application workload.

**Reasoning:**
A real AI application may use different models for different tasks. Analyzing these workloads separately provides a more useful cost overview.

**Implementation:**
- Allow users to add, edit, and remove workloads.
- Maintain separate workload information.
- Calculate individual and combined costs.

**Trade-off:**
Users need to provide reasonable usage estimates for each workload. Incomplete or inaccurate inputs can affect the overall estimate.

## 6. localStorage for Workload Persistence

**Decision:** Use browser localStorage to preserve workload entries.

**Reasoning:**
Workload information should remain available when a user navigates between application pages or reloads the browser.

**Implementation:**
- Manage workload data through React state.
- Restore saved workload information from localStorage.
- Persist updates through browser effects.

**Trade-off:**
Browser-based persistence is local to the user's browser and is not equivalent to synchronized account-based storage across devices.

## 7. Supabase for Report and Lead Storage

**Decision:** Use Supabase for persistent report and lead data.

**Reasoning:**
Reports and lead information require storage beyond temporary browser state.

**Implementation:**
- Connect the application to Supabase through backend routes.
- Keep service configuration in environment variables.
- Separate report-related operations from the cost calculation engine.

**Trade-off:**
Persistent storage introduces additional responsibilities around database configuration, access control, and error handling.

## 8. Server-Side Handling of External Services

**Decision:** Handle external service requests through backend API routes.

**Reasoning:**
API credentials should not be exposed in browser-side code. Server-side handling also provides a place for request validation and error handling.

**Implementation:**
- Use API routes for Groq requests.
- Use backend routes for report and lead operations.
- Configure external services using environment variables.

**Trade-off:**
Backend integrations introduce dependencies on external services and require appropriate handling of timeouts, invalid responses, and service failures.

## 9. Automated Testing and Continuous Integration

**Decision:** Add Vitest tests for the cost calculation engine and execute them through GitHub Actions.

**Reasoning:**
The cost engine is central to Meterline's purpose. Changes to pricing or calculation logic should be checked against known scenarios.

**Implementation:**
- Created automated tests covering eight cost-engine scenarios.
- Added `npm run test`.
- Configured GitHub Actions to run tests, ESLint, and the production build.

**Trade-off:**
The current automated suite focuses on cost calculation behavior. AI extraction, external service integrations, and complete browser workflows require additional testing.

## 10. Accuracy Over Unsupported Savings Claims

**Decision:** Avoid including unverified discounts or unsupported financial assumptions in cost recommendations.

**Reasoning:**
A cost optimization tool should distinguish calculated savings from hypothetical opportunities.

**Implementation:**
- Use configured model prices for estimates.
- Calculate caching savings only when the required pricing information is available.
- Do not include unverified batch or committed-capacity discounts in optimized cost calculations.
- Present estimates as estimates rather than guaranteed savings.

**Trade-off:**
This conservative approach may omit some potential savings opportunities, but it keeps the current calculations more transparent and defensible.

## Conclusion

The central engineering principle behind Meterline is to use AI where natural-language interpretation is useful and deterministic application logic where predictable calculations are essential.

The architecture prioritizes maintainability, transparent cost estimation, reviewable AI-generated inputs, and a clear separation between external integrations and core business logic.