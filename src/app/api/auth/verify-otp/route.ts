import { NextResponse } from "next/server";
import { verifyOtpRequestSchema } from "@/modules/auth/validation";
import { verifyDevOtp } from "@/modules/auth/dev-otp-store";
import { isSupabaseConfigured } from "@/shared/config/env";
import { createSupabaseServerClient } from "@/shared/supabase/server";
import { getDefaultDashboardPath } from "@/modules/auth/rbac";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = verifyOtpRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid verification data." },
        { status: 400 }
      );
    }

    const data = parsed.data;

    if (isSupabaseConfigured() && process.env.SMS_PROVIDER !== "mock") {
      const supabase = await createSupabaseServerClient();
      const { data: authData, error } = await supabase.auth.verifyOtp({
        phone: data.phone,
        token: data.code,
        type: "sms",
      });
      if (error || !authData.user) {
        return NextResponse.json(
          { error: error?.message ?? "OTP verification failed." },
          { status: 401 }
        );
      }

      // Upsert user profile & DPDP consents
      await supabase.from("users").upsert(
        {
          id: authData.user.id,
          phone: data.phone,
          name: data.name ?? "",
          email: data.email || null,
          role: data.role,
          utm_source: data.utmSource ?? null,
        },
        { onConflict: "id" }
      );

      if (data.role === "SELLER" && data.sellerSubtype) {
        await supabase.from("seller_profiles").upsert(
          {
            user_id: authData.user.id,
            subtype: data.sellerSubtype,
          },
          { onConflict: "user_id" }
        );
      }

      const consents = [
        { user_id: authData.user.id, purpose: "ACCOUNT", granted: true },
        {
          user_id: authData.user.id,
          purpose: "MARKETING",
          granted: data.consentMarketing,
        },
        {
          user_id: authData.user.id,
          purpose: "SAVED_SEARCH_ALERTS",
          granted: data.consentAlerts,
        },
      ];
      await supabase.from("consents").insert(consents);

      return NextResponse.json({
        ok: true,
        mode: "supabase",
        redirectTo: getDefaultDashboardPath(data.role),
      });
    }

    const result = verifyDevOtp(data.phone, data.code);
    if (!result.ok) {
      return NextResponse.json({ error: result.reason }, { status: 401 });
    }

    const response = NextResponse.json({
      ok: true,
      mode: "mock",
      redirectTo: getDefaultDashboardPath(data.role),
      user: {
        phone: data.phone,
        role: data.role,
        name: data.name || "Demo User",
      },
    });

    response.cookies.set(
      "pq_dev_session",
      JSON.stringify({
        phone: data.phone,
        role: data.role,
        name: data.name || "Demo User",
        sellerSubtype: data.sellerSubtype,
      }),
      {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 7,
      }
    );

    return response;
  } catch (err) {
    const message = err instanceof Error ? err.message : "Verification failed.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
