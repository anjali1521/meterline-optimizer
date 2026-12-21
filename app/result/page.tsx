
"use client";

import { useEffect, useMemo, useState } from "react";
import SaveReportButton from "@/components/SaveReportButton";
import {
  calculateWorkloadCosts,
  calculateCost,
  type WorkloadInput,
} from "@/lib/calculateCosts";
import { MODEL_PRICING, type ModelPricing } from "@/lib/pricing";

type Workload = WorkloadInput & {
  id?: string | number;
  taskType?: string;
};

type ModelOption = {
  pricing: ModelPricing;
  cost: number;
};

const money = (value: number) =>
  value.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  });

const number = (value: number | "" | undefined) =>
  typeof value === "number" ? value : 0;

const normalize = (value: string) =>
  value.toLowerCase().replace(/[^a-z0-9]/g, "");

function getQuality(value?: string | null) {
  const quality = normalize(value ?? "");

  if (
    quality.includes("frontier") ||
    quality.includes("muststayfrontier") ||
    quality.includes("highest")
  ) return "frontier";

  if (
    quality.includes("balanced") ||
    quality.includes("goodenough")
  ) return "balanced";

  if (
    quality.includes("economy") ||
    quality.includes("cheapest") ||
    quality.includes("lowest")
  ) return "economy";

  return "unknown";
}

function qualityLabel(value?: string | null) {
  const quality = getQuality(value);

  if (quality === "frontier") return "Frontier quality";
  if (quality === "balanced") return "Balanced quality";
  if (quality === "economy") return "Economy quality";

  return "Quality not specified";
}

function getAllowedTiers(value?: string | null) {
  const quality = getQuality(value);

  if (quality === "frontier") return ["frontier"];
  if (quality === "balanced") return ["frontier", "balanced"];

  return ["frontier", "balanced", "economy"];
}

function getModelOptions(workload: Workload): ModelOption[] {
  const allowedTiers = getAllowedTiers(
    workload.qualityRequirement
  );

  return MODEL_PRICING
    .filter((item) => {
      if (item.availability === "preview") return false;
      return allowedTiers.includes(item.qualityTier);
    })
    .map((pricing) => {
      const result = calculateCost(
        pricing.provider,
        pricing.model,
        number(workload.inputTokens),
        number(workload.outputTokens),
        number(workload.monthlyRequests)
      );

      return {
        pricing,
        cost: result?.totalCost ?? Infinity,
      };
    })
    .filter((item) => Number.isFinite(item.cost))
    .sort((a, b) => a.cost - b.cost);
}

function getCurrentModelCost(workload: Workload) {
  const result = calculateCost(
    workload.provider ?? "",
    workload.model ?? "",
    number(workload.inputTokens),
    number(workload.outputTokens),
    number(workload.monthlyRequests)
  );

  return result?.totalCost ?? null;
}

function getRecommendation(workload: Workload) {
  const currentCost = getCurrentModelCost(workload);

  if (currentCost === null) return null;

  const currentProvider = normalize(workload.provider ?? "");
  const currentModel = normalize(workload.model ?? "");

  const alternatives = getModelOptions(workload).filter((option) => {
    const sameModel =
      normalize(option.pricing.provider) === currentProvider &&
      normalize(option.pricing.model) === currentModel;

    return !sameModel && option.cost < currentCost;
  });

  return alternatives[0] ?? null;
}

function getPercent(value: number, max: number) {
  if (max <= 0) return 0;
  return Math.max(0, Math.min(100, (value / max) * 100));
}

function getShareLabel(value?: number | "") {
  if (value === undefined || value === "") return "Not provided";

  const percentage = value <= 1 ? value * 100 : value;
  return `${Math.round(percentage)}%`;
}

function getTaskLabel(task?: string) {
  if (!task) return "AI workload";

  return task
    .replace(/[_-]/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

const CHART_COLORS = [
  "#818cf8",
  "#34d399",
  "#fbbf24",
  "#f472b6",
  "#38bdf8",
  "#a78bfa",
  "#fb923c",
  "#2dd4bf",
];

function PieChart({
  results,
  total,
}: {
  results: {
    workload: Workload;
    currentCost: number | null;
  }[];
  total: number;
}) {
  const slices = results
    .map((item, index) => ({
      label: `${getTaskLabel(item.workload.taskType)} ${index + 1}`,
      value: item.currentCost ?? 0,
      color: CHART_COLORS[index % CHART_COLORS.length],
    }))
    .filter((slice) => slice.value > 0);

  let runningTotal = 0;

  const gradient =
    total > 0 && slices.length > 0
      ? slices
          .map((slice) => {
            const start = (runningTotal / total) * 100;
            runningTotal += slice.value;
            const end = (runningTotal / total) * 100;

            return `${slice.color} ${start}% ${end}%`;
          })
          .join(", ")
      : "#334155 0% 100%";

  return (
    <div className="grid items-center gap-6 sm:grid-cols-[190px_1fr]">
      <div className="relative mx-auto h-48 w-48">
        <div
          className="h-full w-full rounded-full"
          style={{ background: `conic-gradient(${gradient})` }}
        />

        <div className="absolute inset-[25%] flex flex-col items-center justify-center rounded-full border border-white/10 bg-slate-950">
          <span className="text-[11px] text-slate-500">
            Current spend
          </span>
          <span className="mt-1 text-lg font-bold text-white">
            {money(total)}
          </span>
          <span className="text-[10px] text-slate-500">
            Per month
          </span>
        </div>
      </div>

      <div className="space-y-3">
        {slices.length === 0 ? (
          <p className="text-sm text-slate-400">
            No priced workloads are available for the pie chart.
          </p>
        ) : (
          slices.map((slice) => {
            const percentage =
              total > 0 ? (slice.value / total) * 100 : 0;

            return (
              <div
                key={slice.label}
                className="flex items-center justify-between gap-4"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className="h-3 w-3 shrink-0 rounded-sm"
                    style={{ backgroundColor: slice.color }}
                  />
                  <span className="truncate text-sm text-slate-300">
                    {slice.label}
                  </span>
                </div>

                <div className="shrink-0 text-right">
                  <p className="text-sm font-semibold text-white">
                    {money(slice.value)}
                  </p>
                  <p className="text-xs text-slate-500">
                    {percentage.toFixed(1)}%
                  </p>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

function ModelEvaluation({
  workload,
  currentCost,
  recommendation,
}: {
  workload: Workload;
  currentCost: number | null;
  recommendation: ModelOption | null;
}) {
  const options = getModelOptions(workload);

  const currentProvider = normalize(workload.provider ?? "");
  const currentModel = normalize(workload.model ?? "");

  const isCurrent = (option: ModelOption) =>
    normalize(option.pricing.provider) === currentProvider &&
    normalize(option.pricing.model) === currentModel;

  const recommendedKey = recommendation
    ? `${normalize(recommendation.pricing.provider)}-${normalize(
        recommendation.pricing.model
      )}`
    : "";

  const isRecommended = (option: ModelOption) =>
    `${normalize(option.pricing.provider)}-${normalize(
      option.pricing.model
    )}` === recommendedKey;

  const chartModels = [...options];

  const currentOption = chartModels.find(isCurrent);

  if (!currentOption && currentCost !== null) {
    const existingPricing = MODEL_PRICING.find(
      (item) =>
        normalize(item.provider) === currentProvider &&
        normalize(item.model) === currentModel
    );

    if (existingPricing) {
      chartModels.push({
        pricing: existingPricing,
        cost: currentCost,
      });
    }
  }

  const allUniqueModels = chartModels
    .filter(
      (item, index, array) =>
        array.findIndex(
          (other) =>
            normalize(other.pricing.provider) ===
              normalize(item.pricing.provider) &&
            normalize(other.pricing.model) ===
              normalize(item.pricing.model)
        ) === index
    )
    .sort((a, b) => a.cost - b.cost);

  // Current model + five cheapest alternatives.
  const currentChartModel = allUniqueModels.find(isCurrent);

  const cheapestAlternatives = allUniqueModels
    .filter((item) => !isCurrent(item))
    .slice(0, currentChartModel ? 5 : 6);

  const uniqueModels = [
    ...cheapestAlternatives,
    ...(currentChartModel ? [currentChartModel] : []),
  ].sort((a, b) => a.cost - b.cost);

  const maximum = Math.max(
    ...uniqueModels.map((item) => item.cost),
    1
  );

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[1.15fr_0.85fr]">
      {/* MODEL COST GRAPH */}

      <div className="min-w-0 rounded-2xl border border-white/10 bg-slate-950/60 p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-indigo-300">
              Model comparison
            </p>
            <h4 className="mt-2 text-lg font-bold text-white">
              Monthly cost by model
            </h4>
            <p className="mt-1 text-xs text-slate-500">
              Current model and five lowest-cost eligible alternatives.
            </p>
          </div>

          <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-400">
            USD / month
          </span>
        </div>

        {uniqueModels.length > 0 ? (
          <>
            <div className="mt-6 flex h-56 items-end gap-2 overflow-x-auto border-b border-white/10 px-2 pb-0">
              {uniqueModels.map((option) => {
                const current = isCurrent(option);
                const recommended = isRecommended(option);

                const height = Math.max(
                  5,
                  (option.cost / maximum) * 155
                );

                return (
                  <div
                    key={`${option.pricing.provider}-${option.pricing.model}`}
                    className="flex h-full min-w-[65px] flex-1 flex-col items-center justify-end gap-2"
                  >
                    <span className="whitespace-nowrap text-[10px] font-semibold text-slate-300">
                      {money(option.cost)}
                    </span>

                    <div
                      className={`w-full max-w-12 rounded-t-lg transition-all ${
                        recommended
                          ? "bg-emerald-400 shadow-[0_0_18px_rgba(52,211,153,0.25)]"
                          : current
                            ? "bg-indigo-400"
                            : "bg-sky-500/70"
                      }`}
                      style={{ height: `${height}px` }}
                      title={`${option.pricing.provider} ${option.pricing.model}: ${money(option.cost)}`}
                    />

                    <div className="h-10 w-full text-center">
                      <p className="truncate text-[10px] font-medium text-slate-300">
                        {option.pricing.model}
                      </p>
                      <p className="mt-1 text-[9px] text-slate-500">
                        {current
                          ? "Current"
                          : recommended
                            ? "Recommended"
                            : option.pricing.qualityTier}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-4 flex flex-wrap gap-4 text-xs text-slate-400">
              <span className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-sm bg-indigo-400" />
                Current model
              </span>
              <span className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-sm bg-emerald-400" />
                Recommended
              </span>
              <span className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-sm bg-sky-500/70" />
                Other alternatives
              </span>
            </div>
          </>
        ) : (
          <p className="py-12 text-center text-sm text-slate-400">
            No model pricing options are available for this workload.
          </p>
        )}
      </div>

      {/* MODEL DETAILS */}

      <div className="space-y-4">
        <div className="rounded-2xl border border-white/10 bg-slate-950/60 p-4 sm:p-5">
          <p className="text-xs font-bold uppercase tracking-wider text-indigo-300">
            Existing model
          </p>

          <h4 className="mt-2 break-words text-lg font-bold text-white">
            {workload.model || "Current model"}
          </h4>

          <p className="mt-1 text-sm text-slate-400">
            {workload.provider || "Provider not specified"}
          </p>

          <div className="mt-3 flex flex-wrap gap-2">
            <span className="rounded-full bg-indigo-400/10 px-3 py-1 text-xs text-indigo-300">
              {qualityLabel(workload.qualityRequirement)}
            </span>
            <span className="rounded-full bg-white/5 px-3 py-1 text-xs text-slate-400">
              Current selection
            </span>
          </div>

          <p className="mt-3 text-sm leading-6 text-slate-400">
            This is the model currently assigned to your workload.
            Its estimated monthly cost is{" "}
            <strong className="text-slate-200">
              {currentCost === null
                ? "unavailable"
                : money(currentCost)}
            </strong>
            , based on your request volume and token usage.
          </p>
        </div>

        <div className="rounded-2xl border border-emerald-400/25 bg-emerald-400/[0.05] p-4 sm:p-5">
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-300">
            Recommended alternative
          </p>

          {recommendation ? (
            <>
              <h4 className="mt-2 break-words text-lg font-bold text-white">
                {recommendation.pricing.model}
              </h4>

              <p className="mt-1 text-sm text-slate-400">
                {recommendation.pricing.provider}
              </p>

              <div className="mt-3 flex flex-wrap gap-2">
                <span className="rounded-full bg-emerald-400/10 px-3 py-1 text-xs capitalize text-emerald-300">
                  {recommendation.pricing.qualityTier} tier
                </span>
                <span className="rounded-full bg-white/5 px-3 py-1 text-xs text-slate-300">
                  Lower estimated cost
                </span>
              </div>

              <p className="mt-3 text-sm leading-6 text-slate-300">
                This model has a lower calculated monthly cost than
                your current model and passes the quality-tier
                eligibility filter configured for this workload.
                It is the lowest-cost cheaper alternative found in
                the available pricing catalogue.
              </p>
            </>
          ) : (
            <p className="mt-3 text-sm leading-6 text-slate-400">
              No cheaper eligible alternative was found in the
              current pricing catalogue. Your existing model
              remains the available choice.
            </p>
          )}
        </div>
      </div>

      {/* RECOMMENDATION REASONING */}

      <div className="rounded-2xl border border-indigo-400/20 bg-indigo-400/[0.05] p-4 sm:p-5 lg:col-span-2">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-indigo-300">
              Recommendation reasoning
            </p>
            <h4 className="mt-2 text-lg font-bold text-white">
              Why is this the best fit for this workload?
            </h4>
          </div>

          {recommendation && (
            <span className="rounded-full bg-emerald-400/10 px-3 py-1.5 text-xs font-semibold text-emerald-300">
              Cost-efficient alternative
            </span>
          )}
        </div>

        <div className="mt-5 grid gap-5 md:grid-cols-3">
          <div>
            <p className="text-sm font-semibold text-white">
              01. Quality suitability
            </p>
            <p className="mt-2 text-sm leading-6 text-slate-400">
              {recommendation
                ? `The recommended model belongs to the ${recommendation.pricing.qualityTier} quality tier. It passes the quality-tier eligibility filter configured for this workload. This is a catalogue classification, not an independent benchmark score.`
                : `This workload requires ${qualityLabel(workload.qualityRequirement).toLowerCase()}. No cheaper alternative passing the configured eligibility filter was identified.`}
            </p>
          </div>

          <div>
            <p className="text-sm font-semibold text-white">
              02. Pricing advantage
            </p>
            <p className="mt-2 text-sm leading-6 text-slate-400">
              {recommendation && currentCost !== null
                ? `Estimated monthly cost falls from ${money(currentCost)} to ${money(recommendation.cost)}. That is a calculated difference of ${money(Math.max(0, currentCost - recommendation.cost))} at your supplied usage level.`
                : "No lower-cost alternative was identified. The current model remains the cost reference for this workload."}
            </p>
          </div>

          <div>
            <p className="text-sm font-semibold text-white">
              03. Workload suitability
            </p>
            <p className="mt-2 text-sm leading-6 text-slate-400">
              The comparison uses your monthly request count,
              average input tokens, and average output tokens.
              Validate response quality, latency, and reliability
              with representative workload examples before switching.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function Detail({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <span className="text-sm text-slate-400">{label}</span>
      <span className="text-right text-sm font-semibold text-slate-200">
        {value}
      </span>
    </div>
  );
}

export default function ResultPage() {
  const [workloads, setWorkloads] = useState<Workload[]>([]);
  const [expanded, setExpanded] = useState<number | null>(null);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      try {
        const saved = localStorage.getItem("meterline-workloads");

        if (!saved) return;

        const parsed = JSON.parse(saved);
        const list = Array.isArray(parsed)
          ? parsed
          : parsed.workloads ?? [];

        setWorkloads(list);
      } catch (error) {
        console.error("Could not load workloads:", error);
      }
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, []);

  const results = useMemo(() => {
    return workloads.map((workload) => {
      const calculation = calculateWorkloadCosts(workload);
      const currentCost = getCurrentModelCost(workload);
      const recommendation = getRecommendation(workload);

      const optimizedCost =
        recommendation && currentCost !== null
          ? recommendation.cost
          : currentCost ?? 0;

      const savings =
        currentCost !== null
          ? Math.max(0, currentCost - optimizedCost)
          : 0;

      return {
        workload,
        calculation,
        currentCost,
        recommendation,
        optimizedCost,
        savings,
      };
    });
  }, [workloads]);

  const totals = useMemo(() => {
    const current = results.reduce(
      (sum, item) => sum + (item.currentCost ?? 0),
      0
    );

    const optimized = results.reduce(
      (sum, item) => sum + item.optimizedCost,
      0
    );

    return {
      current,
      optimized,
      savings: Math.max(0, current - optimized),
      annualSavings: Math.max(0, current - optimized) * 12,
    };
  }, [results]);

  const validCount = results.filter(
    (item) => item.currentCost !== null
  ).length;

  const recommendationCount = results.filter(
    (item) => item.recommendation !== null
  ).length;

  const chartMaximum = Math.max(
    ...results.map((item) => item.currentCost ?? 0),
    1
  );

  function toggleDetails(index: number) {
    setExpanded((current) => (current === index ? null : index));
  }

  if (workloads.length === 0) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 px-5 py-20 text-white">
        <div className="mx-auto max-w-3xl rounded-3xl border border-white/10 bg-slate-900/70 p-10 text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-indigo-300">
            Meterline
          </p>

          <h1 className="mt-5 text-3xl font-bold">
            No workload data found
          </h1>

          <p className="mt-3 text-slate-400">
            Add your AI workloads first to see your cost analysis.
          </p>

          <a
            href="/workload"
            className="mt-8 inline-flex rounded-xl bg-indigo-500 px-6 py-3 font-semibold text-white transition hover:bg-indigo-400"
          >
            Add workloads
          </a>
        </div>
      </main>
    );
  }

  const reportData = {
    workloads: results.map((item) => ({
      ...item.workload,
      currentMonthlyCost: item.currentCost,
      optimizedMonthlyCost: item.optimizedCost,
      monthlySavings: item.savings,
      recommendedModel: item.recommendation
        ? {
            provider: item.recommendation.pricing.provider,
            model: item.recommendation.pricing.model,
            qualityTier: item.recommendation.pricing.qualityTier,
            monthlyCost: item.recommendation.cost,
          }
        : null,
    })),
    currentMonthlySpend: totals.current,
    optimizedMonthlySpend: totals.optimized,
    monthlySavings: totals.savings,
    annualSavings: totals.annualSavings,
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 px-4 pb-20 text-white sm:px-6">
      <div className="mx-auto max-w-6xl">
        <header className="border-b border-white/10 py-8">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.3em] text-indigo-300">
                Meterline / Analysis
              </p>

              <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
                Your AI Cost Report
              </h1>

              <p className="mt-2 text-sm text-slate-400">
                A clearer view of your spending and lower-cost model options.
              </p>
            </div>

            <a
              href="/workload"
              className="inline-flex w-fit items-center rounded-xl border border-white/15 px-5 py-3 text-sm font-semibold text-slate-200 transition hover:border-indigo-400 hover:bg-white/5"
            >
              Edit workloads
            </a>
          </div>
        </header>

        {/* TOP SUMMARY CARDS */}

        <section className="mt-8 grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-6">
            <p className="text-sm text-slate-400">
              Current monthly cost
            </p>
            <p className="mt-3 text-3xl font-bold tabular-nums">
              {money(totals.current)}
            </p>
            <p className="mt-2 text-xs text-slate-500">
              Based on your existing models
            </p>
          </div>

          <div className="rounded-2xl border border-indigo-400/30 bg-indigo-500/10 p-6">
            <p className="text-sm text-indigo-200">
              Estimated cost with recommendations
            </p>
            <p className="mt-3 text-3xl font-bold tabular-nums">
              {money(totals.optimized)}
            </p>
            <p className="mt-2 text-xs text-indigo-200/70">
              Using lower-cost eligible models
            </p>
          </div>

          <div className="rounded-2xl border border-emerald-400/25 bg-emerald-500/10 p-6">
            <p className="text-sm text-emerald-200">
              Potential monthly savings
            </p>
            <p className="mt-3 text-3xl font-bold tabular-nums text-emerald-300">
              {money(totals.savings)}
            </p>
            <p className="mt-2 text-xs text-emerald-200/70">
              {money(totals.annualSavings)} estimated per year
            </p>
          </div>
        </section>

        {/* COST OVERVIEW */}

        <section className="mt-10 rounded-3xl border border-white/10 bg-slate-900/60 p-5 sm:p-8">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-indigo-300">
                Cost overview
              </p>
              <h2 className="mt-2 text-2xl font-bold">
                Where your money goes
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                Monthly cost by workload, before and after model recommendations.
              </p>
            </div>

            <div className="flex flex-wrap gap-4 text-xs text-slate-300">
              <span className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-sm bg-slate-500" />
                Current
              </span>
              <span className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-sm bg-indigo-400" />
                Recommended
              </span>
            </div>
          </div>

          <div className="mt-8 grid gap-10 xl:grid-cols-[0.85fr_1.15fr]">
            <div className="rounded-2xl border border-white/10 bg-slate-950/45 p-5">
              <p className="text-sm font-semibold text-white">
                Current spend distribution
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Share of monthly cost by workload.
              </p>

              <div className="mt-5">
                <PieChart results={results} total={totals.current} />
              </div>
            </div>

            <div className="space-y-7">
              {results.map((item, index) => {
                const current = item.currentCost ?? 0;
                const optimized = item.optimizedCost;

                return (
                  <div key={index}>
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-white">
                        {getTaskLabel(item.workload.taskType)}
                      </p>
                      <p className="text-xs tabular-nums text-slate-400">
                        {money(current)} →{" "}
                        <span className="text-indigo-300">
                          {money(optimized)}
                        </span>
                      </p>
                    </div>

                    <div className="space-y-2">
                      <div className="h-3 overflow-hidden rounded-full bg-slate-800">
                        <div
                          className="h-full rounded-full bg-slate-500"
                          style={{
                            width: `${getPercent(current, chartMaximum)}%`,
                          }}
                        />
                      </div>

                      <div className="h-3 overflow-hidden rounded-full bg-slate-800">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-400"
                          style={{
                            width: `${getPercent(optimized, chartMaximum)}%`,
                          }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-8 flex flex-wrap gap-x-8 gap-y-3 border-t border-white/10 pt-5 text-sm">
            <div>
              <span className="text-slate-500">Workloads analyzed</span>
              <p className="mt-1 font-semibold">{workloads.length}</p>
            </div>
            <div>
              <span className="text-slate-500">Models with pricing</span>
              <p className="mt-1 font-semibold">{validCount}</p>
            </div>
            <div>
              <span className="text-slate-500">Cheaper alternatives found</span>
              <p className="mt-1 font-semibold text-emerald-300">
                {recommendationCount}
              </p>
            </div>
          </div>
        </section>

        {/* WORKLOAD RECOMMENDATIONS */}

        <section className="mt-12">
          <div className="mb-6">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-indigo-300">
              Workload recommendations
            </p>
            <h2 className="mt-2 text-2xl font-bold sm:text-3xl">
              Choose a better-fit model
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">
              Each workload is analyzed separately. Open a workload to see its
              model comparison, estimated costs, and optimization details.
            </p>
          </div>

          <div className="space-y-5">
            {results.map((item, index) => {
              const isExpanded = expanded === index;
              const recommendation = item.recommendation;
              const currentCost = item.currentCost;

              const savingPercent =
                currentCost && currentCost > 0
                  ? (item.savings / currentCost) * 100
                  : 0;

              return (
                <article
                  key={index}
                  className="overflow-hidden rounded-3xl border border-white/10 bg-slate-900/65"
                >
                  <div className="p-5 sm:p-7">
                    <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-full border border-indigo-400/20 bg-indigo-400/10 px-3 py-1 text-xs font-medium text-indigo-200">
                            Workload {index + 1}
                          </span>
                          <span className="text-xs text-slate-500">
                            {getTaskLabel(item.workload.taskType)}
                          </span>
                        </div>

                        <h3 className="mt-4 break-words text-xl font-bold">
                          {item.workload.model || "Unknown model"}
                        </h3>

                        <p className="mt-1 text-sm text-slate-400">
                          {item.workload.provider || "Unknown provider"} ·{" "}
                          {number(item.workload.monthlyRequests).toLocaleString()}{" "}
                          requests / month
                        </p>
                      </div>

                      <div className="grid grid-cols-2 gap-5 sm:gap-10">
                        <div>
                          <p className="text-xs text-slate-500">Current cost</p>
                          <p className="mt-1 text-lg font-bold tabular-nums">
                            {currentCost === null
                              ? "Unavailable"
                              : money(currentCost)}
                          </p>
                        </div>

                        <div>
                          <p className="text-xs text-slate-500">
                            Potential savings
                          </p>
                          <p className="mt-1 text-lg font-bold tabular-nums text-emerald-300">
                            {money(item.savings)}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="mt-6 rounded-2xl border border-white/10 bg-slate-950/60 p-5">
                      {recommendation ? (
                        <div className="grid gap-5 md:grid-cols-[1fr_auto] md:items-center">
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                                Recommended next model
                              </span>
                              <span className="rounded-full bg-emerald-400/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-300">
                                Lower estimated cost
                              </span>
                            </div>

                            <h4 className="mt-3 break-words text-xl font-bold text-white">
                              {recommendation.pricing.model}
                            </h4>
                            <p className="mt-1 text-sm text-slate-400">
                              {recommendation.pricing.provider} ·{" "}
                              {recommendation.pricing.qualityTier} tier
                            </p>
                          </div>

                          <div className="md:text-right">
                            <p className="text-xs text-slate-500">
                              Estimated monthly cost
                            </p>
                            <p className="mt-1 text-2xl font-bold text-emerald-300">
                              {money(recommendation.cost)}
                            </p>
                            <p className="mt-1 text-xs text-emerald-200/70">
                              Save {savingPercent.toFixed(1)}% on this workload
                            </p>
                          </div>
                        </div>
                      ) : (
                        <div>
                          <p className="text-sm font-semibold text-slate-200">
                            {currentCost === null
                              ? "Pricing unavailable"
                              : "No cheaper eligible model found"}
                          </p>
                          <p className="mt-1 text-sm text-slate-400">
                            {currentCost === null
                              ? "We cannot calculate this workload until its exact model has verified pricing."
                              : "Your current model is already the lowest-cost eligible option in the available catalogue."}
                          </p>
                        </div>
                      )}
                    </div>

                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap gap-2 text-xs text-slate-400">
                        <span className="rounded-lg bg-white/5 px-3 py-2">
                          {qualityLabel(item.workload.qualityRequirement)}
                        </span>
                        <span className="rounded-lg bg-white/5 px-3 py-2">
                          {number(item.workload.inputTokens).toLocaleString()} input tokens
                        </span>
                        <span className="rounded-lg bg-white/5 px-3 py-2">
                          {number(item.workload.outputTokens).toLocaleString()} output tokens
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => toggleDetails(index)}
                        className="inline-flex items-center gap-2 rounded-xl border border-indigo-400/30 px-4 py-2.5 text-sm font-semibold text-indigo-200 transition hover:border-indigo-300 hover:bg-indigo-400/10"
                      >
                        {isExpanded ? "Hide analysis" : "View full analysis"}
                        <span
                          className={`inline-block transition-transform ${
                            isExpanded ? "rotate-180" : ""
                          }`}
                        >
                          ↓
                        </span>
                      </button>
                    </div>
                  </div>

                  {/* EXPANDED ANALYSIS */}

                  {isExpanded && (
                    <div className="border-t border-indigo-300/20 bg-[#172338] p-4 sm:p-6">
                      <ModelEvaluation
                        workload={item.workload}
                        currentCost={currentCost}
                        recommendation={recommendation}
                      />

                      {/* WORKLOAD PROFILE */}

                      <div className="mt-6 rounded-2xl border border-white/10 bg-slate-950/40 p-5">
                        <p className="text-xs font-bold uppercase tracking-[0.2em] text-indigo-300">
                          Workload profile
                        </p>

                        <h4 className="mt-2 text-lg font-bold">
                          Usage and requirements
                        </h4>

                        <div className="mt-4 grid gap-x-8 divide-y divide-white/10 sm:grid-cols-2 sm:divide-y-0">
                          <div className="divide-y divide-white/10">
                            <Detail
                              label="Monthly requests"
                              value={number(item.workload.monthlyRequests).toLocaleString()}
                            />
                            <Detail
                              label="Average input tokens"
                              value={number(item.workload.inputTokens).toLocaleString()}
                            />
                            <Detail
                              label="Average output tokens"
                              value={number(item.workload.outputTokens).toLocaleString()}
                            />
                          </div>

                          <div className="divide-y divide-white/10">
                            <Detail
                              label="Repeated input prefix"
                              value={getShareLabel(item.workload.repeatedPrefixShare)}
                            />
                            <Detail
                              label="Batch-eligible requests"
                              value={getShareLabel(item.workload.batchEligibleShare)}
                            />
                            <Detail
                              label="Quality requirement"
                              value={qualityLabel(item.workload.qualityRequirement)}
                            />
                          </div>
                        </div>
                      </div>

                      {/* FINAL CHECKS */}

                      <div className="mt-6 grid gap-4 md:grid-cols-2">
                        <div className="rounded-2xl border border-indigo-400/20 bg-indigo-400/5 p-5">
                          <p className="text-sm font-bold text-indigo-200">
                            Why this model?
                          </p>
                          <p className="mt-2 text-sm leading-6 text-slate-300">
                            {recommendation
                              ? `${recommendation.pricing.model} has a lower estimated token cost for this workload while falling within the selected quality tier. Validate its output quality on representative examples before switching production traffic.`
                              : "No lower-cost eligible model was identified in the current pricing catalogue. Keeping the existing model avoids recommending an unsupported downgrade."}
                          </p>
                        </div>

                        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
                          <p className="text-sm font-bold text-slate-200">
                            Before switching
                          </p>
                          <ul className="mt-2 space-y-2 text-sm leading-6 text-slate-400">
                            <li>• Test response quality with real workload examples.</li>
                            <li>• Check latency and reliability under expected traffic.</li>
                            <li>• Review provider limits and data handling terms.</li>
                            <li>• Roll out gradually and monitor actual spend.</li>
                          </ul>
                        </div>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </section>

        <footer className="mt-12 border-t border-white/10 pt-6">
          <p className="text-xs leading-6 text-slate-500">
            Estimates use the model prices available in the Meterline pricing
            catalogue and the usage values you provided. Actual bills may vary
            with provider-specific caching rules, rate changes, taxes, and
            infrastructure charges. Validate model quality before production
            migration.
          </p>
        </footer>
        <SaveReportButton reportData={reportData} />
      </div>
    </main>
  );
}
