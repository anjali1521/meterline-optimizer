
"use client";

import { useEffect, useState } from "react";

// 1. Define the structure of one workload
type Workload = {
  id: number;
  provider: string;
  model: string;
  taskType: string;
  quality: string;
  requests: number;
  inputTokens: number;
  outputTokens: number;
  prefixShare: number;
  batchShare: number;
};

// 2. Create a default workload
const createWorkload = (id: number): Workload => ({
  id,
  provider: "OpenAI",
  model: "",
  taskType: "chat",
  quality: "good_enough",
  requests: 50000,
  inputTokens: 1000,
  outputTokens: 500,
  prefixShare: 60,
  batchShare: 30,
});

export default function WorkloadForm() {

  // 3. Store multiple workloads
  const [workloads, setWorkloads] = useState<Workload[]>([
    createWorkload(1),
  ]);

  // Prevent saving before previously saved data is loaded
  const [isLoaded, setIsLoaded] = useState(false);

  // 4. Load saved workloads when the page opens
  useEffect(() => {
    const savedWorkloads = localStorage.getItem("meterline-workloads");

    if (savedWorkloads) {
      try {
        const parsedWorkloads = JSON.parse(savedWorkloads);

        if (
          Array.isArray(parsedWorkloads) &&
          parsedWorkloads.every(
            (item) =>
              item &&
              typeof item.id === "number" &&
              typeof item.provider === "string" &&
              typeof item.model === "string"
          )
        ) {
          setWorkloads(parsedWorkloads);
        }
      } catch {
        console.error("Could not load saved workloads.");
      }
    }

    setIsLoaded(true);
  }, []);

  // 5. Save workloads whenever they change
  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem(
        "meterline-workloads",
        JSON.stringify(workloads)
      );
    }
  }, [workloads, isLoaded]);

  // 6. Update a particular field in a particular workload
  function updateWorkload(
    id: number,
    field: keyof Workload,
    value: string | number
  ) {
    setWorkloads((current) =>
      current.map((workload) =>
        workload.id === id
          ? { ...workload, [field]: value }
          : workload
      )
    );
  }

  // 7. Add a new workload
  function addWorkload() {
    setWorkloads((current) => {
      const nextId =
        Math.max(0, ...current.map((workload) => workload.id)) + 1;

      return [...current, createWorkload(nextId)];
    });
  }

  // 8. Remove a workload
  function removeWorkload(id: number) {
    setWorkloads((current) =>
      current.filter((workload) => workload.id !== id)
    );
  }

  // 9. Common input styling
  const inputStyle =
    "w-full rounded-lg border border-slate-700 bg-slate-800/80 px-4 py-3 text-sm text-white outline-none transition focus:border-blue-500 focus:ring-1 focus:ring-blue-500";

  const labelStyle =
    "mb-2 block text-sm font-medium text-slate-300";

  return (
    <section className="mx-auto max-w-4xl px-6 py-16">

      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 shadow-xl sm:p-9">

        {/* Main heading */}
        <div className="mb-10">

          <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-blue-400">
            Workload Configuration
          </p>

          <h2 className="text-2xl font-bold text-white sm:text-3xl">
            Analyze Your AI Workloads
          </h2>

          <p className="mt-3 text-sm leading-6 text-slate-400">
            Add each AI use case separately to understand your
            total monthly AI spending.
          </p>

        </div>

        <div className="space-y-8">

          {/* 10. Display all workloads */}
          {workloads.map((workload, index) => (

            <div
              key={workload.id}
              className="rounded-xl border border-slate-700 bg-slate-950/50 p-5 sm:p-6"
            >

              {/* Workload heading */}
              <div className="mb-6 flex items-center justify-between">

                <h3 className="font-semibold text-white">
                  Workload {index + 1}
                </h3>

                {workloads.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeWorkload(workload.id)}
                    className="text-sm text-red-400 transition hover:text-red-300"
                  >
                    Remove
                  </button>
                )}

              </div>

              {/* Model Configuration */}
              <div>

                <h4 className="mb-4 text-sm font-medium text-blue-400">
                  Model Configuration
                </h4>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                  <div>
                    <label className={labelStyle}>
                      AI Provider
                    </label>

                    <select
                      value={workload.provider}
                      onChange={(e) =>
                        updateWorkload(
                          workload.id,
                          "provider",
                          e.target.value
                        )
                      }
                      className={inputStyle}
                    >
                      <option value="OpenAI">OpenAI</option>
                      <option value="Anthropic">Anthropic</option>
                      <option value="Google">Google / Gemini</option>
                      <option value="Mistral">Mistral</option>
                      <option value="DeepSeek">DeepSeek</option>
                      <option value="Groq">Groq</option>
                      <option value="Together AI">Together AI</option>
                    </select>
                  </div>

                  <div>
                    <label className={labelStyle}>
                      Current Model
                    </label>

                    <input
                      type="text"
                      value={workload.model}
                      onChange={(e) =>
                        updateWorkload(
                          workload.id,
                          "model",
                          e.target.value
                        )
                      }
                      placeholder="e.g. GPT-4.1"
                      className={inputStyle}
                    />
                  </div>

                  <div>
                    <label className={labelStyle}>
                      Task Type
                    </label>

                    <select
                      value={workload.taskType}
                      onChange={(e) =>
                        updateWorkload(
                          workload.id,
                          "taskType",
                          e.target.value
                        )
                      }
                      className={inputStyle}
                    >
                      <option value="chat">Chat</option>
                      <option value="classification">
                        Classification / Extraction
                      </option>
                      <option value="summarisation">
                        Summarisation
                      </option>
                      <option value="code">Code Generation</option>
                      <option value="rag">RAG / Q&A</option>
                      <option value="agentic">
                        Agentic / Multi-step
                      </option>
                    </select>
                  </div>

                  <div>
                    <label className={labelStyle}>
                      Quality Requirement
                    </label>

                    <select
                      value={workload.quality}
                      onChange={(e) =>
                        updateWorkload(
                          workload.id,
                          "quality",
                          e.target.value
                        )
                      }
                      className={inputStyle}
                    >
                      <option value="frontier">
                        Must stay frontier
                      </option>
                      <option value="good_enough">
                        Good enough is fine
                      </option>
                      <option value="cheapest">
                        Cheapest that works
                      </option>
                    </select>
                  </div>

                </div>

              </div>

              <div className="my-7 border-t border-slate-800" />

              {/* Usage Volume */}
              <div>

                <h4 className="mb-4 text-sm font-medium text-blue-400">
                  Usage Volume
                </h4>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                  <div className="sm:col-span-2">
                    <label className={labelStyle}>
                      Monthly Requests
                    </label>

                    <input
                      type="number"
                      min="0"
                      value={workload.requests}
                      onChange={(e) =>
                        updateWorkload(
                          workload.id,
                          "requests",
                          Number(e.target.value)
                        )
                      }
                      className={inputStyle}
                    />
                  </div>

                  <div>
                    <label className={labelStyle}>
                      Average Input Tokens
                    </label>

                    <input
                      type="number"
                      min="0"
                      value={workload.inputTokens}
                      onChange={(e) =>
                        updateWorkload(
                          workload.id,
                          "inputTokens",
                          Number(e.target.value)
                        )
                      }
                      className={inputStyle}
                    />

                    <p className="mt-2 text-xs text-slate-500">
                      Tokens sent per request.
                    </p>
                  </div>

                  <div>
                    <label className={labelStyle}>
                      Average Output Tokens
                    </label>

                    <input
                      type="number"
                      min="0"
                      value={workload.outputTokens}
                      onChange={(e) =>
                        updateWorkload(
                          workload.id,
                          "outputTokens",
                          Number(e.target.value)
                        )
                      }
                      className={inputStyle}
                    />

                    <p className="mt-2 text-xs text-slate-500">
                      Tokens generated per request.
                    </p>
                  </div>

                </div>

              </div>

              <div className="my-7 border-t border-slate-800" />

              {/* Optimization Opportunities */}
              <div>

                <h4 className="mb-4 text-sm font-medium text-blue-400">
                  Optimization Opportunities
                </h4>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                  <div>
                    <label className={labelStyle}>
                      Repeated Input Prefix (%)
                    </label>

                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={workload.prefixShare}
                      onChange={(e) =>
                        updateWorkload(
                          workload.id,
                          "prefixShare",
                          Number(e.target.value)
                        )
                      }
                      className={inputStyle}
                    />

                    <p className="mt-2 text-xs text-slate-500">
                      Share of input tokens repeated across requests.
                    </p>
                  </div>

                  <div>
                    <label className={labelStyle}>
                      Batch Eligible Requests (%)
                    </label>

                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={workload.batchShare}
                      onChange={(e) =>
                        updateWorkload(
                          workload.id,
                          "batchShare",
                          Number(e.target.value)
                        )
                      }
                      className={inputStyle}
                    />

                    <p className="mt-2 text-xs text-slate-500">
                      Requests that can wait up to 24 hours.
                    </p>
                  </div>

                </div>

              </div>

            </div>

          ))}

        </div>

        {/* Add Another Workload */}
        <button
          type="button"
          onClick={addWorkload}
          className="mt-6 w-full rounded-lg border border-dashed border-blue-500/50 px-5 py-4 text-sm font-semibold text-blue-400 transition hover:border-blue-400 hover:bg-blue-500/5"
        >
          + Add Another Workload
        </button>

        {/* Footer */}
        <div className="mt-6 border-t border-slate-800 pt-5">

          <p className="text-xs text-slate-500">
            Usage figures can be estimates. Each workload will be
            analyzed separately before calculating your total costs.
          </p>

        </div>

      </div>

    </section>
  );
}
