import { NextRequest, NextResponse } from "next/server";
import { getSupabaseServer } from "@/lib/supabase/server";
import { getServerConfigError } from "@/lib/server-config";
import { generateOtp, hashOtp } from "@/lib/otp";
import { invitationSchema } from "@/lib/validation";

export async function POST(request: NextRequest) {
  try {
    const json = await request.json();
    const parsed = invitationSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json({ error: "Please complete every required field." }, { status: 400 });
    }

    const configError = getServerConfigError();
    if (configError) {
      console.error("Response service configuration error", configError);
      return NextResponse.json(
        { error: "The response service isn't available yet. Please let the person who shared this link know." },
        { status: 503 },
      );
    }

    const supabase = getSupabaseServer();
    let otp = "";
    let otpHash = "";
    const connectionPreferences = parsed.data.connectionOther
      ? parsed.data.connectionPreferences.map((value) =>
          value === "Something else" ? `Something else: ${parsed.data.connectionOther}` : value,
        )
      : parsed.data.connectionPreferences;
    const distancePreferences = parsed.data.distanceOther
      ? parsed.data.distancePreferences.map((value) =>
          value === "Something else" ? `Something else: ${parsed.data.distanceOther}` : value,
        )
      : parsed.data.distancePreferences;

    for (let attempt = 0; attempt < 12; attempt++) {
      otp = generateOtp();
      otpHash = hashOtp(otp);
      const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();

      const { error } = await supabase.from("relationship_responses").insert({
        recipient_name: parsed.data.recipientName,
        connection_preferences: connectionPreferences,
        distance_preferences: distancePreferences,
        selected_answer: parsed.data.selectedAnswer,
        personal_message: parsed.data.personalMessage,
        otp_hash: otpHash,
        expires_at: expiresAt,
      });

      if (!error) {
        return NextResponse.json({
          otp,
          expiresAt,
        });
      }
      if (error.code !== "23505") {
        console.error("Response submission failed", error.code, error.message);
        return NextResponse.json({ error: "We couldn't transmit your response. Please try again." }, { status: 500 });
      }
    }

    return NextResponse.json({ error: "We couldn't generate a unique access code. Please try again." }, { status: 500 });
  } catch {
    console.error("Response submission error");
    return NextResponse.json({ error: "We couldn't transmit your response. Please try again." }, { status: 500 });
  }
}
