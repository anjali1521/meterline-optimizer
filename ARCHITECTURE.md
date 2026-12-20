# Meterline — System Architecture

## 1. Overview

Meterline is a web-based LLM cost optimization platform designed to help developers and businesses understand their AI workload expenditure and identify potentially lower-cost model alternatives.

The application combines a React-based frontend, Next.js API routes, a deterministic TypeScript cost calculation engine, Groq-powered workload extraction, and Supabase PostgreSQL for report persistence.

The architecture separates user interaction, AI-assisted data extraction, cost calculations, and report storage to keep financial calculations independent of AI-generated responses.

## 2. Technology Stack

| Technology | Responsibility |
|---|---|
| Next.js 16 | Full-stack application framework and API routes |
| React 19 | Interactive user interface |
| TypeScript | Application logic and type safety |
| Tailwind CSS | Responsive interface styling |
| Groq API | Natural-language workload extraction |
| Zod | Request and AI response validation |
| Supabase PostgreSQL | Persistent report storage |
| Resend | Transactional report-link emails |
| Vercel | Application deployment |

## 3. High-Level Architecture

The application follows this workflow:

1. Users configure one or more LLM workloads through the frontend.
2. They can enter workload details manually or describe their application in natural language.
3. The AI intake endpoint sends the description to Groq and validates the structured response.
4. Users review, correct, and confirm extracted information.
5. The cost engine calculates estimated expenditure and evaluates eligible model alternatives.
6. Users review cost comparisons and optimization opportunities.
7. Reports can be saved to Supabase and accessed through public report URLs.
8. Users can submit their email to receive a report link through the transactional email service.

## 4. Frontend Architecture

The frontend uses Next.js App Router and React components.

Important pages include:

- `app/page.tsx` — Main landing page.
- `app/workload/page.tsx` — Workload configuration page.
- `app/result/page.tsx` — Cost analysis and recommendation results.
- `app/report/[id]/page.tsx` — Public report viewer.

The workload form is implemented in `components/WorkloadForm.tsx`.

Its responsibilities include:

- Managing multiple workload configurations.
- Supporting manual and AI-assisted input.
- Saving unfinished workload data in browser localStorage.
- Displaying missing and inferred fields.
- Requiring users to review AI suggestions.
- Validating workload values before proceeding.

## 5. Backend and API Architecture

Next.js Route Handlers provide backend functionality.

### AI Workload Intake — `/api/intake`

- Accepts a natural-language workload description.
- Enforces a maximum description length of 5,000 characters.
- Calls the Groq chat completions API.
- Requests structured JSON output.
- Validates extracted workloads using Zod.
- Returns structured workload data or an error response.

The AI assists with extracting workload information. Users remain responsible for reviewing and confirming the values.

### AI Help — `/api/help`

Provides additional AI-assisted explanations for workload configuration and related concepts.

### Report Creation — `/api/reports`

- Validates submitted report data.
- Stores report snapshots in Supabase.
- Returns a report identifier and shareable URL.

### Public Report Retrieval — `/api/reports/[id]`

Retrieves a saved report using its identifier.

### Lead Capture — `/api/leads`

Handles report-related lead submissions, stores lead information, and sends transactional report-link emails using Resend.

## 6. Cost Calculation Engine

The cost calculation logic is maintained separately in:

- `lib/pricing.ts`
- `lib/calculateCosts.ts`

The pricing catalogue provides model and provider pricing information used by the application.

The calculation engine estimates monthly input-token and output-token expenditure using workload volume and model pricing.

It also evaluates eligible model alternatives according to configured quality requirements.

The engine uses deterministic application logic rather than asking an LLM to generate financial estimates.

Caching-related savings are estimated using available pricing assumptions. Batch and committed-capacity savings are not treated as verified discounts unless the corresponding pricing and eligibility rules are implemented.

All displayed savings should be interpreted as estimates, not guaranteed reductions in actual provider bills.

## 7. Data Storage

Meterline uses two different storage approaches.

**Browser storage**

- `localStorage` preserves workload configurations and descriptions between visits on the same browser.

**Supabase PostgreSQL**

- Stores generated report snapshots.
- Stores submitted lead information.
- Uses report identifiers to retrieve previously generated reports.

Public report links provide access to saved analysis results. Users should not include confidential information in publicly accessible reports.

## 8. External Services

### Groq

Used for natural-language workload extraction and AI-assisted help.

### Supabase

Provides persistent PostgreSQL storage through the Supabase client.

### Resend

Handles transactional emails containing report links.

### Vercel

Hosts the deployed Next.js application and its server-side API routes.

## 9. Security and Validation

The application uses several safeguards:

- Server-side API keys are accessed through environment variables.
- Zod validates structured requests and AI extraction responses.
- Workload fields are checked before cost analysis.
- Public report data is stored separately from lead contact details.
- The lead endpoint includes basic request rate limiting.
- Input length restrictions are applied to AI workload descriptions.

The current in-memory rate limiter has serverless deployment limitations and should not be treated as globally persistent abuse protection.

## 10. Architectural Decisions

**Why Next.js?**

Next.js provides frontend rendering and backend API routes in one application, reducing the need to maintain separate frontend and backend deployments.

**Why TypeScript?**

TypeScript helps maintain consistent workload structures and makes calculation and API logic easier to reason about.

**Why separate AI extraction from cost calculation?**

AI is useful for interpreting natural-language descriptions, but financial calculations require predictable and reproducible logic. Separating the two reduces reliance on AI-generated numerical estimates.

**Why Supabase?**

Supabase provides PostgreSQL storage for reports and leads without requiring a separately managed database server.

## 11. Current Limitations and Future Work

Potential improvements include:

- Stronger persistent rate limiting.
- Expanded and continuously verified provider pricing coverage.
- More comprehensive model quality benchmarks.
- Verified batch-processing and committed-capacity pricing support.
- Automated test coverage for API routes and cost calculations.
- Dynamic social sharing metadata for public reports.
- More advanced reporting and optimization analytics.

Meterline is an evolving cost-analysis tool. Its estimates depend on the accuracy and freshness of its pricing catalogue and the workload information supplied by users.