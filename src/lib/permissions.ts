/**
 * Thin RBAC helper wrapping AuthContext's hasRole, paving the way for
 * finer-grained permission strings later without changing behavior today.
 * Mirrors the target's lib/permissions.ts role/permission-helper role,
 * scoped down to what this app's role model (system_admin/store_owner/
 * merchant/customer) actually needs right now.
 */
import type { AccountType } from '@/types/auth';

export function hasRole(currentHasRole: (role: string) => boolean, role: AccountType) {
  return currentHasRole(role);
}

export function hasAnyRole(currentHasRole: (role: string) => boolean, roles: AccountType[]) {
  if (!roles.length) return true;
  return roles.some((role) => currentHasRole(role));
}
