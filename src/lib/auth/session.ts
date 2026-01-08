/**
 * Session Utilities
 *
 * Helper functions for managing user sessions and authentication.
 */

import { auth } from './auth-options';
import { UserRole } from '@prisma/client';

/**
 * Get current user session (server-side)
 *
 * @returns Promise with user session or null
 */
export async function getCurrentUser() {
  const session = await auth();
  return session?.user || null;
}

/**
 * Require authentication (throws error if not authenticated)
 *
 * @returns Promise with user session
 * @throws Error if not authenticated
 */
export async function requireAuth() {
  const user = await getCurrentUser();

  if (!user) {
    throw new Error('Unauthorized - Please sign in');
  }

  return user;
}

/**
 * Require specific role (throws error if user doesn't have role)
 *
 * @param allowedRoles - Array of allowed roles
 * @returns Promise with user session
 * @throws Error if user doesn't have required role
 */
export async function requireRole(allowedRoles: UserRole[]) {
  const user = await requireAuth();

  if (!allowedRoles.includes(user.role)) {
    throw new Error('Forbidden - Insufficient permissions');
  }

  return user;
}

/**
 * Check if user has specific role
 *
 * @param role - Role to check
 * @returns Promise<boolean>
 */
export async function hasRole(role: UserRole): Promise<boolean> {
  const user = await getCurrentUser();

  if (!user) return false;

  return user.role === role;
}

/**
 * Check if user has any of the specified roles
 *
 * @param roles - Array of roles to check
 * @returns Promise<boolean>
 */
export async function hasAnyRole(roles: UserRole[]): Promise<boolean> {
  const user = await getCurrentUser();

  if (!user) return false;

  return roles.includes(user.role);
}

/**
 * Check if user is executive (CEO, COO, CIO, CTO)
 *
 * @returns Promise<boolean>
 */
export async function isExecutive(): Promise<boolean> {
  return hasAnyRole([
    UserRole.CEO,
    UserRole.COO,
    UserRole.CIO,
    UserRole.CTO,
    UserRole.LEAD,
  ]);
}

/**
 * Get user's full name
 *
 * @param user - User object
 * @returns Full name
 */
export function getUserFullName(user: {
  firstName: string;
  lastName: string;
}): string {
  return `${user.firstName} ${user.lastName}`;
}

/**
 * Get user's initials
 *
 * @param user - User object
 * @returns Initials (e.g., "JD" for John Doe)
 */
export function getUserInitials(user: {
  firstName: string;
  lastName: string;
}): string {
  return `${user.firstName.charAt(0)}${user.lastName.charAt(0)}`.toUpperCase();
}
