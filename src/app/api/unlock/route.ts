import { createHmac } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getSupabaseServer } from "@/lib/supabase/server";
import { hashOtp } from "@/lib/otp";
import { getServerConfigError } from "@/lib/server-config";
import { unlockSchema } from "@/lib/validation";

function genericError(status = 400) {
  return NextResponse.json(
    { error: "That access code is invalid, expired, or has already been used." },
    { status },
  );
}

export async function POST(request: NextRequest) {
  try {
    const parsed = unlockSchema.safeParse(await request.json());
    if (!parsed.success) return genericError();

    const configError = getServerConfigError();
    if (configError) {
      console.error("Unlock service configuration error", configError);
      return genericError(503);
    }

    const otpHash = hashOtp(parsed.data.otp);
    const supabase = getSupabaseServer();
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim()
      || request.headers.get("x-real-ip")
      || "unknown";
    const ipHash = createHmac("sha256", process.env.OTP_PEPPER!)
      .update(ip)
      .digest("hex");

    const { data: allowed, error: limitError } = await supabase.rpc("check_unlock_attempt", {
      p_ip_hash: ipHash,
    });

    if (limitError || allowed !== true) return genericError(429);

    const { data, error } = await supabase.rpc("redeem_response", {
      p_otp_hash: otpHash,
    });

    if (error || !Array.isArray(data) || data.length !== 1) return genericError();

    const row = data[0] as {
      recipient_name: string;
      connection_preferences: string[];
      distance_preferences: string[];
      selected_answer: string;
      personal_message: string;
      created_at: string;
    };

    return NextResponse.json({
      recipientName: row.recipient_name,
      connectionPreferences: row.connection_preferences,
      distancePreferences: row.distance_preferences,
      selectedAnswer: row.selected_answer,
      personalMessage: row.personal_message,
      submittedAt: row.created_at,
    });
  } catch {
    return genericError();
  }
}
