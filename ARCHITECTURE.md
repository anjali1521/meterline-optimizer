# Meterline Optimizer — System Architecture

## 1. Project Overview

Meterline Optimizer is an AI workload cost analysis and optimization platform designed to help teams understand their AI model expenditure and identify more cost-efficient model alternatives.

The platform combines workload input management, AI-assisted workload extraction, token-based cost estimation, model pricing comparison, quality-aware recommendations, and shareable optimization reports.

Its architecture follows a modular structure built around Next.js, React, TypeScript, and dedicated API routes.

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
| Email | Resend | Email-related functionality |
| Automation | GitHub Actions | Continuous integration |
| Code Quality | ESLint | Source-code linting |

## 3. High-Level Architecture

Meterline follows a frontend–API–business logic architecture.

### Application Flow

1. Users enter AI workload information manually or provide a natural-language description.
2. The frontend manages workload data and sends AI extraction requests when required.
3. The intake API processes the description using the Groq integration and validates the structured response.
4. The cost calculation engine uses the model pricing catalogue to estimate current expenditure.
5. The recommendation engine evaluates eligible alternatives against the workload's quality requirements.
6. The results interface presents cost comparisons, optimization opportunities, and model recommendations.
7. Users can save reports and access their saved analysis through a public report page.

## 4. Frontend Architecture

The frontend is organized using Next.js App Router pages and reusable React components.

### Application Pages

| File | Responsibility |
|---|---|
| `app/page.tsx` | Main landing page |
| `app/workload/page.tsx` | Workload entry and management |
| `app/result/page.tsx` | Cost analysis and model recommendations |
| `app/reports/route.ts` | Reports collection API endpoint |
| `app/report/[id]/page.tsx` | Public report presentation |
| `app/layout.tsx` | Shared application layout |
| `app/globals.css` | Global styling |

### Reusable Components

| Component | Responsibility |
|---|---|
| `Navbar.tsx` | Shared navigation |
| `WorkloadForm.tsx` | Workload creation, editing, removal, manual entry and AI-assisted input |
| `SaveReportButton.tsx` | Report-saving interaction |

### Workload Management

The workload interface supports multiple independent workload entries.

Users can:
- Add and remove workloads.
- Enter workload information manually.
- Provide descriptions for AI-assisted extraction.
- Review and edit extracted information.
- Maintain workload data across browser refreshes using localStorage.

## 5. Backend and API Architecture

The backend uses Next.js Route Handlers to process application requests.

| API Route | Responsibility |
|---|---|
| `app/api/intake/route.ts` | AI-assisted workload extraction and validation |
| `app/api/help/route.ts` | Help-related request handling |
| `app/api/leads/route.ts` | Lead-related request handling |
| `app/api/reports/[id]/route.ts` | Individual report retrieval |
| `app/reports/route.ts` | Report collection handling |

### AI Workload Extraction

The intake API integrates with Groq using the `openai/gpt-oss-20b` model.

Its processing flow includes:

1. Receiving a natural-language workload description.
2. Sending the description for structured workload extraction.
3. Parsing the model response, including fenced JSON responses.
4. Validating extracted data using Zod.
5. Returning structured workload information to the frontend.

The implementation includes request validation, workload limits, and a request timeout to make the extraction workflow more predictable.

## 6. Cost Calculation Engine

The main calculation logic is maintained in:

- `lib/calculateCosts.ts`
- `lib/pricing.ts`

The pricing catalogue contains provider and model pricing information used by the calculation engine.

### Cost Estimation

The engine calculates input and output expenditure using token volumes, request frequency, and per-million-token pricing.

It provides:
- Current estimated monthly spend.
- Input and output cost breakdown.
- Optimized estimated expenditure.
- Potential savings.

### Optimization Logic

The calculation engine includes estimated prompt-caching savings when cached-input pricing is available.

It also maintains batch and capacity savings fields. These are currently kept at zero rather than applying unverified provider discounts.

### Model Recommendations

The recommendation engine considers:
- Current provider and model.
- Workload token volumes.
- Monthly request volume.
- Repeated-prefix share.
- Quality requirements.
- Available pricing information.

It filters out the current model and preview models, evaluates eligible alternatives, retains cheaper alternatives, sorts by estimated cost, and returns up to three recommendations.

## 7. Database and Report Architecture

Supabase is used for persistent report storage.

The report workflow allows the application to preserve a snapshot of workload analysis, including:
- Workload details.
- Current estimated cost.
- Optimized estimated cost.
- Monthly savings.
- Recommended model information.
- Overall expenditure and savings summaries.

The public report page retrieves the saved report using its identifier and presents the analysis in a structured format.

This separates report presentation from the original workload-entry session.

## 8. Email and Lead Integration

The application includes Resend as its email integration dependency and provides a dedicated lead API route.

These integrations support the platform's lead and email-related workflows.

## 9. Project Directory Structure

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
├── public/
├── screenshots/
├── .github/
│   └── workflows/
│       └── ci.yml
│
├── ARCHITECTURE.md
├── README.md
├── TESTS.md
└── package.json
```

## 10. Deployment and Continuous Integration

The repository includes a GitHub Actions workflow at `.github/workflows/ci.yml`.

The workflow runs when changes are pushed to or submitted through a pull request targeting the main branch.

Its pipeline includes:

1. Repository checkout.
2. Node.js environment setup.
3. Dependency installation using `npm ci`.
4. ESLint validation.
5. Next.js production build.

Supabase credentials are supplied to the production-build step through GitHub repository secrets.

## 11. Security and Configuration

Sensitive service credentials are managed through environment variables rather than being embedded directly in application source code.

The application uses server-side integrations for services that require privileged credentials, including Supabase administration.

The intake API also validates structured data before returning it to the frontend.

## 12. Architecture Summary

Meterline Optimizer brings together an interactive workload-management interface, AI-assisted information extraction, a modular cost-calculation engine, quality-aware model recommendations, persistent report storage, and a continuous-integration workflow.

The modular separation of pages, reusable components, API handlers, pricing data, and calculation logic makes the platform easier to maintain and extend.

**Primary architecture:** Next.js App Router with React frontend, server-side API routes, modular TypeScript business logic, Groq AI integration, and Supabase-backed report persistence.