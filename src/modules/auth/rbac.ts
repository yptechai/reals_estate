import type { UserRole } from "@/shared/types";

export const STAFF_ROLES: UserRole[] = ["AGENT", "ADMIN", "SUPER_ADMIN"];
export const ADMIN_ROLES: UserRole[] = ["ADMIN", "SUPER_ADMIN"];

export function isStaffRole(role: UserRole): boolean {
  return STAFF_ROLES.includes(role);
}

export function isAdminRole(role: UserRole): boolean {
  return ADMIN_ROLES.includes(role);
}

export function isSuperAdminRole(role: UserRole): boolean {
  return role === "SUPER_ADMIN";
}

export function getDefaultDashboardPath(role: UserRole): string {
  switch (role) {
    case "BUYER":
      return "/dashboard?view=buyer";
    case "SELLER":
      return "/dashboard?view=seller";
    case "AGENT":
      return "/dashboard?view=agent";
    case "ADMIN":
    case "SUPER_ADMIN":
      return "/dashboard?view=admin";
    default:
      return "/dashboard";
  }
}
