
"use client";

import { useState } from "react";

type Props = {
  reportData: Record<string, unknown>;
};

export default function SaveReportButton({ reportData }: Props) {
  const [reportId, setReportId] = useState("");
  const [reportUrl, setReportUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [leadSaved, setLeadSaved] = useState(false);
  const [reportReady, setReportReady] = useState(false);
  const [error, setError] = useState("");

  const [email, setEmail] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [role, setRole] = useState("");
  const [monthlySpendBand, setMonthlySpendBand] = useState("");

  async function submitLead(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setLoading(true);
    setError("");

    try {
      let currentReportId = reportId;

      if (!currentReportId) {
        const reportResponse = await fetch("/reports", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(reportData),
        });

        const reportResult = await reportResponse.json();

        if (!reportResponse.ok) {
          throw new Error(
            reportResult.error || "Could not generate your report."
          );
        }

        currentReportId = reportResult.reportId;
        setReportId(currentReportId);
      }

      const fullUrl =
        `${window.location.origin}/report/${currentReportId}`;

      setReportUrl(fullUrl);
      setReportReady(true);

      const leadResponse = await fetch("/api/leads", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          companyName,
          role,
          monthlySpendBand,
          reportId: currentReportId,
        }),
      });

      const leadResult = await leadResponse.json();

      if (!leadResponse.ok) {
        throw new Error(
          leadResult.error || "Could not send your report."
        );
      }

      setLeadSaved(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(reportUrl);
      setError("");
    } catch {
      setError("Could not copy the link. Please copy it manually.");
    }
  }

  return (
    <div className="mt-6 rounded-2xl border border-indigo-400/20 bg-slate-900/70 p-5">
      {!reportReady ? (
        <>
          <h3 className="text-lg font-semibold text-white">
            Get your optimization report
          </h3>

          <p className="mt-1 text-sm text-slate-400">
            Receive your saved report and shareable report link directly
            in your inbox.
          </p>

          <form onSubmit={submitLead} className="mt-5 space-y-4">
            <div>
              <label className="mb-1 block text-sm text-slate-300">
                Work email *
              </label>

              <input
                type="email"
                required
                maxLength={255}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                className="w-full rounded-lg border border-white/10 bg-slate-950 px-3 py-2.5 text-white outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm text-slate-300">
                Company name
              </label>

              <input
                type="text"
                maxLength={120}
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="Your company"
                className="w-full rounded-lg border border-white/10 bg-slate-950 px-3 py-2.5 text-white outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm text-slate-300">
                Your role
              </label>

              <input
                type="text"
                maxLength={100}
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="Developer, Founder, CTO..."
                className="w-full rounded-lg border border-white/10 bg-slate-950 px-3 py-2.5 text-white outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm text-slate-300">
                Approximate monthly LLM spend
              </label>

              <select
                value={monthlySpendBand}
                onChange={(e) => setMonthlySpendBand(e.target.value)}
                className="w-full rounded-lg border border-white/10 bg-slate-950 px-3 py-2.5 text-white outline-none focus:border-indigo-500"
              >
                <option value="">Select a range</option>
                <option value="Under $100">Under $100</option>
                <option value="$100-$500">$100–$500</option>
                <option value="$500-$1,000">$500–$1,000</option>
                <option value="$1,000-$5,000">$1,000–$5,000</option>
                <option value="Above $5,000">Above $5,000</option>
                <option value="Not sure">Not sure</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-indigo-600 px-5 py-3 font-medium text-white transition hover:bg-indigo-500 disabled:opacity-50"
            >
              {loading ? "Preparing your report..." : "Email me my report"}
            </button>

            <p className="text-center text-xs text-slate-500">
              Your cost analysis is free. We&apos;ll email you a link to
              your saved report.
            </p>
          </form>
        </>
           ) : leadSaved ? (
        <div className="mx-auto w-full max-w-xl space-y-4 rounded-2xl border border-emerald-500/20 bg-slate-900/70 p-5 sm:p-6">
          <div>
            <h3 className="text-lg font-semibold text-emerald-400">
              Your report is ready!
            </h3>

            <p className="mt-1 text-sm text-slate-300">
              Your report link has been sent to {email}.
            </p>
          </div>

          <input
            type="text"
            readOnly
            value={reportUrl}
            onClick={(e) => e.currentTarget.select()}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-emerald-300 outline-none transition focus:border-emerald-500"
          />

          <button
            type="button"
            onClick={copyLink}
            className="cursor-pointer rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg transition-all duration-200 hover:-translate-y-0.5 hover:bg-emerald-500 hover:shadow-emerald-500/20 active:translate-y-0 active:scale-95"
          >
            Copy Report Link
          </button>
        </div>
      ) : (
        <div className="mx-auto w-full max-w-xl space-y-4 rounded-2xl border border-emerald-500/20 bg-slate-900/70 p-5 sm:p-6">
          <div>
            <h3 className="text-lg font-semibold text-white">
              Your report is saved!
            </h3>

            <p className="mt-1 text-sm text-slate-400">
              Email delivery is currently unavailable. You can still access your report using this link.
            </p>
          </div>

          <input
            type="text"
            readOnly
            value={reportUrl}
            onClick={(e) => e.currentTarget.select()}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-emerald-300 outline-none transition focus:border-emerald-500"
          />

          <button
            type="button"
            onClick={copyLink}
            className="cursor-pointer rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg transition-all duration-200 hover:-translate-y-0.5 hover:bg-emerald-500 hover:shadow-emerald-500/20 active:translate-y-0 active:scale-95"
          >
            Copy Report Link
          </button>

          {error && (
            <p className="text-sm text-rose-400">{error}</p>
          )}
        </div>
      )}
    </div>
  );
}