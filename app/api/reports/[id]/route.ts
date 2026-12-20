
import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const supabase = getSupabaseAdmin();

    const { data, error } = await supabase
      .from("reports")
      .select("id, public_data, created_at")
      .eq("id", id)
      .single();

    if (error || !data) {
      return NextResponse.json(
        { error: "Report not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      report: data.public_data,
      createdAt: data.created_at,
    });
  } catch (error) {
    console.error("Fetch report error:", error);

    return NextResponse.json(
      { error: "Could not fetch report" },
      { status: 500 }
    );
  }
}
