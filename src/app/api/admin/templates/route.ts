import { NextResponse } from "next/server";
import { agreementTemplateCreateSchema } from "@/modules/admin/validation";
import { appendAuditLog, getDemoStore } from "@/shared/store/demo-store";
import { getSessionUser } from "@/shared/auth/session";

export async function GET() {
  const store = getDemoStore();
  return NextResponse.json({ templates: store.agreementTemplates });
}

export async function POST(request: Request) {
  const body = await request.json();
  const parsed = agreementTemplateCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid template payload." },
      { status: 400 }
    );
  }

  const store = getDemoStore();
  const session = await getSessionUser();
  const data = parsed.data;
  const now = new Date().toISOString();

  // Deactivate previous active template for same party type
  for (const tpl of store.agreementTemplates) {
    if (tpl.type === data.type) tpl.isActive = false;
  }

  const created = {
    id: `tpl-${Date.now()}`,
    type: data.type,
    version: data.version,
    body_en: data.body_en,
    body_gu: data.body_gu,
    body_hi: data.body_hi,
    isActive: true,
    activeFrom: now,
  };
  store.agreementTemplates.unshift(created);

  appendAuditLog({
    actorId: session?.id ?? "admin",
    actorRole: session?.role ?? "ADMIN",
    action: "AGREEMENT_TEMPLATE_CREATED",
    entity: "agreement_templates",
    entityId: created.id,
    before: null,
    after: { type: created.type, version: created.version },
  });

  return NextResponse.json({ ok: true, template: created }, { status: 201 });
}
