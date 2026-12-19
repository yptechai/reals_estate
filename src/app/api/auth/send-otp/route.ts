import { NextResponse } from "next/server";
import { sendOtpRequestSchema } from "@/modules/auth/validation";
import { generateSixDigitOtp, getSmsOtpProvider } from "@/modules/auth/sms-provider";
import { saveDevOtp } from "@/modules/auth/dev-otp-store";
import { isSupabaseConfigured } from "@/shared/config/env";
import { createSupabaseServerClient } from "@/shared/supabase/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = sendOtpRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid phone number." },
        { status: 400 }
      );
    }

    const { phone } = parsed.data;

    if (isSupabaseConfigured() && process.env.SMS_PROVIDER !== "mock") {
      const supabase = await createSupabaseServerClient();
      const { error } = await supabase.auth.signInWithOtp({ phone });
      if (error) {
        return NextResponse.json({ error: error.message }, { status: 400 });
      }
      return NextResponse.json({ sent: true, provider: "supabase" });
    }

    const code = generateSixDigitOtp();
    saveDevOtp(phone, code);
    const provider = getSmsOtpProvider();
    const result = await provider.sendOtp(phone, code);

    return NextResponse.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to send OTP.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
