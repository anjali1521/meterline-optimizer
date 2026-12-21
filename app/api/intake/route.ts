
import { checkRateLimit } from "@/lib/rateLimit";
import { checkDailyBudget } from "@/lib/usageBudget";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const workloadSchema = z.object({
  provider: z.string().nullable(),
  model: z.string().nullable(),
  monthlyRequests: z.number().finite().positive().nullable(),
  inputTokens: z.number().finite().nonnegative().nullable(),
  outputTokens: z.number().finite().nonnegative().nullable(),
  taskType: z.string().nullable(),
  qualityRequirement: z.string().nullable(),
  repeatedPrefixShare: z.number().finite().min(0).max(100).nullable(),
  batchEligibleShare: z.number().finite().min(0).max(100).nullable(),
  inferredFields: z.array(z.string()),
}).passthrough();

const schema = z.object({
  workloads: z.array(workloadSchema).min(1).max(20),
});

const allowedTaskTypes = new Set([
  "Chat",
  "Classification / Extraction",
  "Summarisation",
  "Code Generation",
  "RAG / Q&A",
  "Agentic / Multi-step",
]);

const allowedQualityRequirements = new Set([
  "frontier",
  "good-enough",
  "cheapest",
]);

function validateExtractedWorkloads(
  workloads: z.infer<typeof schema>["workloads"]
) {
  return workloads.map((workload) => ({
    ...workload,
    provider:
      typeof workload.provider === "string" &&
      workload.provider.trim()
        ? workload.provider
        : null,
    model:
      typeof workload.model === "string" && workload.model.trim()
        ? workload.model
        : null,
    taskType:
      workload.taskType && allowedTaskTypes.has(workload.taskType)
        ? workload.taskType
        : null,
    qualityRequirement:
      workload.qualityRequirement &&
      allowedQualityRequirements.has(workload.qualityRequirement)
        ? workload.qualityRequirement
        : null,
  }));
}

function parseJsonContent(content: unknown): unknown {
  if (typeof content !== "string") return null;

  const trimmed = content.trim();
  const withoutFence = trimmed
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "");

  try {
    return JSON.parse(withoutFence);
  } catch {
    return null;
  }
}

export async function POST(req: NextRequest) {
  try {
    const { description } = await req.json();

    if (
      typeof description !== "string" ||
      !description.trim() ||
      description.length > 5000
    ) {
      return NextResponse.json(
        { error: "Enter a description under 5000 characters." },
        { status: 400 }
      );
    }

    const apiKey = process.env.GROQ_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: "AI is not configured." },
        { status: 503 }
      );
    }

    // Per-visitor rate limit
    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      "unknown";

    const rateLimit = await checkRateLimit(ip);

    if (!rateLimit.success) {
      return NextResponse.json(
        { error: "Too many requests. Please try again later." },
        { status: 429 }
      );
    }

    // Shared daily request limit
    const budget = await checkDailyBudget();

    if (!budget.allowed) {
      return NextResponse.json(
        { error: "Daily AI usage limit reached. Try again tomorrow." },
        { status: 429 }
      );
    }

    const response = await fetch(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        method: "POST",
        signal: AbortSignal.timeout(20_000),
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "openai/gpt-oss-20b",
          max_completion_tokens: 1500,
          temperature: 0,
          messages: [
            {
              role: "system",
              content: `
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
`,
            },
            { role: "user", content: description },
          ],
          response_format: { type: "json_object" },
        }),
      }
    );

    if (!response.ok) {
      throw new Error("AI service unavailable");
    }

    const result = await response.json();
    const content = result.choices?.[0]?.message?.content;
    const parsed = schema.safeParse(parseJsonContent(content));

    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            "AI returned invalid workload data. Please use manual entry.",
        },
        { status: 422 }
      );
    }

    return NextResponse.json({
      workloads: validateExtractedWorkloads(parsed.data.workloads),
    });
  } catch {
    return NextResponse.json(
      {
        error:
          "Could not analyse your description. Please try manual entry.",
      },
      { status: 500 }
    );
  }
}
