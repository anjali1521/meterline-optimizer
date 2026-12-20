import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";
import { z } from "zod";

const reportSchema = z.object({
  workloads: z.array(z.record(z.string(), z.unknown())).min(1).max(20),
  currentMonthlySpend: z.number().finite().nonnegative(),
  optimizedMonthlySpend: z.number().finite().nonnegative(),
  monthlySavings: z.number().finite(),
  annualSavings: z.number().finite(),
});

export async function POST(request: NextRequest) {
  try {
    const body: unknown = await request.json();
    const parsed = reportSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid report data" },
        { status: 400 }
      );
    }

    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("reports")
      .insert({ public_data: parsed.data })
      .select("id")
      .single();

    if (error) {
      console.error("Supabase report error:", error.message);
      return NextResponse.json(
        { error: "Could not save report" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      reportId: data.id,
      shareUrl: `/report/${data.id}`,
    });
  } catch (error) {
    console.error("Report API error:", error);
    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    );
  }
}
