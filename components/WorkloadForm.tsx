
"use client";

import { useState } from "react";

export default function WorkloadForm() {
  const [requests, setRequests] = useState(50000);
  const [inputTokens, setInputTokens] = useState(1000);
  const [outputTokens, setOutputTokens] = useState(500);
  const [provider, setProvider] = useState("OpenAI");
  const [model, setModel] = useState("");

  return (
    <section className="mx-auto max-w-3xl px-6 py-16">
      <div className="rounded-2xl border border-slate-700 bg-slate-900 p-8">

        <h2 className="text-2xl font-bold">
          Your LLM Workload
        </h2>

        <p className="mt-2 text-slate-400">
          Enter your monthly AI usage details.
        </p>

        <div className="mt-8 space-y-6">

          <div>
            <label className="mb-2 block text-sm text-slate-300">
              Monthly Requests
            </label>

            <input
              type="number"
              value={requests}
              onChange={(e) => setRequests(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-700 bg-slate-800 p-3 text-white"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-slate-300">
              Average Input Tokens
            </label>

            <input
              type="number"
              value={inputTokens}
              onChange={(e) => setInputTokens(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-700 bg-slate-800 p-3 text-white"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-slate-300">
              Average Output Tokens
            </label>

            <input
              type="number"
              value={outputTokens}
              onChange={(e) => setOutputTokens(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-700 bg-slate-800 p-3 text-white"
            />
          </div>

        </div>

      </div>
    </section>
  );
}
