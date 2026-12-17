import Link from "next/link";
import Navbar from "@/components/Navbar"; //@/ alias points to the project root in the default Next.js setup.
import WorkloadForm from "@/components/WorkloadForm";
export default function Home() {
  return (
    <main className="min-h-screen bg-slate-950 text-white">

      <Navbar />

      <section className="flex flex-col items-center justify-center px-6 py-25 text-center">

        <h1 className="max-w-3xl text-5xl font-bold">
          Optimize Your LLM Costs.
          <span className="text-blue-400">
            {" "}Keep the Quality.
          </span>
        </h1>

        <p className="mt-6 max-w-xl text-lg text-slate-400">
          Understand your AI spending, discover cheaper
          models, and reduce your LLM costs without
          compromising quality.
        </p>

        <Link
          href="/workload"
          className="mt-10 inline-block rounded-lg bg-blue-600 px-8 py-4 font-semibold hover:bg-blue-500 transition">
          Analyze My LLM Costs →
        </Link>
      </section>

    </main>
  );
}
