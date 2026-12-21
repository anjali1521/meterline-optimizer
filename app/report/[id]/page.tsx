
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
      reason?: unknown;
      explanation?: unknown;
      whyRecommended?: unknown;
      suitability?: unknown;
      benefits?: unknown;
      [key: string]: unknown;
    };

type Workload = {
  id?: string | number;
  taskType?: string;
  task_type?: string;
  provider?: string;
  model?: string;
  currentModel?: RecommendedModelValue;
  current_model?: RecommendedModelValue;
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

function money(value: unknown) {
  return `$${(Number(value) || 0).toFixed(2)}`;
}

function label(key: string) {
  return key
    .replace(/([A-Z])/g, " $1")
    .replace(/[_-]/g, " ")
    .replace(/^./, (char) => char.toUpperCase());
}

function record(value: unknown): Record<string, unknown> {
  if (typeof value === "object" && value !== null && !Array.isArray(value)) {
    return value as Record<string, unknown>;
  }
  return {};
}

function formatValue(value: unknown): string {
  if (value === null || value === undefined || value === "") return "—";

  if (typeof value === "boolean") return value ? "Yes" : "No";

  if (Array.isArray(value)) {
    return value.map(formatValue).join(", ");
  }

  if (typeof value === "object") {
    const item = record(value);
    if (item.model) return formatValue(item.model);

    return Object.entries(item)
      .map(([key, val]) => `${label(key)}: ${formatValue(val)}`)
      .join(" · ");
  }

  return String(value);
}

function getModelName(value: unknown): string {
  if (typeof value === "string") return value;

  const item = record(value);
  return typeof item.model === "string" ? item.model : "Model not specified";
}

function getProvider(value: unknown): string {
  const item = record(value);
  return typeof item.provider === "string" ? item.provider : "";
}

function getExplanation(value: unknown): string[] {
  const item = record(value);
  const explanations: string[] = [];

  const possibleReasons = [
    item.reason,
    item.explanation,
    item.whyRecommended,
    item.suitability,
  ];

  possibleReasons.forEach((reason) => {
    if (typeof reason === "string" && reason.trim()) {
      explanations.push(reason.trim());
    }
  });

  if (Array.isArray(item.benefits)) {
    item.benefits.forEach((benefit) => {
      if (typeof benefit === "string" && benefit.trim()) {
        explanations.push(benefit.trim());
      }
    });
  }

  return [...new Set(explanations)];
}

function SectionHeading({
  number,
  eyebrow,
  title,
  description,
}: {
  number: string;
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <div className="mb-8">
      <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#397e83]">
        {number} / {eyebrow}
      </p>
      <h2 className="mt-3 text-2xl font-semibold tracking-tight text-[#173b57] sm:text-3xl">
        {title}
      </h2>
      <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-500">
        {description}
      </p>
    </div>
  );
}

function CostComparison({
  current,
  optimized,
  savings,
}: {
  current: number;
  optimized: number;
  savings: number;
}) {
  const percentage =
    current > 0 ? Math.max(0, Math.min(100, (optimized / current) * 100)) : 0;

  return (
    <div className="mt-6 rounded-xl border border-[#e1e7e9] bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Estimated monthly savings
          </p>
          <p className="mt-2 text-2xl font-bold text-[#267568]">
            {money(savings)}
          </p>
        </div>
        <div className="rounded-lg bg-[#eaf2ef] px-4 py-3 text-right">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-[#397e83]">
            Cost reduction
          </p>
          <p className="mt-1 text-xl font-bold text-[#267568]">
            {current > 0 ? `${((savings / current) * 100).toFixed(1)}%` : "—"}
          </p>
        </div>
      </div>

      <div className="mt-5">
        <div className="mb-2 flex justify-between text-xs text-slate-500">
          <span>Current cost</span>
          <span>Optimized cost</span>
        </div>
        <div className="h-3 overflow-hidden rounded-full bg-[#e6eaed]">
          <div
            className="h-full rounded-full bg-[#397e83] transition-all"
            style={{ width: `${percentage}%` }}
          />
        </div>
        <div className="mt-3 flex flex-wrap justify-between gap-2 text-xs font-medium">
          <span className="text-slate-600">{money(current)}</span>
          <span className="text-[#267568]">{money(optimized)}</span>
        </div>
      </div>
    </div>
  );
}

function ModelCard({
  type,
  model,
  provider,
  cost,
  description,
}: {
  type: "current" | "suggested";
  model: string;
  provider: string;
  cost: number;
  description: string;
}) {
  const suggested = type === "suggested";

  return (
    <div
      className={`relative flex h-full flex-col rounded-xl border p-5 sm:p-6 ${
        suggested
          ? "border-[#b8d9ce] bg-[#f0f7f3]"
          : "border-[#dce3e9] bg-white"
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <span
          className={`text-[10px] font-bold uppercase tracking-[0.16em] ${
            suggested ? "text-[#267568]" : "text-slate-500"
          }`}
        >
          {suggested ? "Proposed replacement" : "Existing configuration"}
        </span>
        <span
          className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${
            suggested
              ? "bg-[#d9eee4] text-[#267568]"
              : "bg-[#e9edf1] text-[#526274]"
          }`}
        >
          {suggested ? "Suggested" : "Current"}
        </span>
      </div>

      <h4 className="mt-6 break-words text-xl font-bold tracking-tight text-[#173b57]">
        {model}
      </h4>

      <p className="mt-2 text-sm text-slate-500">
        {provider || "Provider not specified"}
      </p>

      <div className="mt-auto border-t border-black/[0.07] pt-5">
        <p className="text-xs text-slate-500">Estimated monthly cost</p>
        <p
          className={`mt-1 text-2xl font-bold ${
            suggested ? "text-[#267568]" : "text-[#263548]"
          }`}
        >
          {money(cost)}
        </p>
        <p className="mt-3 text-xs leading-6 text-slate-500">{description}</p>
      </div>
    </div>
  );
}

function WorkloadAnalysis({
  workload,
  index,
}: {
  workload: Workload;
  index: number;
}) {
  const recommendation =
    workload.recommendedModel ?? workload.recommended_model;

  const currentModelValue =
    workload.currentModel ??
    workload.current_model ??
    workload.model;

  const currentModel =
    getModelName(currentModelValue);

  const currentProvider =
    getProvider(currentModelValue) ||
    (typeof workload.provider === "string" ? workload.provider : "");

  const suggestedModel = getModelName(recommendation);
  const suggestedProvider = getProvider(recommendation);

  const currentCost = Number(workload.currentMonthlyCost) || 0;
  const optimizedCost = Number(workload.optimizedMonthlyCost) || 0;
  const savings =
    typeof workload.monthlySavings === "number"
      ? workload.monthlySavings
      : currentCost - optimizedCost;

  const reasons = getExplanation(recommendation);
  const recommendationData = record(recommendation);

  const qualityTier =
    typeof recommendationData.qualityTier === "string"
      ? recommendationData.qualityTier
      : null;

  const taskName =
    typeof workload.taskType === "string"
      ? workload.taskType
      : typeof workload.task_type === "string"
        ? workload.task_type
        : `Workload ${index + 1}`;

  const excludedFields = [
    "id",
    "taskType",
    "task_type",
    "provider",
    "model",
    "currentModel",
    "current_model",
    "recommendedModel",
    "recommended_model",
    "currentMonthlyCost",
    "optimizedMonthlyCost",
    "monthlySavings",
    "inferredFields",
  ];

  const configuration = Object.entries(workload).filter(
    ([key, value]) =>
      !excludedFields.includes(key) &&
      value !== null &&
      value !== undefined &&
      value !== ""
  );

  const hasRecommendation =
    recommendation !== null && recommendation !== undefined;

  return (
    <article className="break-inside-avoid overflow-hidden rounded-2xl border border-[#dce3e8] bg-[#f8faf9]">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#e1e7e9] bg-white px-5 py-5 sm:px-7">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#397e83]">
            Workload {String(index + 1).padStart(2, "0")}
          </p>
          <h3 className="mt-2 text-xl font-bold text-[#173b57]">
            {taskName}
          </h3>
        </div>

        <span className="rounded-full bg-[#eaf2ef] px-3 py-1.5 text-xs font-semibold text-[#397e83]">
          Individual analysis
        </span>
      </div>

      <div className="p-5 sm:p-7">
        <div className="grid items-stretch gap-4 md:grid-cols-2">
          <ModelCard
            type="current"
            model={currentModel}
            provider={currentProvider}
            cost={currentCost}
            description="Your saved existing model configuration and estimated baseline expenditure."
          />

          {hasRecommendation ? (
            <ModelCard
              type="suggested"
              model={suggestedModel}
              provider={suggestedProvider}
              cost={optimizedCost}
              description="The alternative model selected by the saved optimization analysis."
            />
          ) : (
            <div className="flex min-h-[220px] flex-col justify-center rounded-xl border border-dashed border-[#cbd5df] bg-white p-6">
              <p className="text-sm font-semibold text-[#173b57]">
                No replacement available
              </p>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                No alternative model recommendation was saved for this workload.
              </p>
              <p className="mt-3 text-xs text-slate-400">
                The current configuration is shown without a replacement.
              </p>
            </div>
          )}
        </div>

        <div className="mt-5 rounded-xl border border-[#dce5e2] bg-white p-5 sm:p-6">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#eaf2ef] text-[#397e83]">
              <span className="text-sm font-bold">✦</span>
            </span>
            <div>
              <h4 className="text-sm font-bold text-[#173b57]">
                Why this recommendation?
              </h4>
              <p className="mt-1 text-xs text-slate-500">
                Recommendation reasoning from the saved analysis
              </p>
            </div>
          </div>

          {reasons.length > 0 ? (
            <ul className="mt-5 space-y-3">
              {reasons.map((reason, reasonIndex) => (
                <li
                  key={reasonIndex}
                  className="flex items-start gap-3 text-sm leading-6 text-slate-600"
                >
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#397e83]" />
                  {reason}
                </li>
              ))}
            </ul>
          ) : hasRecommendation ? (
            <div className="mt-5 space-y-3 text-sm leading-6 text-slate-600">
              {optimizedCost < currentCost ? (
                <p>
                  <strong className="text-[#267568]">
                    Lower estimated cost:
                  </strong>{" "}
                  this recommendation reduces the estimated monthly cost by{" "}
                  {money(currentCost - optimizedCost)} compared with the current
                  configuration.
                </p>
              ) : optimizedCost === currentCost ? (
                <p>
                  The saved estimates show the same monthly cost for both
                  configurations. No cost reduction is established by this
                  comparison.
                </p>
              ) : (
                <p>
                  The suggested configuration has a higher estimated monthly
                  cost. Review its requirements before considering a
                  replacement.
                </p>
              )}

              {qualityTier && (
                <p>
                  <strong className="text-[#173b57]">
                    Catalogue quality tier:
                  </strong>{" "}
                  {qualityTier}. This is the saved catalogue classification,
                  not an independent benchmark result.
                </p>
              )}

              <p className="border-t border-[#e5e9ed] pt-3 text-xs text-slate-400">
                Detailed technical reasoning was not included in the saved
                recommendation data.
              </p>
            </div>
          ) : (
            <p className="mt-5 text-sm leading-6 text-slate-500">
              No replacement reasoning was saved for this workload.
            </p>
          )}
        </div>

        {configuration.length > 0 && (
          <div className="mt-5 rounded-xl border border-[#e1e7e9] bg-white p-5 sm:p-6">
            <h4 className="text-sm font-bold text-[#173b57]">
              Workload configuration
            </h4>
            <p className="mt-1 text-xs text-slate-500">
              Parameters used in the saved cost analysis
            </p>

            <dl className="mt-4 grid gap-x-8 sm:grid-cols-2">
              {configuration.map(([key, value]) => (
                <div
                  key={key}
                  className="flex items-start justify-between gap-4 border-b border-[#edf0f2] py-3"
                >
                  <dt className="text-xs text-slate-500">{label(key)}</dt>
                  <dd className="max-w-[60%] break-words text-right text-xs font-semibold text-[#334155]">
                    {formatValue(value)}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        )}

        <CostComparison
          current={currentCost}
          optimized={hasRecommendation ? optimizedCost : currentCost}
          savings={hasRecommendation ? savings : 0}
        />
      </div>
    </article>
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
            err instanceof Error ? err.message : "Unable to load report"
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
  const annualSavings =
    Number(report?.annualSavings) || monthlySavings * 12;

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
            {/* COVER */}
            <header className="relative overflow-hidden bg-[#142b40] px-7 py-10 text-white sm:px-12 sm:py-14 lg:px-16">
              <div className="absolute -right-24 -top-32 h-96 w-96 rounded-full border border-white/[0.08]" />
              <div className="absolute -right-12 -top-20 h-72 w-72 rounded-full border border-white/[0.08]" />
              <div className="absolute -bottom-40 right-48 h-72 w-72 rounded-full border border-[#62a99c]/20" />

              <div className="relative z-10">
                <div className="flex flex-wrap items-center justify-between gap-5 border-b border-white/15 pb-7">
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
              {/* EXECUTIVE SUMMARY */}
              <section>
                <SectionHeading
                  number="01"
                  eyebrow="Executive Summary"
                  title="Financial Overview"
                  description="A consolidated view of current expenditure, optimized expenditure and the estimated financial benefit across your analyzed workloads."
                />

                <div className="grid gap-7 border-y border-[#dce2e7] py-8 sm:grid-cols-2 lg:grid-cols-4">
                  {[
                    {
                      title: "Current monthly cost",
                      value: money(current),
                      subtitle: "Baseline expenditure",
                      color: "text-[#263548]",
                    },
                    {
                      title: "Optimized monthly cost",
                      value: money(optimized),
                      subtitle: "Recommended expenditure",
                      color: "text-[#315f83]",
                    },
                    {
                      title: "Monthly savings",
                      value: money(monthlySavings),
                      subtitle: "Estimated cost reduction",
                      color: "text-[#27816f]",
                    },
                    {
                      title: "Annual savings",
                      value: money(annualSavings),
                      subtitle: "Projected yearly benefit",
                      color: "text-[#27816f]",
                    },
                  ].map((item) => (
                    <div key={item.title}>
                      <p className="text-xs font-medium text-slate-500">
                        {item.title}
                      </p>
                      <p
                        className={`mt-3 text-2xl font-semibold tracking-tight ${item.color}`}
                      >
                        {item.value}
                      </p>
                      <p className="mt-2 text-xs text-slate-400">
                        {item.subtitle}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="mt-7 flex flex-wrap items-center justify-between gap-4 rounded-xl bg-[#eaf2ef] px-6 py-5">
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

              {/* SPENDING COMPARISON */}
              <section className="mt-16">
                <SectionHeading
                  number="02"
                  eyebrow="Cost Analysis"
                  title="Spending Comparison"
                  description="See how the total estimated monthly expenditure changes after applying the saved model recommendations."
                />

                <div className="space-y-8 rounded-xl border border-[#e1e7e9] bg-white p-6 sm:p-8">
                  <div>
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                      <span className="text-sm font-semibold text-[#334155]">
                        Current expenditure
                      </span>
                      <span className="text-sm font-bold text-[#263548]">
                        {money(current)}
                      </span>
                    </div>
                    <div className="h-4 overflow-hidden rounded-full bg-[#e4e8ec]">
                      <div className="h-full w-full rounded-full bg-[#82909f]" />
                    </div>
                  </div>

                  <div>
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                      <span className="text-sm font-semibold text-[#334155]">
                        Optimized expenditure
                      </span>
                      <span className="text-sm font-bold text-[#267568]">
                        {money(optimized)}
                      </span>
                    </div>
                    <div className="h-4 overflow-hidden rounded-full bg-[#e4e8ec]">
                      <div
                        className="h-full rounded-full bg-[#397e83]"
                        style={{ width: `${optimizedPercent}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#e5e9ed] pt-5">
                    <p className="text-sm text-slate-500">
                      Estimated monthly financial benefit
                    </p>
                    <p className="text-xl font-bold text-[#27816f]">
                      {money(monthlySavings)}
                    </p>
                  </div>
                </div>
              </section>

              {/* WORKLOAD ANALYSIS */}
              <section className="mt-16">
                <SectionHeading
                  number="03"
                  eyebrow="Technical Assessment"
                  title="Workload-by-Workload Recommendations"
                  description="Each workload is evaluated independently, showing your existing model, the suggested replacement, estimated cost impact and available recommendation reasoning."
                />

                {workloads.length === 0 ? (
                  <p className="border-y border-[#dce2e7] py-8 text-sm text-slate-500">
                    No workload information is available.
                  </p>
                ) : (
                  <div className="space-y-8">
                    {workloads.map((workload, index) => (
                      <WorkloadAnalysis
                        key={workload.id ?? index}
                        workload={workload}
                        index={index}
                      />
                    ))}
                  </div>
                )}
              </section>

              {/* FINAL FINANCIAL IMPACT */}
              <section className="mt-16">
                <div className="relative overflow-hidden rounded-2xl bg-[#142b40] px-7 py-9 text-white sm:px-10 sm:py-11">
                  <div className="absolute -right-16 -top-20 h-64 w-64 rounded-full border border-white/[0.08]" />
                  <div className="absolute -right-8 -top-12 h-48 w-48 rounded-full border border-[#62a99c]/20" />

                  <div className="relative z-10">
                    <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#8dc4b8]">
                      04 / Final Financial Impact
                    </p>

                    <h2 className="mt-3 text-2xl font-semibold sm:text-3xl">
                      Your Optimization Potential
                    </h2>

                    <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-300">
                      Based on the saved workload configurations and
                      recommendations, here is the estimated financial impact
                      of the proposed optimization.
                    </p>

                    <div className="mt-9 grid gap-8 border-t border-white/15 pt-8 sm:grid-cols-3">
                      <div>
                        <p className="text-xs text-slate-400">
                          Current monthly spend
                        </p>
                        <p className="mt-2 text-2xl font-semibold">
                          {money(current)}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-slate-400">
                          Optimized monthly spend
                        </p>
                        <p className="mt-2 text-2xl font-semibold text-[#a9d7c5]">
                          {money(optimized)}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-slate-400">
                          Monthly savings
                        </p>
                        <p className="mt-2 text-2xl font-bold text-[#8fd1b5]">
                          {money(monthlySavings)}
                        </p>
                      </div>
                    </div>

                    <div className="mt-8 rounded-xl border border-white/10 bg-white/[0.06] p-6">
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#8dc4b8]">
                        Estimated annual savings
                      </p>
                      <p className="mt-2 text-3xl font-bold sm:text-4xl">
                        {money(annualSavings)}
                      </p>
                      <p className="mt-2 text-xs text-slate-400">
                        Calculated from the saved monthly savings estimate.
                      </p>
                    </div>
                  </div>
                </div>
              </section>

              {/* CONCLUSION */}
              <section className="mt-14 border-t border-[#dce2e7] pt-9">
                <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#397e83]">
                  05 / Conclusion
                </p>

                <h2 className="mt-3 text-2xl font-semibold text-[#173b57]">
                  Optimization Summary
                </h2>

                <p className="mt-5 max-w-4xl text-sm leading-8 text-slate-600">
                  The analysis identifies potential opportunities to reduce AI
                  workload expenditure through alternative model selection.
                  Across {workloads.length} analyzed workload
                  {workloads.length === 1 ? "" : "s"}, the saved report estimates
                  a monthly cost reduction of {money(monthlySavings)} and
                  projected annual savings of {money(annualSavings)}.
                  These figures are estimates based on the pricing and
                  configurations saved when this report was generated.
                </p>
              </section>

              {/* FOOTER */}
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
