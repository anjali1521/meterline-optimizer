# Meterline — Project Retrospective

## 1. Project Overview

Meterline is an LLM cost optimization tool designed to help teams understand their AI workload spending and explore potentially more cost-efficient model choices.

The project combines natural-language workload intake, model pricing data, cost calculations, recommendations, and shareable reports.

Building Meterline helped me understand how a full-stack application connects frontend workflows, backend APIs, external AI services, databases, and deployment infrastructure.

## 2. What Went Well

- Built the application using Next.js, React, and TypeScript.
- Integrated Groq to extract structured workload information from natural-language descriptions.
- Used Zod to validate incoming data and AI-generated responses.
- Implemented workload entry and manual correction.
- Created a cost calculation and model recommendation workflow.
- Integrated Supabase to store reports and leads.
- Integrated Resend for report-related email delivery.
- Deployed the application using Vercel.
- Successfully completed a production build.

## 3. Challenges Faced

### AI Output Reliability

AI-generated information is not always complete or accurate. I addressed this by using structured JSON output, validation, and a manual correction workflow.

### API Integration

Connecting Groq, Supabase, and Resend required understanding API requests, environment variables, response handling, and error states.

### Deployment and Configuration

Production deployment introduced additional configuration requirements, particularly for environment variables and application URLs.

### Cost Estimation

Comparing model costs requires consistent token assumptions and reliable pricing information. I learned that recommendations should not depend on unverified discounts or unsupported assumptions.

## 4. What I Would Improve

- Expand automated unit and integration testing.
- Verify every model and price against official provider documentation.
- Add stronger input validation and persistent rate limiting.
- Improve error monitoring and API observability.
- Introduce more comprehensive caching, batch, and committed-capacity calculations only after validating their pricing rules.
- Conduct real customer interviews to validate the problem and product direction.
- Improve accessibility and mobile performance through measured testing.

## 5. Key Learnings

This project improved my understanding of full-stack development, API integration, database operations, AI-assisted data extraction, deployment, and technical documentation.

One important lesson was that an AI-powered application should not blindly trust model output. Validation, user confirmation, and transparent assumptions are equally important.

## 6. Current Status

Meterline has a deployed application with workload intake, cost analysis, recommendations, report storage, and lead capture workflows.

Some capabilities remain experimental or require further verification. Customer validation, comprehensive automated testing, and independent pricing verification are still important next steps.