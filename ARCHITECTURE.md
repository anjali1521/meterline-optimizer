# Meterline Optimizer — System Architecture

## 1. Project Overview

Meterline Optimizer is an AI workload cost analysis and optimization platform designed to help developers and teams understand their AI model expenditure and identify more cost-efficient alternatives.

An AI application may use different models for different tasks, making it difficult to evaluate expenditure and compare alternatives consistently.

Meterline addresses this problem through a structured workflow combining:

- Manual and AI-assisted workload input.
- Centralized model pricing information.
- Deterministic token-based cost estimation.
- Quality-tier-based model recommendations.
- Estimated prompt-caching savings.
- Persistent optimization reports.

The application follows a modular architecture built using Next.js, React, and TypeScript.

## 2. Technology Stack

| Layer | Technology | Purpose |
|---|---|---|
| Frontend | Next.js 16 | Application framework and routing |
| UI | React 19 | Interactive user interface |
| Styling | Tailwind CSS 4 | Responsive interface styling |
| Language | TypeScript | Type-safe application development |
| AI Integration | Groq API | Natural-language workload extraction |
| Validation | Zod | Structured input and output validation |
| Database | Supabase | Persistent report storage |
| Email | Resend | Email-related integration |
| Testing | Vitest 3 | Automated unit testing |
| Automation | GitHub Actions | Continuous integration |
| Code Quality | ESLint | Source-code linting |

## 3. High-Level Architecture

Meterline follows a layered frontend–API–business logic architecture.

### Architecture Flow

```text
             USER
               |
               v
       Next.js Frontend
               |
       +-------+-------+
       |               |
       v               v
  Manual Input    AI-Assisted Input
                       |
                       v
                  Intake API
                       |
                       v
                   Groq API
                       |
                       v
                 Zod Validation
                       |
                       v
              Structured Workload
                       |
                       v
              COST ENGINE
                       |
              +--------+--------+
              |                 |
              v                 v
        Pricing Catalogue   Cost Estimation
              |                 |
              +--------+--------+
                       |
                       v
             Recommendation Engine
                       |
                       v
               Results Dashboard
                       |
                       v
                Report Storage
                       |
                       v
                  Supabase
```

### Main Processing Stages

1. **Input:** Users enter workload information manually or describe their application in natural language.
2. **Extraction:** The intake API uses Groq to convert descriptions into structured workload information.
3. **Validation:** Zod validates the extracted structure before it is returned to the frontend.
4. **Calculation:** The cost engine evaluates token usage against the centralized pricing catalogue.
5. **Optimization:** Eligible alternative models are evaluated using workload assumptions and quality-tier constraints.
6. **Presentation:** The results interface displays expenditure estimates and recommendations.
7. **Persistence:** Users can save analysis reports and retrieve them through report pages.

## 4. Frontend Architecture

The frontend is organized using Next.js App Router pages and reusable React components.

### Application Pages

| File | Responsibility |
|---|---|
| `app/page.tsx` | Main landing page |
| `app/workload/page.tsx` | Workload entry and management |
| `app/result/page.tsx` | Cost analysis and recommendations |
| `app/report/[id]/page.tsx` | Individual report presentation |
| `app/layout.tsx` | Shared application layout |
| `app/globals.css` | Global styling |

### API Route Files

| File | Responsibility |
|---|---|
| `app/api/intake/route.ts` | AI-assisted workload extraction |
| `app/api/help/route.ts` | Help-related request handling |
| `app/api/leads/route.ts` | Lead-related request handling |
| `app/api/reports/[id]/route.ts` | Individual report retrieval |
| `app/reports/route.ts` | Report collection handling |

### Reusable Components

| Component | Responsibility |
|---|---|
| `Navbar.tsx` | Shared navigation |
| `WorkloadForm.tsx` | Workload creation, editing, removal, and input |
| `SaveReportButton.tsx` | Report-saving interaction |

### Workload Management

The workload interface supports multiple independent workload entries.

Users can:
- Add and remove workloads.
- Enter workload details manually.
- Describe an application for AI-assisted extraction.
- Review and edit extracted information.
- Maintain workload data across browser refreshes using localStorage.

The frontend manages user interaction and workload state, while calculation and external-service responsibilities are handled by separate modules and API routes.

## 5. Backend and AI Integration

The backend uses Next.js Route Handlers to process application requests.

### AI-Assisted Workload Extraction

The intake API integrates with Groq using the `openai/gpt-oss-20b` model.

Its processing flow is:

1. Receive a natural-language workload description.
2. Validate the incoming request.
3. Send the description to the Groq model for structured extraction.
4. Parse the model response, including fenced JSON responses.
5. Validate the extracted structure using Zod.
6. Return structured workload information to the frontend.

The implementation includes request validation, workload limits, and a request timeout to make the extraction workflow more predictable.

### Separation of AI and Financial Calculations

A key architectural decision is to keep AI-generated extraction separate from financial calculations.

The AI model helps interpret user descriptions and identify workload parameters. It does not determine model prices, calculate expenditure, or independently decide financial savings.

Instead:

- Extracted workload information is validated.
- Model prices come from the application's pricing catalogue.
- Cost calculations use deterministic TypeScript functions.
- Recommendations follow explicit pricing and quality-tier rules.

This separation makes cost calculations easier to reproduce, test, and verify.

## 6. Cost Calculation Engine

The main calculation logic is maintained in:

- `lib/calculateCosts.ts`
- `lib/pricing.ts`

### 6.1 Centralized Pricing Catalogue

`lib/pricing.ts` maintains the model pricing information used throughout the application.

Each pricing entry contains:

- Provider.
- Model name.
- Input price per million tokens.
- Output price per million tokens.
- Optional cached-input pricing.
- Quality tier.
- Pricing source.
- Optional availability information.

Centralizing this information avoids duplicating model prices across calculation functions and recommendation logic.

### 6.2 Deterministic Cost Estimation

The `calculateCosts.ts` module evaluates workload expenditure using token volumes, monthly request frequency, and configured model prices.

Input cost:

`(Input Tokens × Monthly Requests × Input Price per Million) / 1,000,000`

Output cost:

`(Output Tokens × Monthly Requests × Output Price per Million) / 1,000,000`

Total estimated cost:

`Input Cost + Output Cost`

The calculation module also normalizes numeric inputs and handles missing pricing information without generating unsupported estimates.

### 6.3 Workload Cost Analysis

The `calculateWorkloadCosts()` function evaluates the current workload and provides:

- Current estimated monthly spend.
- Optimized estimated monthly spend.
- Potential savings.
- Input and output cost breakdown.
- Caching-related savings.
- Batch and capacity savings fields.

Unknown pricing combinations are handled through an explicit pricing-unavailable result.

## 7. Optimization and Recommendation Architecture

### 7.1 Prompt Caching Estimation

The application estimates caching savings when a model provides cached-input pricing information.

The calculation considers:

- Total input expenditure.
- Repeated-prefix share.
- Standard input price.
- Cached-input price.

The estimated savings are limited to the original input expenditure, preventing caching from producing unrealistic negative costs.

### 7.2 Batch and Capacity Optimization

The cost analysis structure includes batch and capacity savings fields.

The current implementation keeps these values at zero rather than applying assumed discounts.

This is a deliberate pricing decision: provider-specific discounts and eligibility conditions should not be treated as guaranteed savings without verified pricing rules.

### 7.3 Quality-Tier-Based Recommendations

The `getModelRecommendations()` function identifies cheaper model alternatives based on the workload and selected quality requirement.

The recommendation process:

1. Verifies the current model's pricing.
2. Determines eligible quality tiers.
3. Excludes the currently selected model.
4. Excludes preview models.
5. Estimates eligible alternatives using the same workload assumptions.
6. Retains alternatives cheaper than the current model.
7. Sorts alternatives by estimated cost.
8. Returns up to three recommendations.

### Quality Requirement Filtering

| Quality Requirement | Eligible Tiers |
|---|---|
| Frontier / Highest | Frontier |
| Economy / Cheapest / Lowest | Frontier, Balanced, Economy |
| Balanced / Good Enough / Unspecified | Frontier, Balanced |

This approach uses explicit filtering rules rather than allowing the AI model to make unsupported suitability or pricing decisions.

## 8. Database and Report Architecture

Supabase provides persistent storage for saved analysis reports.

The report workflow preserves a snapshot of workload analysis, including:

- Workload details.
- Current estimated expenditure.
- Optimized estimated expenditure.
- Monthly savings.
- Recommended model information.
- Overall expenditure and savings summaries.

The report retrieval workflow uses a report identifier to retrieve saved analysis and present it through the public report page.

This separates saved report presentation from the original workload-entry session.

## 9. Email and Lead Integration

The application includes Resend as an email integration dependency and provides a dedicated lead API route.

These integrations are separated from the core cost calculation module, keeping external-service responsibilities independent of financial calculation logic.

## 10. Important Engineering Decisions

### Decision 1: Deterministic Cost Calculations

**Decision:** Use TypeScript functions and a centralized pricing catalogue for expenditure calculations instead of asking an AI model to estimate costs.

**Reason:** Financial calculations should be reproducible and based on explicit pricing inputs.

**Result:** The same workload assumptions and pricing data produce consistent calculations, making the engine easier to validate through automated tests.

### Decision 2: AI-Assisted Input with Structured Validation

**Decision:** Use Groq for natural-language extraction and Zod for validating the returned structure.

**Reason:** Users may describe their applications differently, but the calculation engine requires predictable workload fields.

**Result:** Natural-language input can be converted into structured data before entering the cost-analysis workflow.

### Decision 3: Centralized Model Pricing

**Decision:** Maintain provider and model pricing in one catalogue.

**Reason:** Pricing information should have a consistent source across cost estimation and recommendations.

**Result:** Pricing lookup, expenditure calculations, and alternative comparisons use the same configured model information.

### Decision 4: Explicit Quality-Tier Constraints

**Decision:** Filter recommendations using defined quality tiers.

**Reason:** Selecting the cheapest available model for every workload may not respect the user's quality expectations.

**Result:** Recommendations follow explicit quality constraints while considering cost.

### Decision 5: Conservative Optimization Estimates

**Decision:** Keep unsupported batch and capacity discounts at zero.

**Reason:** Applying unverified discounts could overstate potential savings.

**Result:** The application avoids presenting unverified optimization benefits as calculated savings.

### Decision 6: Separate Report Persistence

**Decision:** Use Supabase for persistent report storage rather than relying exclusively on temporary browser state.

**Reason:** Saved analysis should remain accessible beyond the original workload-entry session.

**Result:** Reports can be retrieved separately through their identifiers.

## 11. Project Directory Structure

```text
meterline-optimizer/
│
├── app/
│   ├── api/
│   │   ├── help/
│   │   │   └── route.ts
│   │   ├── intake/
│   │   │   └── route.ts
│   │   ├── leads/
│   │   │   └── route.ts
│   │   └── reports/
│   │       └── [id]/
│   │           └── route.ts
│   │
│   ├── report/
│   │   └── [id]/
│   │       └── page.tsx
│   ├── reports/
│   │   └── route.ts
│   ├── result/
│   │   └── page.tsx
│   ├── workload/
│   │   └── page.tsx
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
│
├── components/
│   ├── Navbar.tsx
│   ├── SaveReportButton.tsx
│   └── WorkloadForm.tsx
│
├── lib/
│   ├── calculateCosts.ts
│   ├── pricing.ts
│   └── supabaseAdmin.ts
│
├── tests/
│   └── calculateCosts.test.ts
│
├── public/
├── screenshots/
│
├── .github/
│   └── workflows/
│       └── ci.yml
│
├── ARCHITECTURE.md
├── BUILD_LOG.md
├── README.md
├── TESTS.md
└── package.json
```

## 12. Deployment and Continuous Integration

The repository includes a GitHub Actions workflow at `.github/workflows/ci.yml`.

The workflow runs on pushes and pull requests targeting the `main` branch.

### CI Pipeline

1. Repository checkout.
2. Node.js environment setup.
3. Dependency installation using `npm ci`.
4. Automated unit tests using `npm run test`.
5. ESLint validation using `npm run lint`.
6. Production compilation using `npm run build`.

Supabase credentials required during the build are supplied through GitHub repository secrets.

The workflow provides an automated validation process before changes are considered ready for integration.

## 13. Security and Configuration

Sensitive service credentials are managed through environment variables rather than being embedded directly in application source code.

Privileged integrations, including Supabase administration, are handled through server-side modules.

The intake API validates incoming and extracted workload data before passing structured information to the frontend.

This keeps external-service credentials and structured request processing separate from client-side presentation.

## 14. Architecture Summary

Meterline Optimizer combines an interactive workload-management interface, AI-assisted information extraction, deterministic cost calculations, quality-tier-based model recommendations, and persistent report storage.

Its main architectural principle is the separation of responsibilities:

- React and Next.js manage user interaction and application routing.
- API routes handle external-service communication.
- Groq supports natural-language workload extraction.
- Zod validates structured input.
- The pricing catalogue provides configured model rates.
- TypeScript calculation functions handle expenditure and optimization estimates.
- Supabase stores saved analysis reports.
- Vitest and GitHub Actions support automated quality validation.

This modular structure makes the application easier to test, maintain, and extend without making the AI model responsible for financial calculations.

---

**Project:** Meterline Optimizer  
**Architecture:** Next.js App Router with modular TypeScript business logic  
**AI Integration:** Groq  
**Database:** Supabase  
**Automated Testing:** Vitest  
**Continuous Integration:** GitHub Actions