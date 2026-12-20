# Meterline — Product Metrics

## 1. Purpose

Meterline needs measurable product metrics to understand whether users can successfully analyze workloads, receive useful recommendations, and return to the application.

As an early-stage product, the focus should be on activation, engagement, reliability, and conversion rather than claiming unverified growth.

## 2. North Star Metric

**Successful Workload Analyses**

The primary metric is the number of completed workload analyses that produce a cost comparison and recommendations.

This reflects the core value delivered by Meterline.

## 3. Activation Metrics

Activation measures whether a new visitor experiences the product's main functionality.

Track:

- Landing-page visits.
- Workload form starts.
- Workload submissions.
- Successfully completed analyses.
- Reports generated.

A useful activation rate is:

\[
Activation\ Rate =
\frac{\text{Users Completing an Analysis}}
{\text{Unique Visitors}} \times 100
\]

## 4. Engagement Metrics

Engagement helps determine whether users find the product useful.

Track:

- Analyses per user.
- Reports saved.
- Reports shared.
- Repeat visits.
- Time taken to complete an analysis.

## 5. Conversion Metrics

Meterline includes lead capture to identify users interested in further engagement.

Track:

- Lead form submissions.
- Lead conversion rate.
- Email delivery success.
- Report-link clicks.
- Interested users requesting additional information.

A lead submission is not automatically a paying customer.

## 6. Reliability Metrics

Technical reliability is essential because users depend on accurate calculations and accessible reports.

Track:

- API request success rate.
- AI extraction failure rate.
- Validation error rate.
- Report retrieval failures.
- Email delivery failures.
- Application build and deployment status.

## 7. Cost Metrics

Because Meterline itself uses external services, its operating costs should also be monitored.

Track:

- AI API usage and expenditure.
- Average AI requests per analysis.
- Database usage.
- Hosting expenditure.
- Email delivery costs.
- Cost per completed analysis.

## 8. Data Collection Plan

Product analytics should be introduced carefully, with appropriate privacy practices.

Potential sources include:

- Application API logs.
- Supabase report and lead records.
- Resend delivery information.
- Vercel deployment and application logs.
- Future privacy-conscious analytics.

Avoid collecting unnecessary personal information.

## 9. Current Measurement Status

The application currently supports workload analysis, report storage, and lead capture.

However, a complete analytics dashboard and verified user-growth measurements have not yet been established.

Therefore, no visitor counts, activation rates, conversion rates, or retention figures are claimed in this document.

## 10. Next Steps

1. Establish baseline product metrics.
2. Track successful workload analyses.
3. Monitor API errors and AI usage.
4. Measure report-sharing activity.
5. Conduct customer interviews.
6. Review metrics regularly to prioritize improvements.