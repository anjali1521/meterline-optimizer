
"use client";

import { useEffect, useState } from "react";
import { calculateCost } from "@/lib/calculateCosts";

export default function ResultsPage() {
  const [workloads, setWorkloads] = useState<any[]>([]);

  useEffect(() => {
  const saved = localStorage.getItem("meterline-workloads");

  if (saved) {
    try {
      const parsed = JSON.parse(saved);

      if (Array.isArray(parsed)) {
        setWorkloads(parsed);
      } else {
        setWorkloads([]);
      }
    } catch {
      setWorkloads([]);
    }
  }
}, []);

  const results = workloads.map((workload) => {
    const cost = calculateCost(
      workload.model,
      Number(workload.inputTokens),
      Number(workload.outputTokens),
      Number(workload.monthlyRequests)
    );

    return { ...workload, cost };
  });

  const totalSpend = results.reduce(
    (sum, item) => sum + (item.cost?.totalCost || 0),
    0
  );

  return (
    <main className="min-h-screen bg-slate-950 text-white p-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold mb-2">
          Your Cost Analysis
        </h1>

        <p className="text-slate-400 mb-8">
          Review your current AI workload spending.
        </p>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 mb-8">
          <p className="text-slate-400">Estimated monthly spend</p>
          <h2 className="text-4xl font-bold mt-2">
            ${totalSpend.toFixed(2)}
          </h2>
        </div>

        <h2 className="text-xl font-semibold mb-4">
          Workload Breakdown
        </h2>

        {results.length === 0 ? (
          <p className="text-slate-400">
            No workloads found. Please add a workload first.
          </p>
        ) : (
          <div className="space-y-4">
            {results.map((item, index) => (
              <div
                key={item.id ?? index}
                className="bg-slate-900 border border-slate-800 rounded-xl p-5"
              >
                <h3 className="font-semibold text-lg">
                  {item.provider} — {item.model}
                </h3>

                <p className="text-slate-400 mt-2">
                  Monthly requests: {item.monthlyRequests}
                </p>

                <p className="text-slate-400">
                  Estimated monthly cost:{" "}
                  {item.cost
                    ? `$${item.cost.totalCost.toFixed(4)}`
                    : "Pricing unavailable"}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
