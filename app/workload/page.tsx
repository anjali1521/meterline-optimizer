import Navbar from "@/components/Navbar";
import WorkloadForm from "@/components/WorkloadForm";

export default function WorkloadPage() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 text-white">
      <Navbar />

      <section className="px-6 pt-12 text-center">
        <p className="text-sm font-semibold uppercase tracking-widest text-blue-400">
          Meterline Cost Optimizer
        </p>

        <h1 className="mt-4 text-4xl font-bold md:text-5xl">
          Configure Your AI Workloads
        </h1>

        <p className="mx-auto mt-4 max-w-2xl text-slate-400">
          Tell us how your applications use LLM APIs.
          We&apos;ll analyze your spending and identify
          opportunities to reduce costs.
        </p>
      </section>

      <WorkloadForm />
    </main>
  );
}
