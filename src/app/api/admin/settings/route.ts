import { NextResponse } from "next/server";
import {
  appSettingsUpdateSchema,
  commissionSettingsUpdateSchema,
} from "@/modules/admin/validation";
import { appendAuditLog, getDemoStore } from "@/shared/store/demo-store";
import { getSessionUser } from "@/shared/auth/session";

export async function GET() {
  const store = getDemoStore();
  return NextResponse.json({
    commissionSettings: store.commissionSettings,
    commissionHistory: store.commissionHistory.slice(0, 20),
    appSettings: store.appSettings,
  });
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const store = getDemoStore();
    const session = await getSessionUser();
    const actorId = session?.id ?? "admin";
    const now = new Date().toISOString();

    if (body.commissionSettings) {
      const parsed = commissionSettingsUpdateSchema.safeParse(body.commissionSettings);
      if (!parsed.success) {
        return NextResponse.json(
          { error: parsed.error.issues[0]?.message ?? "Invalid commission settings." },
          { status: 400 }
        );
      }
      const before = { ...store.commissionSettings };
      store.commissionHistory.unshift({ changedAt: now, changedBy: actorId, snapshot: before });
      store.commissionSettings = {
        ...store.commissionSettings,
        ...parsed.data,
        company_address: parsed.data.company_address ?? store.commissionSettings.company_address,
        updated_by: actorId,
        updated_at: now,
      };
      appendAuditLog({
        actorId,
        actorRole: session?.role ?? "ADMIN",
        action: "COMMISSION_SETTINGS_UPDATED",
        entity: "commission_settings",
        entityId: "default",
        before,
        after: store.commissionSettings,
      });
    }

    if (body.appSettings) {
      const parsed = appSettingsUpdateSchema.safeParse(body.appSettings);
      if (!parsed.success) {
        return NextResponse.json(
          { error: parsed.error.issues[0]?.message ?? "Invalid app settings." },
          { status: 400 }
        );
      }
      const before = { ...store.appSettings };
      store.appSettings = {
        ...store.appSettings,
        ...parsed.data,
        updated_by: actorId,
        updated_at: now,
      };
      appendAuditLog({
        actorId,
        actorRole: session?.role ?? "ADMIN",
        action: "APP_SETTINGS_UPDATED",
        entity: "app_settings",
        entityId: "default",
        before,
        after: store.appSettings,
      });
    }

    return NextResponse.json({
      ok: true,
      commissionSettings: store.commissionSettings,
      appSettings: store.appSettings,
      commissionHistory: store.commissionHistory.slice(0, 20),
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Settings update failed." },
      { status: 500 }
    );
  }
}
