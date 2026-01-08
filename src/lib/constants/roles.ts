/**
 * User Roles Constants
 *
 * Defines user roles and their display information.
 */

/**
 * User Role Enum
 * Must match the UserRole enum in prisma/schema.prisma
 */
export enum UserRole {
  CEO = 'CEO',
  COO = 'COO',
  CIO = 'CIO',
  CTO = 'CTO',
  LEAD = 'LEAD',
  TEAM_LEAD = 'TEAM_LEAD',
  MEMBER = 'MEMBER',
  VIEWER = 'VIEWER',
}

/**
 * Role display information
 */
export const ROLE_INFO: Record<
  UserRole,
  {
    label: string;
    description: string;
    color: string;
  }
> = {
  [UserRole.CEO]: {
    label: 'CEO',
    description: 'Chief Executive Officer - Full system access',
    color: 'bg-purple-100 text-purple-800 border-purple-200',
  },
  [UserRole.COO]: {
    label: 'COO',
    description: 'Chief Operating Officer - Operational access',
    color: 'bg-blue-100 text-blue-800 border-blue-200',
  },
  [UserRole.CIO]: {
    label: 'CIO',
    description: 'Chief Information Officer - Information access',
    color: 'bg-cyan-100 text-cyan-800 border-cyan-200',
  },
  [UserRole.CTO]: {
    label: 'CTO',
    description: 'Chief Technology Officer - Technology access',
    color: 'bg-indigo-100 text-indigo-800 border-indigo-200',
  },
  [UserRole.LEAD]: {
    label: 'Lead',
    description: 'Lead - Full system access',
    color: 'bg-amber-100 text-amber-800 border-amber-200',
  },
  [UserRole.TEAM_LEAD]: {
    label: 'Team Lead',
    description: 'Team Lead - Team-specific access',
    color: 'bg-green-100 text-green-800 border-green-200',
  },
  [UserRole.MEMBER]: {
    label: 'Member',
    description: 'Team Member - Limited access',
    color: 'bg-gray-100 text-gray-800 border-gray-200',
  },
  [UserRole.VIEWER]: {
    label: 'Viewer',
    description: 'Viewer - Read-only access',
    color: 'bg-slate-100 text-slate-800 border-slate-200',
  },
};

/**
 * Get role label
 */
export function getRoleLabel(role: UserRole): string {
  return ROLE_INFO[role]?.label || role;
}

/**
 * Get role description
 */
export function getRoleDescription(role: UserRole): string {
  return ROLE_INFO[role]?.description || '';
}

/**
 * Get role color classes
 */
export function getRoleColor(role: UserRole): string {
  return ROLE_INFO[role]?.color || 'bg-gray-100 text-gray-800';
}

/**
 * Executive roles
 */
export const EXECUTIVE_ROLES: UserRole[] = [
  UserRole.CEO,
  UserRole.COO,
  UserRole.CIO,
  UserRole.CTO,
  UserRole.LEAD,
];

/**
 * Check if role is executive
 */
export function isExecutiveRole(role: UserRole): boolean {
  return EXECUTIVE_ROLES.includes(role);
}
