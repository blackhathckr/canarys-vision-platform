/**
 * Activity Validation Schemas
 *
 * Zod schemas for validating activity-related data.
 */

import { z } from 'zod';

/**
 * Activity status enum
 */
export const activityStatusSchema = z.enum([
  'NOT_STARTED',
  'IN_PROGRESS',
  'ON_HOLD',
  'COMPLETED',
  'CANCELLED',
]);

export type ActivityStatus = z.infer<typeof activityStatusSchema>;

/**
 * Priority enum
 */
export const prioritySchema = z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']);

export type Priority = z.infer<typeof prioritySchema>;

/**
 * Dependency type enum
 */
export const dependencyTypeSchema = z.enum([
  'FINISH_TO_START',
  'START_TO_START',
  'FINISH_TO_FINISH',
  'START_TO_FINISH',
]);

export type DependencyType = z.infer<typeof dependencyTypeSchema>;

/**
 * Create activity schema
 */
export const createActivitySchema = z.object({
  title: z
    .string()
    .min(1, 'Title is required')
    .max(200, 'Title must be less than 200 characters'),
  description: z
    .string()
    .max(5000, 'Description must be less than 5000 characters')
    .optional()
    .nullable(),
  visionId: z.string().min(1, 'Vision is required'),
  milestoneId: z.string().optional().nullable(),
  visionItemId: z.string().optional().nullable(),
  teamId: z.string().optional().nullable(),
  parentId: z.string().optional().nullable(),
  status: activityStatusSchema.default('NOT_STARTED'),
  priority: prioritySchema.default('MEDIUM'),
  progress: z.number().min(0).max(100).default(0),
  startDate: z.string().datetime().optional().nullable(),
  endDate: z.string().datetime().optional().nullable(),
  estimatedHours: z.number().min(0).optional().nullable(),
  actualHours: z.number().min(0).optional().nullable(),
  assignedToId: z.string().optional().nullable(),
});

export type CreateActivityInput = z.infer<typeof createActivitySchema>;

/**
 * Update activity schema
 */
export const updateActivitySchema = createActivitySchema.partial();

export type UpdateActivityInput = z.infer<typeof updateActivitySchema>;

/**
 * Create activity dependency schema
 */
export const createDependencySchema = z.object({
  dependsOnId: z.string().min(1, 'Dependent activity is required'),
  dependencyType: dependencyTypeSchema.default('FINISH_TO_START'),
});

export type CreateDependencyInput = z.infer<typeof createDependencySchema>;

/**
 * Activity filter schema
 */
export const activityFilterSchema = z.object({
  visionId: z.string().optional(),
  milestoneId: z.string().optional(),
  teamId: z.string().optional(),
  assignedToId: z.string().optional(),
  status: activityStatusSchema.optional(),
  priority: prioritySchema.optional(),
  search: z.string().optional(),
  parentId: z.string().optional(),
  isSubActivity: z.boolean().optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
  sortBy: z
    .enum(['createdAt', 'updatedAt', 'dueDate', 'priority', 'status', 'title'])
    .default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

export type ActivityFilterInput = z.infer<typeof activityFilterSchema>;

/**
 * Bulk update activities schema
 */
export const bulkUpdateActivitiesSchema = z.object({
  activityIds: z.array(z.string()).min(1, 'At least one activity is required'),
  update: z.object({
    status: activityStatusSchema.optional(),
    priority: prioritySchema.optional(),
    teamId: z.string().optional().nullable(),
    assignedToId: z.string().optional().nullable(),
    milestoneId: z.string().optional().nullable(),
  }),
});

export type BulkUpdateActivitiesInput = z.infer<typeof bulkUpdateActivitiesSchema>;
