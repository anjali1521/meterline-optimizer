
"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Navbar from "@/components/Navbar";

type RecommendedModelValue =
  | string
  | {
      model?: unknown;
      provider?: unknown;
      qualityTier?: unknown;
      [key: string]: unknown;
    };

type Workload = {
  id?: string | number;
  taskType?: string;
  task_type?: string;
  provider?: string;
  recommendedModel?: RecommendedModelValue;
  recommended_model?: RecommendedModelValue;
  currentMonthlyCost?: number;
  optimizedMonthlyCost?: number;
  monthlySavings?: number;
  [key: string]: unknown;
};

type Report = {
  workloads?: Workload[];
  currentMonthlySpend?: number;
  optimizedMonthlySpend?: number;
  monthlySavings?: number;
  annualSavings?: number;
};

type ReportResponse = {
  report: Report;
  createdAt: string;
};

function money(value: number | undefined) {
  return `$${(Number(value) || 0).toFixed(2)}`;
}

function label(key: string) {
  return key
    .replace(/([A-Z])/g, " $1")
    .replace(/[_-]/g, " ")
    .replace(/^./, (char) => char.toUpperCase());
}

function formatValue(value: unknown): string {
  if (value === null || value === undefined) return "—";

  if (typeof value === "boolean") {
    return value ? "Yes" : "No";
  }

  if (typeof value === "object") {
    if (Array.isArray(value)) {
      return value.map(formatValue).join(", ");
    }

    const record = value as Record<string, unknown>;

    if (record.model) {
      return formatValue(record.model);
    }

    return Object.entries(record)
      .map(([key, val]) => `${label(key)}: ${formatValue(val)}`)
      .join(" · ");
  }

  return String(value);
}

function RecommendedModel({ value }: { value: unknown }) {
  const isObject = typeof value === "object" && value !== null;

  const model = isObject
    ? (value as Record<string, unknown>).model
    : value;

  const provider = isObject
    ? (value as Record<string, unknown>).provider
    : null;

  return (
    <div className="flex flex-wrap items-center gap-3">
      <span className="font-semibold text-[#173b57]">
        {formatValue(model)}
      </span>

      {typeof provider === "string" && provider && (
        <span className="rounded-full bg-[#e5f0ee] px-3 py-1 text-xs font-semibold text-[#267568]">
          {provider}
        </span>
      )}
    </div>
  );
}

function PublicReportContent() {
  const params = useParams<{ id: string }>();
  const id = params.id;

  const [data, setData] = useState<ReportResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadReport() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(`/api/reports/${id}`);
        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.error || "Report not found");
        }

        if (!cancelled) {
          setData(result);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load report"
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    if (id) loadReport();

    return () => {
      cancelled = true;
    };
  }, [id]);

  const report = data?.report;

  const workloads = Array.isArray(report?.workloads)
    ? report.workloads
    : [];

  const current = Number(report?.currentMonthlySpend) || 0;
  const optimized = Number(report?.optimizedMonthlySpend) || 0;
  const monthlySavings = Number(report?.monthlySavings) || 0;
  const annualSavings = Number(report?.annualSavings) || 0;

  const savingsPercent =
    current > 0 ? (monthlySavings / current) * 100 : 0;

  const optimizedPercent =
    current > 0
      ? Math.min(100, Math.max(0, (optimized / current) * 100))
      : 0;

  return (
    <main className="min-h-screen bg-[#e9edf2] text-[#263548]">
      <Navbar />

      <div className="mx-auto w-full max-w-[1240px] px-4 py-8 sm:px-7 lg:px-10 lg:py-12">
        {loading ? (
          <div className="flex min-h-[55vh] flex-col items-center justify-center">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#cbd5df] border-t-[#173b57]" />
            <p className="mt-4 text-sm text-slate-500">
              Preparing your report...
            </p>
          </div>
        ) : error ? (
          <div className="mx-auto max-w-xl bg-[#fbfaf7] p-10 text-center shadow-sm">
            <h1 className="text-2xl font-bold text-[#173b57]">
              Report unavailable
            </h1>
            <p className="mt-3 text-sm text-slate-500">{error}</p>
          </div>
        ) : report ? (
          <article className="overflow-hidden bg-[#fbfaf7] shadow-[0_18px_65px_rgba(31,45,61,0.12)]">
            <header className="relative overflow-hidden bg-[#142b40] px-7 py-10 text-white sm:px-12 sm:py-14 lg:px-16">
              <div className="absolute -right-24 -top-32 h-96 w-96 rounded-full border border-white/[0.08]" />
              <div className="absolute -right-12 -top-20 h-72 w-72 rounded-full border border-white/[0.08]" />
              <div className="absolute -bottom-40 right-48 h-72 w-72 rounded-full border border-[#62a99c]/20" />

              <div className="relative z-10">
                <div className="flex flex-wrap items-center justify-between gap-5 border-b border-white/15 pb-7">
                  <div>
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center bg-[#397e83] text-lg font-bold">
                        M
                      </div>
                      <div>
                        <p className="text-sm font-bold tracking-[0.18em]">
                          METERLINE
                        </p>
                        <p className="mt-1 text-[10px] uppercase tracking-[0.2em] text-slate-400">
                          LLM Cost Optimizer
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="text-left sm:text-right">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8dc4b8]">
                      Analysis Document
                    </p>
                    <p className="mt-1 text-sm text-slate-300">
                      Public Report
                    </p>
                  </div>
                </div>

                <div className="mt-14 max-w-3xl">
                  <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#8dc4b8]">
                    AI Infrastructure & Cost Intelligence
                  </p>

                  <h1 className="mt-5 text-3xl font-semibold leading-tight tracking-tight sm:text-5xl">
                    Workload Cost
                    <br />
                    Optimization Report
                  </h1>

                  <p className="mt-6 max-w-2xl text-sm leading-7 text-slate-300 sm:text-base">
                    A financial and technical assessment of AI workloads,
                    model selection, cost efficiency and potential savings.
                  </p>
                </div>

                <div className="mt-14 grid gap-6 border-t border-white/15 pt-7 sm:grid-cols-3">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.18em] text-slate-400">
                      Report date
                    </p>
                    <p className="mt-2 text-sm font-medium text-white">
                      {data?.createdAt
                        ? new Date(data.createdAt).toLocaleDateString(
                            "en-IN",
                            {
                              day: "2-digit",
                              month: "long",
                              year: "numeric",
                            }
                          )
                        : "Unknown"}
                    </p>
                  </div>

                  <div>
                    <p className="text-[10px] uppercase tracking-[0.18em] text-slate-400">
                      Workloads analyzed
                    </p>
                    <p className="mt-2 text-sm font-medium text-white">
                      {workloads.length} workloads
                    </p>
                  </div>

                  <div>
                    <p className="text-[10px] uppercase tracking-[0.18em] text-slate-400">
                      Report reference
                    </p>
                    <p className="mt-2 break-all text-sm font-medium text-white">
                      {id}
                    </p>
                  </div>
                </div>
              </div>
            </header>

            <div className="px-6 py-12 sm:px-10 lg:px-16 lg:py-16">
              <section>
                <div className="mb-8">
                  <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#397e83]">
                    01 / Executive Summary
                  </p>
                  <h2 className="mt-3 text-2xl font-semibold tracking-tight text-[#173b57] sm:text-3xl">
                    Financial Overview
                  </h2>
                  <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-500">
                    Summary of the current expenditure, optimized
                    expenditure and projected financial benefits.
                  </p>
                </div>

                <div className="grid gap-7 border-y border-[#dce2e7] py-8 sm:grid-cols-2 lg:grid-cols-4">
                  <div>
                    <p className="text-xs font-medium text-slate-500">
                      Current monthly cost
                    </p>
                    <p className="mt-3 text-2xl font-semibold tracking-tight text-[#263548]">
                      {money(current)}
                    </p>
                    <p className="mt-2 text-xs text-slate-400">
                      Baseline expenditure
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-medium text-slate-500">
                      Optimized monthly cost
                    </p>
                    <p className="mt-3 text-2xl font-semibold tracking-tight text-[#315f83]">
                      {money(optimized)}
                    </p>
                    <p className="mt-2 text-xs text-slate-400">
                      Recommended expenditure
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-medium text-slate-500">
                      Monthly savings
                    </p>
                    <p className="mt-3 text-2xl font-semibold tracking-tight text-[#27816f]">
                      {money(monthlySavings)}
                    </p>
                    <p className="mt-2 text-xs text-slate-400">
                      Estimated cost reduction
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-medium text-slate-500">
                      Annual savings
                    </p>
                    <p className="mt-3 text-2xl font-semibold tracking-tight text-[#27816f]">
                      {money(annualSavings)}
                    </p>
                    <p className="mt-2 text-xs text-slate-400">
                      Projected yearly benefit
                    </p>
                  </div>
                </div>

                <div className="mt-7 flex flex-wrap items-center justify-between gap-4 bg-[#eaf2ef] px-6 py-5">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#397e83]">
                      Overall estimated savings
                    </p>
                    <p className="mt-1 text-sm text-[#456b65]">
                      Reduction in monthly AI workload expenditure
                    </p>
                  </div>
                  <p className="text-3xl font-bold text-[#267568]">
                    {savingsPercent.toFixed(1)}%
                  </p>
                </div>
              </section>

              <section className="mt-16">
                <div className="mb-8">
                  <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#397e83]">
                    02 / Cost Analysis
                  </p>
                  <h2 className="mt-3 text-2xl font-semibold text-[#173b57] sm:text-3xl">
                    Spending Comparison
                  </h2>
                  <p className="mt-3 text-sm leading-7 text-slate-500">
                    Comparison of baseline and optimized monthly
                    expenditure.
                  </p>
                </div>

                <div className="space-y-8 border-y border-[#dce2e7] py-9">
                  <div>
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span className="h-3 w-3 bg-[#82909f]" />
                        <span className="text-sm font-semibold text-[#334155]">
                          Current expenditure
                        </span>
                      </div>
                      <span className="text-sm font-bold text-[#263548]">
                        {money(current)}
                      </span>
                    </div>
                    <div className="h-4 bg-[#e4e8ec]">
                      <div className="h-full w-full bg-[#82909f]" />
                    </div>
                  </div>

                  <div>
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span className="h-3 w-3 bg-[#397e83]" />
                        <span className="text-sm font-semibold text-[#334155]">
                          Optimized expenditure
                        </span>
                      </div>
                      <span className="text-sm font-bold text-[#267568]">
                        {money(optimized)}
                      </span>
                    </div>
                    <div className="h-4 bg-[#e4e8ec]">
                      <div
                        className="h-full bg-[#397e83]"
                        style={{ width: `${optimizedPercent}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                  <p className="text-sm text-slate-500">
                    Estimated monthly financial benefit
                  </p>
                  <p className="text-xl font-bold text-[#27816f]">
                    {money(monthlySavings)}
                  </p>
                </div>
              </section>

              <section className="mt-16">
                <div className="mb-8">
                  <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#397e83]">
                    03 / Technical Assessment
                  </p>
                  <h2 className="mt-3 text-2xl font-semibold text-[#173b57] sm:text-3xl">
                    Workload Analysis
                  </h2>
                  <p className="mt-3 text-sm leading-7 text-slate-500">
                    Individual workload configurations, model choices and
                    optimization recommendations.
                  </p>
                </div>

                {workloads.length === 0 ? (
                  <p className="border-y border-[#dce2e7] py-8 text-sm text-slate-500">
                    No workload information is available.
                  </p>
                ) : (
                  <div className="space-y-12">
                    {workloads.map((workload, index) => {
                      const entries = Object.entries(workload).filter(
                        ([key]) =>
                          key !== "recommendedModel" &&
                          key !== "recommended_model"
                      );

                      const recommended =
                        workload.recommendedModel ??
                        workload.recommended_model;

                      return (
                        <article
                          key={workload.id ?? index}
                          className="break-inside-avoid"
                        >
                          <div className="flex flex-wrap items-end justify-between gap-4 border-b-2 border-[#173b57] pb-5">
                            <div>
                              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#397e83]">
                                Workload {String(index + 1).padStart(2, "0")}
                              </p>
                              <h3 className="mt-2 text-xl font-semibold text-[#173b57] sm:text-2xl">
                                {typeof workload.taskType === "string"
                                  ? workload.taskType
                                  : typeof workload.task_type === "string"
                                    ? workload.task_type
                                    : `Workload ${index + 1}`}
                              </h3>
                            </div>

                            <p className="text-xs text-slate-500">
                              {typeof workload.provider === "string"
                                ? workload.provider
                                : "AI workload"}
                            </p>
                          </div>

                          <div className="mt-5">
                            <h4 className="mb-3 text-xs font-bold uppercase tracking-[0.15em] text-slate-500">
                              Workload configuration
                            </h4>

                            <dl className="grid grid-cols-1 gap-x-12 sm:grid-cols-2">
                              {entries.map(([key, value]) => (
                                <div
                                  key={key}
                                  className="flex items-start justify-between gap-4 border-b border-[#e5e9ed] py-4"
                                >
                                  <dt className="text-sm text-slate-500">
                                    {label(key)}
                                  </dt>
                                  <dd className="max-w-[60%] break-words text-right text-sm font-semibold text-[#334155]">
                                    {formatValue(value)}
                                  </dd>
                                </div>
                              ))}
                            </dl>
                          </div>

                          {recommended !== undefined &&
                            recommended !== null && (
                              <div className="mt-7 border-l-4 border-[#397e83] bg-[#eaf2ef] px-6 py-5">
                                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#397e83]">
                                  Recommended Model
                                </p>
                                <div className="mt-3">
                                  <RecommendedModel value={recommended} />
                                </div>

                                {typeof recommended === "object" &&
                                  typeof recommended.qualityTier === "string" && (
                                    <p className="mt-3 text-xs text-[#56736d]">
                                      Quality tier: {recommended.qualityTier}
                                    </p>
                                  )}
                              </div>
                            )}

                          <div className="mt-7 grid gap-6 border-y border-[#dce2e7] py-6 sm:grid-cols-3">
                            <div>
                              <p className="text-xs text-slate-500">
                                Current monthly cost
                              </p>
                              <p className="mt-2 text-lg font-semibold text-[#334155]">
                                {money(Number(workload.currentMonthlyCost))}
                              </p>
                            </div>

                            <div>
                              <p className="text-xs text-slate-500">
                                Optimized monthly cost
                              </p>
                              <p className="mt-2 text-lg font-semibold text-[#315f83]">
                                {money(Number(workload.optimizedMonthlyCost))}
                              </p>
                            </div>

                            <div>
                              <p className="text-xs text-slate-500">
                                Monthly savings
                              </p>
                              <p className="mt-2 text-lg font-semibold text-[#27816f]">
                                {money(Number(workload.monthlySavings))}
                              </p>
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </section>

              <section className="mt-16 border-t-2 border-[#173b57] pt-9">
                <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#397e83]">
                  04 / Conclusion
                </p>

                <h2 className="mt-3 text-2xl font-semibold text-[#173b57]">
                  Optimization Summary
                </h2>

                <p className="mt-5 max-w-4xl text-sm leading-8 text-slate-600">
                  The analysis identifies opportunities to reduce AI
                  workload expenditure through optimized model selection.
                  Based on the saved workload configuration, the estimated
                  monthly cost reduction is {money(monthlySavings)}, with
                  projected annual savings of {money(annualSavings)}.
                  These figures are estimates based on the pricing and
                  configuration used when this report was generated.
                </p>
              </section>

              <footer className="mt-16 border-t border-[#dce2e7] pt-8">
                <div className="flex flex-wrap items-end justify-between gap-6">
                  <div>
                    <p className="text-sm font-bold tracking-[0.2em] text-[#173b57]">
                      METERLINE
                    </p>
                    <p className="mt-2 text-xs text-slate-500">
                      LLM Cost Optimizer
                    </p>
                  </div>

                  <div className="text-left sm:text-right">
                    <p className="text-xs font-semibold text-slate-600">
                      Workload Cost Intelligence
                    </p>
                    <p className="mt-2 text-xs text-slate-400">
                      Generated report · {workloads.length} workloads analyzed
                    </p>
                  </div>
                </div>

                <p className="mt-8 border-t border-[#e5e9ed] pt-5 text-[11px] leading-6 text-slate-400">
                  This report contains a saved snapshot of workload
                  configurations and estimated optimization results.
                  Financial outcomes may vary depending on actual usage,
                  provider pricing and workload requirements. Anyone with
                  this public report link may be able to view its contents.
                </p>
              </footer>
            </div>
          </article>
        ) : null}
      </div>
    </main>
  );
}

export default function PublicReportPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[#e9edf2] text-[#173b57]">
          Loading report...
        </main>
      }
    >
      <PublicReportContent />
    </Suspense>
  );
}
