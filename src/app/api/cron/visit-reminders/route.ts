import { NextResponse } from "next/server";
import { getDemoStore } from "@/shared/store/demo-store";
import { getEnv } from "@/shared/config/env";

/**
 * Scheduled job: collects upcoming CONFIRMED/REQUESTED site visits in the next 24h
 * and queues email reminders (logs in mock email mode).
 */
export async function POST(request: Request) {
  const { cronSecret, emailProvider } = getEnv();
  if (cronSecret) {
    const auth = request.headers.get("authorization");
    if (auth !== `Bearer ${cronSecret}`) {
      return NextResponse.json({ error: "Unauthorized cron invocation." }, { status: 401 });
    }
  }

  const store = getDemoStore();
  const now = Date.now();
  const next24h = now + 24 * 3600_000;

  const upcoming = store.visits.filter((v) => {
    const t = new Date(v.slotStart).getTime();
    return (v.status === "CONFIRMED" || v.status === "REQUESTED") && t >= now && t <= next24h;
  });

  if (emailProvider === "mock" && process.env.NODE_ENV !== "production") {
    console.info(`[MockEmail] Would send ${upcoming.length} visit reminder(s).`);
  }

  return NextResponse.json({
    ok: true,
    provider: emailProvider,
    reminderCount: upcoming.length,
    visitIds: upcoming.map((v) => v.id),
  });
}
