
import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";
import { Resend } from "resend";
import { z } from "zod";

const leadSchema = z.object({
  email: z.string().email().max(255),
  companyName: z.string().max(120).optional().default(""),
  role: z.string().max(100).optional().default(""),
  monthlySpendBand: z.string().max(50).optional().default(""),
  reportId: z.string().uuid(),
});

// Basic in-memory rate limit.
// This is not shared between serverless instances.
const submissions = new Map<
  string,
  { count: number; resetAt: number }
>();

export async function POST(request: NextRequest) {
  try {
    if (!process.env.RESEND_API_KEY || !process.env.RESEND_FROM_EMAIL) {
      return NextResponse.json(
        { error: "Email service is not configured." },
        { status: 503 }
      );
    }

    const resend = new Resend(process.env.RESEND_API_KEY);

    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      "unknown";

    const now = Date.now();
    const existing = submissions.get(ip);

    if (existing && existing.resetAt > now && existing.count >= 5) {
      return NextResponse.json(
        { error: "Too many submissions. Please try again later." },
        { status: 429 }
      );
    }

    if (!existing || existing.resetAt <= now) {
      submissions.set(ip, {
        count: 1,
        resetAt: now + 10 * 60 * 1000,
      });
    } else {
      existing.count += 1;
    }

    const body: unknown = await request.json();
    const parsed = leadSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please provide a valid email and report." },
        { status: 400 }
      );
    }

    const {
      email,
      companyName,
      role,
      monthlySpendBand,
      reportId,
    } = parsed.data;
    const supabase = getSupabaseAdmin();

    // Confirm that the requested report actually exists.
    const { data: report, error: reportError } = await supabase
      .from("reports")
      .select("id")
      .eq("id", reportId)
      .single();

    if (reportError || !report) {
      return NextResponse.json(
        { error: "Report not found. Please generate your report again." },
        { status: 404 }
      );
    }

    // Save lead details in Supabase.
    const { error: leadError } = await supabase
      .from("leads")
      .insert({
        email,
        company_name: companyName || null,
        role: role || null,
        monthly_spend_band: monthlySpendBand || null,
        report_id: reportId,
      });

    if (leadError) {
      console.error("Supabase lead error:", leadError.message);

      return NextResponse.json(
        { error: "Could not save your details." },
        { status: 500 }
      );
    }

    const baseUrl =
     process.env.NEXT_PUBLIC_APP_URL ||
     request.nextUrl.origin;

    const reportUrl = `${baseUrl}/report/${reportId}`;

    // Send the saved report link through Resend.
    const { error: emailError } = await resend.emails.send({
      from: process.env.RESEND_FROM_EMAIL!,
      to: email,
      subject: "Your Meterline AI Cost Optimization Report",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 24px; color: #222;">
          <h2>Your Meterline report is ready!</h2>

          <p>Thank you for using Meterline.</p>

          <p>
            Your AI workload cost analysis has been generated successfully.
            You can access your saved report using the link below.
          </p>

          <p style="margin: 28px 0;">
            <a
              href="${reportUrl}"
              style="background: #2563eb; color: white; padding: 13px 22px; text-decoration: none; border-radius: 7px;"
            >
              View Your Report
            </a>
          </p>

          <p>If the button doesn't work, copy this link:</p>
          <p>${reportUrl}</p>

          <p style="color: #777; font-size: 13px;">
            This report was generated using Meterline AI Cost Optimizer.
          </p>
        </div>
      `,
    });

    if (emailError) {
      console.error("Resend email error:", emailError);

      return NextResponse.json(
        {
          error: "Your details were saved, but the email could not be sent. Please try again later.",
        },
        { status: 502 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Your report link has been sent to your email.",
    });

  } catch (error) {
    console.error("Lead API error:", error);

    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}
