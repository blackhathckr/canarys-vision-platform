/**
 * Team Validation Schemas
 *
 * Zod schemas for validating team-related data including
 * teams, team members, and team hierarchy.
 */

import { z } from 'zod';

// Team member role enum matching Prisma schema
export const teamMemberRoleSchema = z.enum(['LEAD', 'MEMBER', 'CONTRIBUTOR']);

/**
 * Create Team Schema
 * Used when creating a new team
 */
export const createTeamSchema = z.object({
  name: z
    .string()
    .min(1, 'Team name is required')
    .max(100, 'Team name must be less than 100 characters'),
  description: z
    .string()
    .max(1000, 'Description must be less than 1000 characters')
    .optional()
    .nullable(),
  color: z
    .string()
    .regex(/^#[0-9A-Fa-f]{6}$/, 'Color must be a valid hex color (e.g., #FF5733)')
    .optional()
    .nullable(),
  visionId: z.string().optional().nullable(),
  parentId: z.string().optional().nullable(),
});

/**
 * Update Team Schema
 * Used when updating an existing team
 */
export const updateTeamSchema = z.object({
  name: z
    .string()
    .min(1, 'Team name is required')
    .max(100, 'Team name must be less than 100 characters')
    .optional(),
  description: z
    .string()
    .max(1000, 'Description must be less than 1000 characters')
    .optional()
    .nullable(),
  color: z
    .string()
    .regex(/^#[0-9A-Fa-f]{6}$/, 'Color must be a valid hex color')
    .optional()
    .nullable(),
  visionId: z.string().optional().nullable(),
  parentId: z.string().optional().nullable(),
});

/**
 * Team Query Schema
 * Used for filtering/searching teams
 */
export const teamQuerySchema = z.object({
  search: z.string().optional(),
  visionId: z.string().optional(),
  parentId: z.string().optional(),
  hasParent: z.enum(['true', 'false']).optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
  sortBy: z.enum(['name', 'createdAt', 'updatedAt']).default('name'),
  sortOrder: z.enum(['asc', 'desc']).default('asc'),
});

/**
 * Add Team Member Schema
 * Used when adding a member to a team
 */
export const addTeamMemberSchema = z.object({
  userId: z.string().min(1, 'User ID is required'),
  role: teamMemberRoleSchema.default('MEMBER'),
});

/**
 * Update Team Member Schema
 * Used when updating a team member's role
 */
export const updateTeamMemberSchema = z.object({
  role: teamMemberRoleSchema,
});

/**
 * Bulk Add Team Members Schema
 * Used when adding multiple members at once
 */
export const bulkAddTeamMembersSchema = z.object({
  members: z.array(
    z.object({
      userId: z.string().min(1),
      role: teamMemberRoleSchema.default('MEMBER'),
    })
  ),
});

/**
 * Move Team Schema
 * Used when moving a team in the hierarchy
 */
export const moveTeamSchema = z.object({
  parentId: z.string().nullable(),
});

// Type exports
export type TeamMemberRole = z.infer<typeof teamMemberRoleSchema>;
export type CreateTeamInput = z.infer<typeof createTeamSchema>;
export type UpdateTeamInput = z.infer<typeof updateTeamSchema>;
export type TeamQueryInput = z.infer<typeof teamQuerySchema>;
export type AddTeamMemberInput = z.infer<typeof addTeamMemberSchema>;
export type UpdateTeamMemberInput = z.infer<typeof updateTeamMemberSchema>;
export type BulkAddTeamMembersInput = z.infer<typeof bulkAddTeamMembersSchema>;
export type MoveTeamInput = z.infer<typeof moveTeamSchema>;
