 <div align="center">

# ⚡ Meterline Optimizer

### Understand Your AI Workloads. Make Every Token Count.

An LLM cost analysis platform that helps developers understand AI spending, compare model alternatives, and identify potential cost-saving opportunities.

**Analyze smarter. Compare better. Spend efficiently.**

<br/>

### 🚀 [EXPLORE THE LIVE APPLICATION](https://meterline-optimizer-5q4q.vercel.app)

<br/>

`Next.js 16` · `React 19` · `TypeScript` · `Tailwind CSS 4`

</div>

---

## 📸 Platform Preview

Take a look inside Meterline, from configuring AI workloads to analysing costs and exploring model alternatives.

### 01. Landing Page

![Meterline Landing Page](screenshots/homepage.png)

### 02. Workload Configuration

Configure AI workloads manually or describe your application in natural language.

![Workload Configuration](screenshots/workload-top.png)

![Workload Configuration Details](screenshots/workload-bottom.png)

### 03. Cost Analysis Dashboard

View estimated spending, potential savings, and workload-level cost insights.

![Cost Analysis Dashboard](screenshots/cost-top.png)

### 04. Model Comparison

Explore lower-cost model alternatives and compare their estimated monthly expenses.

![Model Cost Comparison](screenshots/cost-model-comparison.png)

### 05. Shareable Analysis Report

Save your analysis and access it through a shareable report.

![Generated Report](screenshots/report.png)

---

## 🎯 Project Objective

AI applications often use different language models for different tasks. However, understanding how model choices, token consumption, and monthly request volumes affect overall spending can be challenging.

Meterline Optimizer aims to simplify this process by bringing workload information, model pricing, cost estimation, and alternative model comparisons together in one application.

The goal is to help developers make more informed decisions about their LLM spending through transparent, assumption-based cost estimates.

> Meterline provides planning estimates and model comparisons. It does not replace provider billing reports or guarantee equivalent output quality when switching models.

## 💡 The Problem

Language models have different input and output token prices. As AI applications scale, even small differences in model pricing can affect monthly operating costs.

Choosing a model without considering workload volume, token consumption, and quality requirements can result in unnecessary spending.

Developers need a simpler way to:

- Understand their estimated monthly AI expenses.
- Analyse input and output token consumption.
- Compare the costs of different models.
- Identify potentially cheaper alternatives.
- Understand the assumptions behind estimated savings.

## 💻 The Solution

Meterline Optimizer provides a structured workflow for analysing AI workloads.

It allows users to:

1. Enter workload information manually or describe an application in natural language.
2. Convert descriptions into structured workload information using AI-assisted extraction.
3. Review and correct inferred information before analysis.
4. Estimate monthly input and output token costs.
5. Estimate caching-related savings when the required pricing information is available.
6. Filter model alternatives according to quality-tier preferences.
7. Compare estimated costs and identify cheaper eligible models.
8. Save analysis results and share reports.

The result is a practical cost-planning tool that makes LLM spending easier to understand.

---

## ⚙️ How It Works

Meterline follows a structured workflow:

| Step | Process | Description |
|---|---|---|
| 01 | Workload Input | Enter workload details manually or describe an AI application. |
| 02 | AI Extraction | Groq converts natural-language descriptions into proposed structured data. |
| 03 | Validation | Zod validates extracted information before it is presented for review. |
| 04 | User Review | Users can correct inferred values and complete missing fields. |
| 05 | Cost Calculation | The calculation engine estimates monthly input and output costs. |
| 06 | Model Comparison | Eligible lower-cost alternatives are identified using quality-tier filters. |
| 07 | Dashboard | Results, estimated savings, and workload comparisons are displayed. |
| 08 | Reporting | Users can save their analysis and share a report link. |

### Application Flow

```text
        User
         |
         v
   Workload Input
         |
         v
  Manual Entry / AI Intake
         |
         v
   Groq JSON Extraction
         |
         v
    Zod Validation
         |
         v
    User Review
         |
         v
   Cost Calculation
         |
         v
  Model Recommendations
         |
         v
   Results Dashboard
         |
         v
   Save & Share Report
```

---

## ✨ Key Features

### 1. Multi-Workload Management

- Create multiple workload entries.
- Add, edit, and remove workloads independently.
- Configure provider and model information.
- Enter monthly request volume and token consumption.
- Store unfinished workload information in browser localStorage.

### 2. AI-Assisted Workload Intake

Users can describe their AI application in plain language instead of manually filling every field.

The application uses Groq to extract a proposed workload structure.

- Structured JSON output.
- Server-side Zod validation.
- Indicators for inferred fields.
- Manual correction before submission.
- Manual entry remains available if extraction fails.

### 3. LLM Cost Estimation

The cost engine calculates estimated monthly spending using configured model prices.

It considers:

- Monthly request volume.
- Input tokens per request.
- Output tokens per request.
- Configured input token pricing.
- Configured output token pricing.

### 4. Caching-Related Savings

Meterline can estimate potential savings from repeated prompt prefixes when cached-input pricing is available in the configured catalogue.

The calculation uses the user's repeated-prefix share and the difference between normal and cached input pricing.

### 5. Model Recommendations

The recommendation engine identifies cheaper alternatives based on configured model pricing and quality-tier requirements.

It filters eligible models, excludes preview models and the currently selected model, calculates their estimated monthly costs, and returns up to three cheaper alternatives.

### 6. Cost Analysis Dashboard

The dashboard provides:

- Current estimated monthly spending.
- Estimated optimized monthly spending.
- Potential monthly savings.
- Annualised savings estimates.
- Workload counts and pricing coverage.
- Cost distribution visualizations.
- Current-versus-recommended model comparisons.
- Expandable workload-level analysis.

### 7. Shareable Reports

- Save analysis reports to Supabase.
- Generate a unique report identifier.
- Access saved reports through public report links.
- Associate optional lead information with a report.
- Send report links through Resend.

---

## 🛠️ Technology Stack

| Category | Technology | Purpose |
|---|---|---|
| Framework | Next.js 16 | Application framework and routing |
| Frontend | React 19 | Interactive user interface |
| Language | TypeScript | Type-safe application development |
| Styling | Tailwind CSS 4 | Responsive UI styling |
| Validation | Zod | Structured data validation |
| AI Integration | Groq Chat Completions API | Natural-language workload extraction and help |
| Database | Supabase PostgreSQL | Report and lead storage |
| Email | Resend | Report-link email delivery |
| Deployment | Vercel | Application hosting |

---

## 🏗️ Project Structure

```text
meterline-optimizer/
│
├── app/
│   ├── page.tsx
│   ├── workload/
│   │   └── page.tsx
│   ├── result/
│   │   └── page.tsx
│   ├── report/
│   │   └── [id]/
│   │       └── page.tsx
│   ├── api/
│   │   ├── intake/
│   │   │   └── route.ts
│   │   ├── help/
│   │   │   └── route.ts
│   │   ├── leads/
│   │   │   └── route.ts
│   │   └── reports/
│   │       └── [id]/
│   │           └── route.ts
│   └── reports/
│       └── route.ts
│
├── components/
│   ├── WorkloadForm.tsx
│   ├── SaveReportButton.tsx
│   └── Navbar.tsx
│
├── lib/
│   ├── calculateCosts.ts
│   ├── pricing.ts
│   └── supabaseAdmin.ts
│
├── screenshots/
│   ├── homepage.png
│   ├── workload-top.png
│   ├── workload-bottom.png
│   ├── cost-top.png
│   ├── cost-model-comparison.png
│   └── report.png
│
├── public/
├── README.md
├── package.json
└── ...
```

---

## 🚀 Getting Started

Follow these steps to run Meterline Optimizer locally.

### Prerequisites

Make sure you have:

- Node.js compatible with the installed Next.js dependencies.
- npm.
- A Groq API key for AI-assisted extraction and help.
- A Supabase project for report and lead storage.
- A Resend API key and verified sender for email delivery.

### 1. Clone the Repository

```bash
git clone https://github.com/anjali1521/meterline-optimizer.git
```

### 2. Navigate to the Project

```bash
cd meterline-optimizer
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env.local` file in the project root.

Add the following variables:

```dotenv
GROQ_API_KEY=your-groq-api-key

NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key

RESEND_API_KEY=your-resend-api-key
RESEND_FROM_EMAIL=sender@your-verified-domain.example

NEXT_PUBLIC_APP_URL=http://localhost:3000
```

**Security note:** Never expose your Groq API key, Resend API key, or Supabase service-role key in client-side code or public environment variables.

### 5. Start the Development Server

```bash
npm run dev
```

Open the application:

```text
http://localhost:3000
```

### Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm run start` | Start the production server |
| `npm run lint` | Run ESLint validation |

---

## 🧮 Cost Calculation Methodology

Meterline uses a configured model pricing catalogue to estimate monthly input and output token expenses.

Prices are stored in USD per one million tokens.

### Input Cost

```text
inputCost =
(inputTokens × monthlyRequests × inputPricePerMillion)
÷ 1,000,000
```

### Output Cost

```text
outputCost =
(outputTokens × monthlyRequests × outputPricePerMillion)
÷ 1,000,000
```

### Current Monthly Spend

```text
currentSpend = inputCost + outputCost
```

### Caching Savings Estimate

When cached-input pricing and a repeated-prefix share are available, the engine estimates:

```text
cachingSavings =
inputCost × repeatedPrefixShare ×
(1 - cachedInputPricePerMillion / inputPricePerMillion)
```

### Estimated Spend After Caching

```text
estimatedSpend =
max(0, currentSpend - cachingSavings)
```

### Monthly and Annualised Savings

```text
monthlySavings =
max(0, currentMonthlySpend - optimizedMonthlySpend)

annualSavings = monthlySavings × 12
```

The repeated-prefix share can be provided as a fraction or percentage and is capped at 100%.

**Important calculation assumptions:**

- Batch-processing savings are currently not applied.
- Committed-capacity discounts are currently not applied.
- Caching estimates depend on available cached-input pricing and the entered repeated-prefix share.
- Annualised savings are projections based on the monthly estimate, not guaranteed future savings.

Actual provider billing may differ because of cache hit rates, context limits, pricing changes, taxes, contractual discounts, and other billing conditions.

---

## 🤖 Model Recommendation Methodology

Meterline uses a quality-tier-based recommendation engine to identify lower-cost alternatives for an existing workload.

The recommendation logic is implemented in:

```text
lib/calculateCosts.ts
```

### Quality Tiers

| Tier | Description |
|---|---|
| Frontier | Higher-quality model category |
| Balanced | General-purpose model category |
| Economy | Cost-focused model category |

These tiers are catalogue classifications, not independently measured benchmark scores.

### Recommendation Process

The `getModelRecommendations()` function follows these steps:

1. Checks whether the current provider and model have configured pricing.
2. Determines eligible quality tiers based on the user's quality requirement.
3. Excludes the currently selected model.
4. Excludes models marked as preview.
5. Calculates estimated monthly spending for eligible alternatives.
6. Retains alternatives that are cheaper than the current model.
7. Sorts alternatives by estimated monthly cost.
8. Returns up to three recommendations.

### Quality Requirement Filtering

| User Requirement | Eligible Model Tiers |
|---|---|
| Frontier / Highest / Must Stay | Frontier |
| Balanced / Good Enough / Unspecified | Frontier, Balanced |
| Economy / Cheapest / Lowest | Frontier, Balanced, Economy |

The engine prioritises the user's configured quality-tier preference while identifying lower-cost alternatives.

**Recommendation disclaimer:** The current recommendation engine uses pricing and quality-tier metadata. It does not independently measure task-specific suitability or guarantee equivalent output quality or performance.

---

## 🧠 AI-Assisted Workload Extraction

Meterline allows users to describe an AI application in natural language.

For example:

```text
I am building a customer support chatbot
that receives around 50,000 requests monthly.
Each request uses approximately 1,000 input tokens
and generates 300 output tokens.
```

The application sends the description to:

```text
POST /api/intake
```

The backend uses the Groq Chat Completions API with the configured model:

```text
openai/gpt-oss-20b
```

The extraction process requests structured JSON at temperature 0.

### Extracted Information

The proposed workload structure includes:

- Provider.
- Model.
- Monthly requests.
- Input tokens per request.
- Output tokens per request.
- Task type.
- Quality requirement.
- Repeated-prefix share.
- Batch-eligible share.
- Inferred field names.

### Validation and User Review

Zod validates the extracted structure before it is returned to the application.

The workload form then:

- Highlights inferred information.
- Allows users to correct extracted values.
- Keeps manual entry available.
- Requires valid workload details before submission.
- Avoids automatically treating unknown numerical values as zero.

AI extraction is an assistance feature. Users should review the proposed values before relying on the resulting estimates.

---

## 📊 Results Dashboard

The dashboard is available at:

```text
/result
```

It displays the results of the configured workloads.

### Dashboard Insights

| Metric | Description |
|---|---|
| Current Monthly Cost | Estimated spending using the configured models |
| Optimized Monthly Cost | Estimated spending after eligible savings |
| Monthly Savings | Difference between current and optimized estimates |
| Annualised Savings | Monthly savings projected over 12 months |
| Workload Count | Number of configured workloads |
| Pricing Coverage | Workloads with available pricing information |
| Model Alternatives | Number of eligible lower-cost alternatives |

The dashboard also includes cost visualizations and expandable workload-level comparisons.

Workload information is loaded from browser localStorage using:

```text
meterline-workloads
```

This means unfinished workload data is browser-specific and is not automatically synchronized between devices or accounts.

---

## 📄 Reports and Integrations

Meterline supports saving analysis reports and sharing them through unique report links.

### Supabase Integration

Report creation is handled through:

```text
POST /reports
```

The route validates report data and stores it in the Supabase `reports` table.

A successful report creation returns a UUID and share URL.

Public report pages are available at:

```text
/report/[id]
```

### Resend Integration

Users can optionally provide an email address and lead information when sharing a report.

The lead workflow:

1. Receives the report identifier and submitted details.
2. Verifies that the report exists.
3. Stores lead information in Supabase.
4. Sends the report link using Resend.

The lead endpoint includes an in-memory rate limit of five submissions per IP within ten minutes. This limit is not shared across serverless instances.

### Privacy Consideration

Public report links make the saved report accessible to anyone who has the link. Avoid including confidential workload descriptions, proprietary information, or sensitive business data in reports intended for sharing.

---

## 🧪 Development and Verification

The project has been checked using its available development scripts.

| Check | Command | Purpose |
|---|---|---|
| Code Linting | `npm run lint` | Checks code using ESLint |
| Production Build | `npm run build` | Validates the production build |
| TypeScript | Included in build | Checks TypeScript compilation |
| Static Generation | Included in build | Checks eligible statically generated pages |

Manual UI verification has also been performed for core workload interactions, including:

- Initial workload display.
- Adding workloads.
- Removing workloads.
- Editing workloads independently.
- Preserving workload data after browser refresh.

The project does not currently include a comprehensive automated test suite for cost calculations, recommendation logic, API routes, and integrations.

---

## ⚠️ Limitations and Assumptions

Meterline is a cost-planning application, and its estimates depend on the information supplied by users and the configured pricing catalogue.

Current limitations include:

- Model prices and identifiers require regular verification.
- Independent model benchmark testing is not implemented.
- Quality tiers are catalogue classifications rather than verified quality measurements.
- Task-specific model suitability is not independently evaluated.
- Preview models are excluded from recommendations.
- Caching savings depend on the entered repeated-prefix share and available cached-input pricing.
- Batch and committed-capacity discounts are not calculated.
- Natural-language extraction can be uncertain and requires user review.
- Browser localStorage does not provide cross-device account persistence.
- Lead rate limiting is in-memory and not globally shared across serverless instances.
- Comprehensive automated testing and production analytics are not yet implemented.

---

## 🔮 Future Improvements

Potential directions for future development include:

- Integrating verified and versioned model benchmark data.
- Introducing independently evaluated task-specific recommendations.
- Expanding provider and model pricing coverage.
- Supporting additional provider pricing conditions.
- Adding server-side workload and account persistence.
- Improving API monitoring and persistent rate limiting.
- Expanding automated testing for calculation logic and integrations.
- Adding additional report export formats.
- Improving accessibility and mobile experience through further testing.

---

## 🧩 Engineering Decisions

Some important design decisions shaped Meterline's implementation:

**Separation of AI extraction and cost calculation**

AI is used to propose structured workload information, while deterministic TypeScript logic performs cost calculations. This keeps financial estimates separate from generated text.

**Review before calculation**

Extracted information is presented for user review so that uncertain values can be corrected before they affect the result.

**Centralised pricing catalogue**

Model pricing and metadata are maintained in a central catalogue, making pricing lookup and recommendation filtering easier to manage.

**Transparent savings assumptions**

Unverified batch and committed-capacity discounts are not included in calculated savings.

**Modular application structure**

Frontend pages, reusable components, API routes, pricing data, and calculation logic are separated to keep the application maintainable.

---

## 👩‍💻 About the Project

Meterline Optimizer was developed as a practical exploration of AI-assisted application development, LLM pricing, cost estimation, and model comparison.

The project brings together frontend engineering, backend API development, structured data validation, third-party integrations, and financial calculation logic in one application.

Its central idea is simple:

**Understanding AI costs should be easier than managing the costs themselves.**

---

<div align="center">

### ⚡ Meterline Optimizer

**Make smarter decisions about your AI spending.**

[🌐 Live Application](https://meterline-optimizer-5q4q.vercel.app) · [💻 GitHub Repository](https://github.com/anjali1521/meterline-optimizer)

*Built with Next.js, React, TypeScript, and a focus on transparent AI cost insights.*

</div>