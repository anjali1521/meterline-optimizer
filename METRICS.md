# Meterline — Product Metrics and Measurement Plan

## 1. Purpose

Meterline needs measurable product metrics to understand whether users successfully analyze workloads, find value in model comparisons, and return to the application.

The measurement strategy focuses on five areas:

- Activation
- Engagement
- Conversion
- Technical reliability
- Operating costs

At this stage, these metrics define how product performance should be evaluated. They should not be interpreted as evidence of achieved growth or customer traction.

## 2. North Star Metric

**Successful Workload Analyses**

The proposed North Star Metric is the number of completed workload analyses that successfully produce cost estimates and eligible model recommendations.

This metric reflects the application's primary value: helping users understand workload costs and explore alternative model choices.

A completed analysis should be counted only when the required calculation succeeds, rather than when a user simply opens the analysis page.

## 3. Activation Metrics

Activation measures whether a visitor reaches Meterline's main functionality.

| Metric | Definition |
|---|---|
| Landing-page visits | Number of visitors reaching the landing page |
| Workload form starts | Number of users beginning workload entry |
| Workload submissions | Number of submitted workloads |
| Successful analyses | Number of completed cost analyses |
| Reports generated | Number of reports successfully created |

**Proposed activation rate:**

\[
\text{Activation Rate} =
\frac{\text{Unique users completing an analysis}}
{\text{Unique visitors}} \times 100
\]

The measurement should use a consistent user or session definition to avoid counting the same person multiple times.

## 4. Engagement Metrics

Engagement indicates whether users find ongoing value in the product.

Proposed measurements include:

- Analyses per user.
- Reports saved.
- Reports shared.
- Repeat visits.
- Time taken to complete an analysis.
- Frequency of returning users.

Repeat usage is particularly important because a useful cost-analysis tool should ideally support users beyond a single demonstration.

## 5. Conversion Metrics

Meterline includes lead-related functionality that can support future customer discovery and business development.

Track:

- Lead form submissions.
- Lead-to-qualified-prospect rate.
- Email delivery success.
- Report-link clicks.
- Requests for product demonstrations or additional information.

A submitted lead form represents interest, not a confirmed customer or paying subscriber.

Paid conversion should be measured only after a paid offering exists.

## 6. Reliability Metrics

The product depends on external APIs, validation, database operations, and deployment infrastructure.

Proposed reliability measurements:

| Metric | What it indicates |
|---|---|
| API success rate | Successful requests relative to total requests |
| AI extraction failure rate | Failed natural-language extraction attempts |
| Validation error rate | Inputs or AI outputs rejected by validation |
| Report retrieval failure rate | Unsuccessful report retrieval requests |
| Email delivery failure rate | Failed email deliveries |
| Build success rate | Successful automated production builds |

These measurements can help identify problems before they significantly affect the user experience.

## 7. Operating Cost Metrics

Meterline also has infrastructure and service costs that should be monitored.

Track:

- AI API expenditure.
- Average AI requests per completed analysis.
- Database usage and associated costs.
- Hosting expenditure.
- Email delivery costs.
- Estimated operating cost per completed analysis.

**Proposed unit-cost metric:**

\[
\text{Cost per Analysis} =
\frac{\text{Total Operating Cost}}
{\text{Number of Successful Analyses}}
\]

The measurement period and included expenses should be defined consistently.

## 8. Data Collection Plan

Potential data sources include:

| Source | Measurement opportunity |
|---|---|
| Application API logs | Request outcomes and failures |
| Supabase records | Stored reports and lead submissions |
| Resend information | Email delivery outcomes |
| Vercel | Deployment and application diagnostics |
| Future analytics integration | Visits, activation, and repeat usage |

Analytics should follow privacy-conscious practices.

Only collect information necessary for product improvement, avoid unnecessary personal data, and communicate relevant data practices to users.

## 9. Current Measurement Status

Meterline currently supports workload analysis, report storage, and lead-related workflows.

The project also has automated tests for core cost calculation scenarios and a GitHub Actions pipeline that checks tests, linting, and production builds.

However, a complete product analytics system has not been established. Verified visitor counts, activation rates, retention figures, and conversion results are not currently claimed.

The existence of an application feature does not automatically mean its usage is being measured.

## 10. Next Steps

1. Define consistent user and session identification.
2. Instrument successful workload analysis events.
3. Track workload completion and report creation.
4. Monitor API failures and AI usage.
5. Establish operating-cost baselines.
6. Introduce privacy-conscious product analytics.
7. Review actual usage data alongside customer feedback.

## 11. Measurement Philosophy

Meterline should be evaluated through evidence of successful product usage, not unsupported growth claims.

The initial priority is to understand whether users can complete the main workflow, whether the results help them make model-selection decisions, and whether the product provides enough recurring value to justify further investment.