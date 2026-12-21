# Meterline Optimizer — Workload Extraction Prompt and Schema

## 1. Workload Intake Prompt

**Location:** `app/api/intake/route.ts`  
**Provider:** Groq  
**Model:** `openai/gpt-oss-20b`  
**Temperature:** `0`  
**Response format:** JSON object

The following is the system prompt used to convert natural-language workload descriptions into structured data.

### System Prompt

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

### Example User Input

```text
We run a customer support chatbot with 50,000 monthly
requests. Each request uses around 1,000 input tokens
and 300 output tokens. We prefer good-enough quality.
```

### Expected Output Structure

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

This is an illustrative example of the expected schema, not a recorded API response.

## 2. Output Validation

The intake API validates the generated response using Zod.

The expected structure contains:

| Field | Type |
|---|---|
| workloads | Array |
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

The API requires at least one workload. Invalid structured output returns a validation error and directs the user to manual entry.

## 3. Help Assistant

**Location:** `app/api/help/route.ts`  
**Provider:** Groq  
**Model:** `openai/gpt-oss-20b`

The help assistant explains workload form fields in beginner-friendly language.

Its instructions cover:

- Monthly request volume.
- Input and output tokens.
- Repeated prompt prefixes and caching.
- Batch eligibility.
- Task categories.
- Model quality preferences.

The assistant should explain concepts without inventing workload figures or calculating savings. Cost estimates are handled by the application's calculation engine, not the help assistant.

The help endpoint validates questions, limits their length to 1,500 characters, and uses a 15-second timeout with a maximum response length of 400 tokens.

**Note:** The exact help system prompt is maintained in `app/api/help/route.ts`. Keep that source file as the source of truth rather than replacing its prompt with an undocumented approximation.

## 4. Design Decisions

- Temperature is set to zero for more consistent extraction.
- JSON response mode is requested to simplify structured parsing.
- Unknown information is represented as `null`.
- Inferred fields are explicitly identified.
- Zod validation provides a server-side structure check.
- Users can review and correct extracted information before proceeding.

## 5. Limitations

- AI extraction may misunderstand ambiguous descriptions.
- Valid JSON does not guarantee that extracted values are factually correct.
- The current schema checks structure but does not independently verify every numerical value against real usage records.
- Users should review extracted values before generating a cost report.
- Manual entry remains available when AI extraction fails.