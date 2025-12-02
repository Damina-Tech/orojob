import type { StoredUser } from "../lib/tokenStorage"

export type Role = "ADMIN" | "USER" | "APPLICANT"

/**
 * Check if user has a specific role
 */
export function hasRole(user: StoredUser | null | undefined, role: Role): boolean {
  return user?.role === role
}

/**
 * Check if user has any of the specified roles
 */
export function hasAnyRole(
  user: StoredUser | null | undefined,
  roles: Role[]
): boolean {
  if (!user?.role) return false
  return roles.includes(user.role as Role)
}

/**
 * Check if user is an admin
 */
export function isAdmin(user: StoredUser | null | undefined): boolean {
  return hasRole(user, "ADMIN")
}

/**
 * Check if user is a regular user
 */
export function isUser(user: StoredUser | null | undefined): boolean {
  return hasRole(user, "USER")
}

/**
 * Check if user is an applicant
 */
export function isApplicant(user: StoredUser | null | undefined): boolean {
  return hasRole(user, "APPLICANT")
}

