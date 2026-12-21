# Meterline — AI Prompts, Workload Extraction and Validation

## 1. Overview

Meterline uses AI to convert natural-language descriptions of AI applications into structured workload information.

The purpose is to reduce manual data entry while allowing users to review and correct extracted information before cost analysis.

The AI layer is responsible for information extraction and assistance. Cost calculations and model recommendations remain controlled by application logic.

## 2. Workload Extraction Configuration

| Configuration | Value |
|---|---|
| API location | `app/api/intake/route.ts` |
| Provider | Groq |
| Model | `openai/gpt-oss-20b` |
| Temperature | `0` |
| Response format | JSON object |
| Output structure | Object containing a `workloads` array |

## 3. Workload Extraction System Prompt

The following is the system prompt used to guide workload extraction.

**System Prompt:**

```text
You are Meterline's workload extraction assistant.

Convert the user's description into one or more structured workloads.

Return ONLY valid JSON with a "workloads" array.

Each workload must contain:
provider, model, monthlyRequests, inputTokens, outputTokens,
taskType, qualityRequirement, repeatedPrefixShare,
batchEligibleShare, inferredFields.

TASK TYPE MAPPING:
- Chatbots, customer support, conversations, question answering
  -> "Chat"
- Ticket tagging, categorising, labelling, data extraction
  -> "Classification / Extraction"
- Summaries, document summaries
  -> "Summarisation"
- Writing or debugging code
  -> "Code Generation"
- Retrieval augmented generation, knowledge-base search
  -> "RAG / Q&A"
- Workflows involving multiple AI steps or tool calls
  -> "Agentic / Multi-step"

QUALITY MAPPING:
- Explicitly requests highest accuracy, best available model,
  frontier performance or critical reasoning
  -> "frontier"
- Says good answers are sufficient, reasonably good,
  or does not need the most powerful model
  -> "good-enough"
- Explicitly prioritises lowest possible cost
  -> "cheapest"
- If quality preference is not clear, return null.

EXTRACTION RULES:
1. Identify separate workloads when the user describes
   different applications or tasks.
2. Extract monthly request counts and token counts only
   when explicitly provided.
3. Do not invent token counts from phrases like
   "long prompt" or "short response".
4. A provider or model may be inferred from a named model family,
   but mark it in inferredFields.
5. "Nightly job" does not automatically mean batch eligible.
6. Unknown percentages must remain null.
7. Use null for unknown information, never zero.
8. inferredFields must contain the names of fields that
   were inferred rather than explicitly stated.
9. Do not invent quality requirements.
10. Do not merge different workloads into one.

ALLOWED VALUES:

provider:
"OpenAI", "Anthropic", "Google Gemini", "Mistral",
"DeepSeek", "Groq", "Together AI", or null.

taskType:
"Chat", "Classification / Extraction", "Summarisation",
"Code Generation", "RAG / Q&A", "Agentic / Multi-step", or null.

qualityRequirement:
"frontier", "good-enough", "cheapest", or null.

All numerical values must be numbers or null.
Return no explanations outside the JSON.
```

## 4. Example Extraction

**Example user input:**

```text
We run a customer support chatbot with 50,000 monthly
requests. Each request uses around 1,000 input tokens
and 300 output tokens. We prefer good-enough quality.
```

**Expected output structure:**

```json
{
  "workloads": [
    {
      "provider": null,
      "model": null,
      "monthlyRequests": 50000,
      "inputTokens": 1000,
      "outputTokens": 300,
      "taskType": "Chat",
      "qualityRequirement": "good-enough",
      "repeatedPrefixShare": null,
      "batchEligibleShare": null,
      "inferredFields": []
    }
  ]
}
```

This is an illustrative expected output, not a recorded API response.

## 5. Structured Output Validation

The intake API uses Zod to validate the AI-generated workload structure before the application processes it.

The expected fields include:

| Field | Expected type |
|---|---|
| workloads | Array of workload objects |
| provider | String or null |
| model | String or null |
| monthlyRequests | Number or null |
| inputTokens | Number or null |
| outputTokens | Number or null |
| taskType | String or null |
| qualityRequirement | String or null |
| repeatedPrefixShare | Number or null |
| batchEligibleShare | Number or null |
| inferredFields | Array of strings |

The API requires at least one workload.

Invalid structured output is handled through validation errors rather than being treated as a successful extraction. Users can use manual entry when extraction fails.

**Important distinction:** Schema validation checks whether data follows the expected structure and constraints. It does not prove that every extracted value reflects actual production usage.

## 6. Help Assistant

The application also includes a separate AI-powered help endpoint.

| Configuration | Value |
|---|---|
| API location | `app/api/help/route.ts` |
| Provider | Groq |
| Model | `openai/gpt-oss-20b` |
| Question length limit | 1,500 characters |
| Request timeout | 15 seconds |
| Maximum response length | 400 tokens |

The help assistant explains workload form fields in beginner-friendly language.

Its subject areas include:

- Monthly request volume.
- Input and output tokens.
- Repeated prompt prefixes and caching.
- Batch eligibility.
- Task categories.
- Model quality preferences.

The help assistant explains concepts rather than inventing workload figures or producing financial calculations.

Cost estimates are handled by the deterministic calculation engine.

The exact help system prompt is maintained in `app/api/help/route.ts`, which remains the source of truth.

## 7. Important AI Engineering Decisions

### Separate AI Extraction from Financial Calculations

AI extracts workload information, but it does not determine the final cost.

The application uses its pricing catalogue and calculation functions to estimate spending. This reduces dependence on generated numerical answers.

### Represent Unknown Information Explicitly

Unknown values are represented as `null` rather than fabricated estimates or misleading zeros.

This allows the application to distinguish missing information from a genuine zero-value input.

### Track Inferred Information

The `inferredFields` property identifies information inferred by the AI.

This supports transparency and helps users review values that may need correction.

### Validate Before Processing

Zod provides a server-side validation boundary between AI-generated output and application logic.

Invalid responses are not automatically accepted as valid workload data.

### Keep Users in Control

AI-assisted extraction does not remove the manual entry workflow.

Users can review and correct extracted information before proceeding with cost analysis.

## 8. Limitations and Reliability Considerations

- Natural-language descriptions can be ambiguous.
- AI may misinterpret provider names, workload types, or numerical values.
- Valid JSON does not guarantee factual accuracy.
- Extracted token counts are not independently verified against provider usage records.
- The help assistant does not replace actual pricing documentation or workload measurements.
- Users should review extracted information before generating reports.

## 9. Current Implementation and Future Improvements

The current implementation includes:

- Groq-based natural-language workload extraction.
- Structured JSON response handling.
- Zod validation.
- Explicit handling of unknown and inferred fields.
- A separate workload help endpoint.
- Manual workload entry and correction.
- Deterministic cost calculations outside the AI layer.

Potential future improvements include:

- Additional automated tests for malformed and ambiguous AI responses.
- More comprehensive validation of extracted numerical values.
- Improved extraction evaluation using representative test cases.
- Monitoring extraction failures and API usage.
- More detailed handling of provider and model identification.

## 10. Design Principle

Meterline uses AI where natural-language understanding is useful, but keeps financial calculations deterministic and transparent.

The central principle is that AI-generated information should be treated as a proposal to validate, not as unquestionable ground truth.