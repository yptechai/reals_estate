import { cookies } from "next/headers";
import type { SellerSubtype, UserRole } from "@/shared/types";

export interface SessionUser {
  id: string;
  phone: string;
  role: UserRole;
  name: string;
  sellerSubtype?: SellerSubtype;
}

export const DEV_SESSION_COOKIE = "pq_dev_session";

export async function getSessionUser(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(DEV_SESSION_COOKIE)?.value;
  if (!raw) return null;

  try {
    const parsed = JSON.parse(raw) as Partial<SessionUser>;
    if (!parsed.phone || !parsed.role) return null;
    return {
      id: parsed.id ?? `user-${parsed.phone.replace(/\D/g, "")}`,
      phone: parsed.phone,
      role: parsed.role,
      name: parsed.name || "Demo User",
      sellerSubtype: parsed.sellerSubtype,
    };
  } catch {
    return null;
  }
}
