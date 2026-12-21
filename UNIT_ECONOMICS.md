# Meterline — Unit Economics

## 1. Overview

Meterline is currently an early-stage product prototype. Its unit economics have not yet been validated through paying customers or measured production usage.

This document describes the main cost and revenue components that would influence its future business model.

All revenue projections and pricing decisions remain assumptions until validated.

## 2. Potential Revenue Sources

Meterline could adopt a subscription-based SaaS model.

Potential plans include:

| Plan | Proposed Offering |
|---|---|
| Free | Basic workload analysis |
| Pro | Advanced analysis and saved reports |
| Team | Collaboration and shared reporting |

No subscription prices are treated as established revenue.

## 3. Main Operating Costs

### AI API Usage

Groq is used for natural-language workload extraction and assistance.

The cost of this service depends on actual API usage, model pricing, request volume, and applicable provider limits.

### Database

Supabase is used for storing reports and lead information. Future costs will depend on database usage, storage, and selected subscription limits.

### Hosting

Vercel hosts the Next.js application. Hosting costs may increase with traffic, compute usage, and deployment requirements.

### Email Delivery

Resend is integrated for transactional email delivery. Costs depend on the number of emails sent and the provider's applicable plan.

### Development and Maintenance

Additional operational effort will be required for maintaining model pricing data, improving recommendations, fixing bugs, and supporting users.

## 4. Unit Economics Framework

The following metrics would be used to evaluate financial sustainability:

**Monthly Recurring Revenue (MRR)**

Total recurring subscription revenue generated during a month.

**Customer Acquisition Cost (CAC)**

\[
CAC = \frac{\text{Sales and Marketing Costs}}{\text{New Paying Customers}}
\]

**Average Revenue Per User (ARPU)**

\[
ARPU = \frac{\text{Monthly Recurring Revenue}}{\text{Paying Customers}}
\]

**Gross Margin**

\[
Gross\ Margin = \frac{Revenue - Direct\ Service\ Costs}{Revenue} \times 100
\]

**Customer Lifetime Value (LTV)**

A future estimate based on average revenue, gross margin, and customer retention.

## 5. Cost Control Strategy

Meterline should control operating expenses through:

- Input length restrictions.
- Request validation.
- API usage monitoring.
- Rate limiting.
- Efficient database queries.
- Appropriate hosting and email plans.
- Monitoring AI API expenditure.

The application should also introduce a hard daily AI spending limit before scaling usage significantly.

## 6. Break-Even Analysis

Break-even occurs when total revenue covers total operating expenses.

\[
BreakEvenCustomers =
\frac{\text{Monthly Fixed Costs}}
{\text{Monthly Contribution Per Customer}}
\]

The actual break-even customer count cannot yet be calculated because verified operating costs, subscription prices, and customer acquisition costs have not been established.

## 7. Current Status and Next Steps

The repository includes integrations with Groq, Supabase and Resend, and may be hosted through Vercel.

However, there is not yet sufficient measured customer or financial data to claim profitability, customer lifetime value, or a validated acquisition cost.

The next steps are to measure actual infrastructure usage, interview prospective customers, test willingness to pay, and establish realistic subscription economics.