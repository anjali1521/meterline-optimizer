# Meterline Optimizer

Meterline Optimizer is a Next.js application for estimating the monthly cost of AI workloads and comparing the configured model with lower-cost alternatives. Users can enter workload details manually or describe an application in plain language. The application uses AI to extract a proposed workload structure, then asks the user to review it before cost calculations are shown.

## Project objective

AI applications may use a different model for every task, but model prices and task requirements are not always compared in one place. This project makes an entered workload easier to analyse by separating token volume, model pricing, task suitability and quality preferences.

The objective is to provide planning estimates and a clear comparison of model options. It does not replace provider billing reports or prove that a new model will produce equivalent output.

## Problem and solution

### Problem

Language models have different input and output token prices. As workloads grow, changing models or prompt sizes can create significant cost differences. Choosing a model without considering monthly request volume, token usage, task type and quality needs can lead to unnecessary spending.

### Solution

Meterline Optimizer:

1. collects workload information;
2. estimates monthly input and output costs from a configured pricing catalogue;
3. applies an optional repeated-prefix cache estimate;
4. filters alternative models according to quality requirements;
5. ranks lower-cost alternatives using a transparent task-suitability heuristic; and
6. presents monthly totals, savings and a saved public report.

The practical value is a quick planning comparison. Actual savings depend on provider billing, real usage, cache behaviour and output quality.

## How it works

1. Open `/workload`.
2. Describe the workload in natural language or enter the fields manually.
3. For AI extraction, the browser sends the description to `POST /api/intake`.
4. Groq returns a proposed JSON structure. Zod validates that structure.
5. Extracted fields are marked as inferred so they can be corrected.
6. The user submits the workload form.
7. `/result` loads the workload data from browser `localStorage`.
8. `lib/calculateCosts.ts` finds catalogue prices and calculates current and recommended costs.
9. The dashboard shows totals, a cost chart and expandable workload comparisons.
10. The user can save the report and optionally receive a shareable link by email.

## Main features

- Multiple workload entries with add and remove actions.
- Manual provider/model, task and quality selection.
- Groq-assisted workload extraction.
- Missing and inferred field indicators.
- Browser persistence for unfinished workloads.
- Input and output token cost estimates.
- Repeated-prefix cache savings estimates.
- Quality-tier filtering and task-suitability ranking.
- Monthly and annualised potential-savings summaries.
- Saved public reports stored in Supabase.
- Report-link delivery through Resend.
- Lead details associated with a report.

## Technology stack

| Area | Technology |
|---|---|
| Framework | Next.js 16 App Router |
| UI | React 19, TypeScript |
| Styling | Tailwind CSS 4 |
| Validation | Zod |
| Workload extraction and help | Groq Chat Completions API |
| Report and lead storage | Supabase PostgreSQL |
| Email | Resend |
| Deployment | Vercel, as documented for the existing deployment workflow |

## Project structure

```text
app/
  page.tsx                 Landing page
  workload/page.tsx        Workload configuration
  result/page.tsx          Dashboard and recommendations
  report/[id]/page.tsx     Public saved report
  api/intake/route.ts      Groq workload extraction
  api/help/route.ts        Workload-field help
  api/leads/route.ts       Lead storage and email
  api/reports/[id]/route.ts Report retrieval
  reports/route.ts         Report creation
components/
  WorkloadForm.tsx         Workload entry and correction
  SaveReportButton.tsx     Report and lead workflow
  Navbar.tsx               Shared navigation
lib/
  calculateCosts.ts        Cost and recommendation logic
  pricing.ts               Configured model catalogue
  supabaseAdmin.ts         Supabase server client
```

## Installation and setup

### Prerequisites

- Node.js compatible with the installed Next.js and package dependencies.
- npm.
- A Groq API key for workload extraction and help.
- A Supabase project and service-role credentials for report saving.
- A Resend API key and verified sender for email delivery.

### Install

```bash
npm install
```

### Environment variables

Create `.env.local` in the project root. Use placeholder values only:

```dotenv
GROQ_API_KEY=your-groq-api-key
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key
RESEND_API_KEY=your-resend-api-key
RESEND_FROM_EMAIL=sender@your-verified-domain.example
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

Variable names are defined in `app/api/intake/route.ts`, `app/api/help/route.ts`, `lib/supabaseAdmin.ts`, `app/api/leads/route.ts` and `app/api/reports/[id]/route.ts`. Do not put a Supabase service-role key or provider API key in a public browser variable.

### Run locally

```bash
npm run dev
```

Open `http://localhost:3000`.

Useful scripts from `package.json`:

```bash
npm run dev
npm run build
npm run start
npm run lint
```

## Cost calculation methodology

The configured catalogue stores USD prices per one million input or output tokens.

Input cost:

```text
inputCost = inputTokens × monthlyRequests × inputPricePerMillion / 1,000,000
```

Output cost:

```text
outputCost = outputTokens × monthlyRequests × outputPricePerMillion / 1,000,000
```

Monthly current spend:

```text
currentSpend = inputCost + outputCost
```

When a cached-input price and repeated-prefix share are available, the engine estimates:

```text
cachingSavings =
  inputCost × repeatedPrefixShare ×
  (1 - cachedInputPricePerMillion / inputPricePerMillion)

estimatedSpend = max(0, currentSpend - cachingSavings)
```

The repeated-prefix share accepts a fraction or percentage and is capped at 100%. Batch and capacity savings are currently set to zero in `lib/calculateCosts.ts`; their UI fields do not increase savings without verified pricing logic.

Estimated savings and annualised savings:

```text
monthlySavings = max(0, currentMonthlySpend - optimizedMonthlySpend)
annualSavings = monthlySavings × 12
```

All figures are estimates based on entered workloads and the configured catalogue. Provider billing can differ after cache hit rates, context limits, peak/off-peak rates, taxes, batch pricing or contractual discounts are considered.

## Model recommendations

Meterline Optimizer uses a quality-tier-based recommendation engine to identify lower-cost alternatives for an existing AI workload.

The recommendation logic is implemented in `getModelRecommendations()` in `lib/calculateCosts.ts`.

### Quality tiers

| Tier | Role |
|---|---|
| Frontier | Higher-quality model category |
| Balanced | General-purpose model category |
| Economy | Cost-focused model category |

### Recommendation process

1. Verify that the current provider and model have configured pricing.
2. Determine eligible quality tiers from the user's quality requirement.
3. Exclude the currently selected model.
4. Exclude models marked as preview.
5. Estimate the monthly expenditure of eligible alternatives using the same workload assumptions.
6. Retain alternatives with lower estimated costs than the current model.
7. Sort alternatives from lowest to highest estimated monthly cost.
8. Return up to three recommendations.

### Quality requirement filtering

- Frontier, highest, or must-stay requirements allow Frontier models only.
- Economy, cheapest, or lowest requirements allow Frontier, Balanced, and Economy models.
- Balanced, good enough, or unspecified requirements allow Frontier and Balanced models.

Recommendations are based on configured pricing and quality-tier metadata. The quality tiers are catalogue classifications, not independently measured benchmark scores.

The recommendation engine identifies cost-saving candidates; it does not guarantee equivalent output quality or task performance.

## Workload extraction

Users can type a description under 5,000 characters on `/workload`. `POST /api/intake` sends it to Groq `openai/gpt-oss-20b` at temperature 0 and requests JSON.

The extracted fields are:

- provider;
- model;
- monthly request count;
- input tokens per request;
- output tokens per request;
- task type;
- quality requirement;
- repeated-prefix share;
- batch-eligible share;
- inferred field names.

Zod validates the JSON structure. Manual entry remains available if extraction returns no result or fails validation. The form displays which fields were inferred and lets users correct every value. Unknown numerical values are left missing or null rather than assumed to be zero.

Before submission, the form requires:

- a valid provider/model pair;
- a positive whole-number monthly request count;
- non-negative whole-number token counts;
- percentages between 0 and 100; and
- a recognised task type and quality option.

## Dashboard

The result page at `/result` shows:

- current monthly cost;
- estimated monthly cost after recommendations;
- monthly savings;
- annualised savings;
- current spend distribution;
- current-versus-recommended cost bars;
- workload counts, pricing coverage and alternative counts;
- expandable model comparisons for each workload.

The page reads workloads from `meterline-workloads` in browser `localStorage`.

## Reports

The save workflow posts report data to `POST /reports`, a Next.js route that validates and inserts it into the Supabase `reports` table. It returns a UUID and share URL. A public report is available at `/report/[id]`.

Users may enter an email and optional lead information. `POST /api/leads` verifies the report, saves lead details in Supabase and sends the link using Resend. The lead endpoint includes an in-memory 10-minute, five-submission limit per IP, but it is not shared across serverless instances.

## Limitations and assumptions

- Prices and model identifiers in `lib/pricing.ts` are catalogue values that require ongoing verification.
- The repository does not include independent benchmark tests or measured output-quality evidence.
- Task suitability is heuristic-based.
- Preview models are excluded from recommendations.
- Cache savings assume an entered repeated-prefix share and available cached-input pricing.
- Batch, committed capacity and peak/off-peak discounts are not calculated.
- Natural-language extraction can be uncertain and must be reviewed.
- Local storage is browser-specific and is not an account database.
- Public saved reports contain the submitted cost snapshot and should not include confidential workload data.
- There is no complete analytics dashboard or guaranteed production data source.

## Future improvements

- Add verified, versioned benchmark and task-evaluation data.
- Verify and refresh provider prices regularly.
- Support more provider pricing conditions and batch/committed usage tiers.
- Add server-side workload or account persistence.
- Add persistent rate limiting and API usage monitoring.
- Increase automated test coverage for calculations, APIs and the UI.
- Add report export formats if requested.
- Improve accessibility and mobile behaviour through testing.
## Project Implementation Overview

Meterline Optimizer brings AI workload intake, deterministic cost estimation, model comparisons, and shareable reporting together in one application.

### Core Implementation

| Area | What I Built | Technology / Implementation |
|---|---|---|
| Workload Management | Multi-workload creation, editing, removal, and browser persistence | React, TypeScript, localStorage |
| AI-Assisted Intake | Natural-language descriptions converted into structured workload data | Groq API, structured JSON output |
| Input Validation | Server-side validation of extracted workload information | Zod |
| Pricing Engine | Centralized model pricing lookup and input/output token cost calculations | TypeScript, custom calculation engine |
| Cost Optimization | Monthly cost comparisons and caching-related savings estimates where pricing data supports them | Custom calculation logic |
| Model Recommendations | Quality-tier filtering and cost-based selection of cheaper eligible alternatives | Model pricing catalogue and recommendation engine |
| Results Dashboard | Workload-level analysis, cost comparisons, and potential savings visualization | Next.js, React |
| Report Management | Saving and retrieving analysis reports | Supabase |
| Email and Lead Capture | Report-related email delivery and lead information storage | Resend, Supabase |

### Engineering Decisions

- Separated AI-assisted workload extraction from deterministic financial calculations.
- Used structured validation to make extracted workload data reviewable before analysis.
- Centralized model pricing and cost calculation logic to support consistent comparisons.
- Applied quality-tier eligibility rules before evaluating cheaper model alternatives.
- Avoided applying unverified batch-processing and committed-capacity discounts.
- Organized frontend pages, reusable components, backend API routes, and calculation utilities into separate modules.

### Development and Verification

The application was developed using Next.js, React, TypeScript, and Tailwind CSS, with external integrations for AI-assisted extraction, database storage, and email delivery.

The following project checks were successfully completed:

- ESLint validation using `npm run lint`.
- Production build using `npm run build`.
- TypeScript compilation and static page generation as part of the production build.

### Project Direction

Meterline is designed to make LLM spending easier to understand by connecting workload information with transparent cost estimates, model alternatives, and shareable analysis reports.

Future development can extend the recommendation engine with independently verified benchmark evidence, more detailed task-specific suitability evaluation, and expanded automated testing.