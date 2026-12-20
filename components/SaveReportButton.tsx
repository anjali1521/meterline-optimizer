
"use client";

import { useState } from "react";

type Props = {
  reportData: Record<string, any>;
};

export default function SaveReportButton({ reportData }: Props) {
  const [loading, setLoading] = useState(false);
  const [reportUrl, setReportUrl] = useState("");
  const [error, setError] = useState("");

  async function saveReport() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/reports", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(reportData),
      });

      const responseText = await response.text();

console.log("API response status:", response.status);
console.log("API response body:", responseText);

let result;

try {
  result = JSON.parse(responseText);
} catch {
  throw new Error(
    `Invalid API response. Status: ${response.status}. Check terminal for details.`
  );
}

if (!response.ok) {
  throw new Error(result.error || "Unable to save report");
}

      if (!response.ok) {
        throw new Error(result.error || "Unable to save report");
      }

      const fullUrl = `${window.location.origin}${result.shareUrl}`;
      setReportUrl(fullUrl);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(reportUrl);
    } catch {
      setError("Could not copy the link. Please copy it manually.");
    }
  }

  return (
    <div className="mt-6 rounded-2xl border border-indigo-400/20 bg-slate-900/70 p-5">
      <h3 className="text-lg font-semibold text-white">
        Share your report
      </h3>

      <p className="mt-1 text-sm text-slate-400">
        Generate a public link to view this workload cost analysis.
      </p>

      {!reportUrl ? (
        <button
          onClick={saveReport}
          disabled={loading}
          className="mt-4 rounded-xl bg-indigo-600 px-5 py-3 font-medium text-white transition hover:bg-indigo-500 disabled:opacity-50"
        >
          {loading ? "Generating link..." : "Generate report URL"}
        </button>
      ) : (
        <div className="mt-4">
          <div className="break-all rounded-lg border border-white/10 bg-slate-950 p-3 text-sm text-indigo-300">
            {reportUrl}
          </div>

          <button
            onClick={copyLink}
            className="mt-3 rounded-xl bg-emerald-600 px-5 py-2.5 font-medium text-white hover:bg-emerald-500"
          >
            Copy report link
          </button>
        </div>
      )}

      {error && (
        <p className="mt-3 text-sm text-red-400">{error}</p>
      )}
    </div>
  );
}
