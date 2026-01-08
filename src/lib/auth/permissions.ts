/**
 * RBAC Permission System
 *
 * Role-Based Access Control for Canarys Vision Platform.
 * Defines permissions for different user roles and resources.
 */

import { UserRole } from '@prisma/client';
import { prisma } from '@/lib/db/prisma';

/**
 * Resource types in the system
 */
export type Resource =
  | 'users'
  | 'visions'
  | 'teams'
  | 'activities'
  | 'reviews'
  | 'risks'
  | 'challenges'
  | 'documents'
  | 'gallery'
  | 'analytics'
  | 'metrics'
  | 'fishbone';

/**
 * CRUD Actions
 */
export type Action = 'create' | 'read' | 'update' | 'delete';

/**
 * User with role information
 */
export interface UserWithRole {
  id: string;
  role: UserRole;
}

/**
 * Permission matrix defining what each role can do
 */
const PERMISSION_MATRIX: Record<
  UserRole,
  Partial<Record<Resource, Action[]>>
> = {
  // CEO: Full access to everything
  [UserRole.CEO]: {
    users: ['create', 'read', 'update', 'delete'],
    visions: ['create', 'read', 'update', 'delete'],
    teams: ['create', 'read', 'update', 'delete'],
    activities: ['create', 'read', 'update', 'delete'],
    reviews: ['create', 'read', 'update', 'delete'],
    risks: ['create', 'read', 'update', 'delete'],
    challenges: ['create', 'read', 'update', 'delete'],
    documents: ['create', 'read', 'update', 'delete'],
    gallery: ['create', 'read', 'update', 'delete'],
    analytics: ['read'],
    metrics: ['create', 'read', 'update', 'delete'],
    fishbone: ['create', 'read', 'update', 'delete'],
  },

  // COO: Operational access (all except delete users)
  [UserRole.COO]: {
    users: ['create', 'read', 'update', 'delete'],
    visions: ['create', 'read', 'update', 'delete'],
    teams: ['create', 'read', 'update', 'delete'],
    activities: ['create', 'read', 'update', 'delete'],
    reviews: ['create', 'read', 'update', 'delete'],
    risks: ['create', 'read', 'update', 'delete'],
    challenges: ['create', 'read', 'update', 'delete'],
    documents: ['create', 'read', 'update', 'delete'],
    gallery: ['create', 'read', 'update', 'delete'],
    analytics: ['read'],
    metrics: ['create', 'read', 'update'],
    fishbone: ['create', 'read', 'update', 'delete'],
  },

  // CIO: Information/Tech focus
  [UserRole.CIO]: {
    users: ['create', 'read', 'update', 'delete'],
    visions: ['create', 'read', 'update'],
    teams: ['create', 'read', 'update'],
    activities: ['create', 'read', 'update', 'delete'],
    reviews: ['create', 'read', 'update'],
    risks: ['create', 'read', 'update'],
    challenges: ['create', 'read', 'update'],
    documents: ['create', 'read', 'update', 'delete'],
    gallery: ['create', 'read', 'update', 'delete'],
    analytics: ['read'],
    metrics: ['create', 'read', 'update'],
    fishbone: ['create', 'read', 'update'],
  },

  // CTO: Technology focus
  [UserRole.CTO]: {
    users: ['create', 'read', 'update', 'delete'],
    visions: ['create', 'read', 'update'],
    teams: ['create', 'read', 'update'],
    activities: ['create', 'read', 'update', 'delete'],
    reviews: ['create', 'read', 'update'],
    risks: ['create', 'read', 'update'],
    challenges: ['create', 'read', 'update'],
    documents: ['create', 'read', 'update', 'delete'],
    gallery: ['create', 'read', 'update', 'delete'],
    analytics: ['read'],
    metrics: ['create', 'read', 'update'],
    fishbone: ['create', 'read', 'update'],
  },

  // LEAD: Full access (same as CEO)
  [UserRole.LEAD]: {
    users: ['create', 'read', 'update', 'delete'],
    visions: ['create', 'read', 'update', 'delete'],
    teams: ['create', 'read', 'update', 'delete'],
    activities: ['create', 'read', 'update', 'delete'],
    reviews: ['create', 'read', 'update', 'delete'],
    risks: ['create', 'read', 'update', 'delete'],
    challenges: ['create', 'read', 'update', 'delete'],
    documents: ['create', 'read', 'update', 'delete'],
    gallery: ['create', 'read', 'update', 'delete'],
    analytics: ['read'],
    metrics: ['create', 'read', 'update', 'delete'],
    fishbone: ['create', 'read', 'update', 'delete'],
  },

  // TEAM_LEAD: Team-specific access
  [UserRole.TEAM_LEAD]: {
    users: ['read'],
    visions: ['read', 'update'],
    teams: ['read', 'update'],
    activities: ['create', 'read', 'update', 'delete'],
    reviews: ['create', 'read', 'update'],
    risks: ['create', 'read', 'update'],
    challenges: ['create', 'read', 'update'],
    documents: ['create', 'read', 'update', 'delete'],
    gallery: ['create', 'read', 'update', 'delete'],
    analytics: ['read'],
    metrics: ['read'],
    fishbone: ['create', 'read', 'update'],
  },

  // MEMBER: Limited access
  [UserRole.MEMBER]: {
    users: ['read'],
    visions: ['read'],
    teams: ['read'],
    activities: ['read', 'update'],
    reviews: ['read'],
    risks: ['read'],
    challenges: ['read', 'update'],
    documents: ['create', 'read', 'update'],
    gallery: ['create', 'read', 'update'],
    analytics: ['read'],
    metrics: ['read'],
    fishbone: ['read'],
  },

  // VIEWER: Read-only access
  [UserRole.VIEWER]: {
    users: ['read'],
    visions: ['read'],
    teams: ['read'],
    activities: ['read'],
    reviews: ['read'],
    risks: ['read'],
    challenges: ['read'],
    documents: ['read'],
    gallery: ['read'],
    analytics: ['read'],
    metrics: ['read'],
    fishbone: ['read'],
  },
};

/**
 * Check if user has permission for a specific action on a resource
 *
 * @param user - User object with role
 * @param resource - Resource to check
 * @param action - Action to perform
 * @returns boolean - true if user has permission
 */
export function hasPermission(
  user: UserWithRole,
  resource: Resource,
  action: Action
): boolean {
  const rolePermissions = PERMISSION_MATRIX[user.role];

  if (!rolePermissions) return false;

  const resourcePermissions = rolePermissions[resource];

  if (!resourcePermissions) return false;

  return resourcePermissions.includes(action);
}

/**
 * Check if user can access a specific team's resources
 *
 * @param userId - User ID
 * @param teamId - Team ID
 * @returns Promise<boolean>
 */
export async function canAccessTeam(
  userId: string,
  teamId: string
): Promise<boolean> {
  // Get user
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { role: true },
  });

  if (!user) return false;

  // Executives can access all teams
  if (
    [UserRole.CEO, UserRole.COO, UserRole.CIO, UserRole.CTO, UserRole.LEAD].includes(
      user.role
    )
  ) {
    return true;
  }

  // Check if user is a member of the team
  const teamMember = await prisma.teamMember.findUnique({
    where: {
      teamId_userId: {
        teamId,
        userId,
      },
    },
  });

  return !!teamMember;
}

/**
 * Check if user can access a specific vision
 *
 * @param userId - User ID
 * @param visionId - Vision ID
 * @returns Promise<boolean>
 */
export async function canAccessVision(
  userId: string,
  visionId: string
): Promise<boolean> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { role: true },
  });

  if (!user) return false;

  // Executives can access all visions
  if (
    [UserRole.CEO, UserRole.COO, UserRole.CIO, UserRole.CTO, UserRole.LEAD].includes(
      user.role
    )
  ) {
    return true;
  }

  // Check if user is part of any team in the vision
  const teamMember = await prisma.teamMember.findFirst({
    where: {
      userId,
      team: {
        visionId,
      },
    },
  });

  return !!teamMember;
}

/**
 * Check if user can modify an activity (must be assigned or team lead)
 *
 * @param userId - User ID
 * @param activityId - Activity ID
 * @returns Promise<boolean>
 */
export async function canModifyActivity(
  userId: string,
  activityId: string
): Promise<boolean> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { role: true },
  });

  if (!user) return false;

  // Executives can modify all activities
  if (
    [UserRole.CEO, UserRole.COO, UserRole.CIO, UserRole.CTO, UserRole.LEAD].includes(
      user.role
    )
  ) {
    return true;
  }

  const activity = await prisma.activity.findUnique({
    where: { id: activityId },
    select: {
      assignedToId: true,
      teamId: true,
    },
  });

  if (!activity) return false;

  // Check if user is assigned to the activity
  if (activity.assignedToId === userId) return true;

  // Check if user is team lead of the activity's team
  if (user.role === UserRole.TEAM_LEAD && activity.teamId) {
    const teamMember = await prisma.teamMember.findUnique({
      where: {
        teamId_userId: {
          teamId: activity.teamId,
          userId,
        },
      },
      select: { role: true },
    });

    return teamMember?.role === 'LEAD';
  }

  return false;
}

/**
 * Filter resources based on user access
 * (Helper for queries to only show accessible resources)
 *
 * @param userId - User ID
 * @param resource - Resource type
 * @returns Prisma where clause
 */
export async function getAccessFilter(
  userId: string,
  resource: 'teams' | 'visions' | 'activities'
) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { role: true },
  });

  if (!user) return { id: 'none' }; // Return filter that matches nothing

  // Executives see everything
  if (
    [UserRole.CEO, UserRole.COO, UserRole.CIO, UserRole.CTO, UserRole.LEAD].includes(
      user.role
    )
  ) {
    return {}; // No filter - return all
  }

  // Get user's teams
  const userTeams = await prisma.teamMember.findMany({
    where: { userId },
    select: { teamId: true, team: { select: { visionId: true } } },
  });

  const teamIds = userTeams.map((tm) => tm.teamId);
  const visionIds = userTeams
    .map((tm) => tm.team.visionId)
    .filter((id): id is string => id !== null);

  // Return appropriate filter based on resource
  switch (resource) {
    case 'teams':
      return { id: { in: teamIds } };

    case 'visions':
      return { id: { in: visionIds } };

    case 'activities':
      return {
        OR: [
          { teamId: { in: teamIds } },
          { assignedToId: userId },
        ],
      };

    default:
      return { id: 'none' };
  }
}

/**
 * Require permission (throws error if not permitted)
 *
 * @param user - User object
 * @param resource - Resource to check
 * @param action - Action to perform
 * @throws Error if permission denied
 */
export function requirePermission(
  user: UserWithRole,
  resource: Resource,
  action: Action
): void {
  if (!hasPermission(user, resource, action)) {
    throw new Error(
      `Permission denied: ${user.role} cannot ${action} ${resource}`
    );
  }
}

/**
 * Get all permissions for a user role
 *
 * @param role - User role
 * @returns Object with all permissions
 */
export function getRolePermissions(
  role: UserRole
): Partial<Record<Resource, Action[]>> {
  return PERMISSION_MATRIX[role] || {};
}
