import { NextResponse } from "next/server";
import { z } from "zod";
import { appendAuditLog, getDemoStore } from "@/shared/store/demo-store";
import { getSessionUser } from "@/shared/auth/session";

const paySchema = z.object({
  paymentMode: z.enum(["UPI", "NEFT", "RTGS", "CHEQUE", "BANK_TRANSFER"]),
  paymentRef: z.string().trim().min(2).max(80),
});

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const body = await request.json();
  const parsed = paySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid payment details." },
      { status: 400 }
    );
  }

  const store = getDemoStore();
  const session = await getSessionUser();
  const inv = store.invoices.find((i) => i.id === id);
  if (!inv) {
    return NextResponse.json({ error: "Invoice not found." }, { status: 404 });
  }

  const before = { status: inv.status, paymentRef: inv.paymentRef };
  inv.status = "PAID";
  inv.paymentMode = parsed.data.paymentMode;
  inv.paymentRef = parsed.data.paymentRef;
  inv.paidAt = new Date().toISOString();

  appendAuditLog({
    actorId: session?.id ?? "admin",
    actorRole: session?.role ?? "ADMIN",
    action: "INVOICE_MARKED_PAID",
    entity: "invoices",
    entityId: inv.id,
    before,
    after: { status: inv.status, paymentMode: inv.paymentMode, paymentRef: inv.paymentRef },
  });

  return NextResponse.json({ ok: true, invoice: inv });
}
