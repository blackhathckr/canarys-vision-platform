/**
 * Vision Validation Schemas
 *
 * Zod schemas for validating vision-related data including
 * visions, vision items, and milestones.
 */

import { z } from 'zod';

// Vision status enum matching Prisma schema
export const visionStatusSchema = z.enum([
  'DRAFT',
  'ACTIVE',
  'ON_HOLD',
  'COMPLETED',
  'ARCHIVED',
]);

// Milestone status enum matching Prisma schema
export const milestoneStatusSchema = z.enum([
  'NOT_STARTED',
  'IN_PROGRESS',
  'AT_RISK',
  'COMPLETED',
  'DELAYED',
]);

/**
 * Create Vision Schema
 * Used when creating a new vision
 */
export const createVisionSchema = z.object({
  title: z
    .string()
    .min(1, 'Title is required')
    .max(200, 'Title must be less than 200 characters'),
  description: z
    .string()
    .max(5000, 'Description must be less than 5000 characters')
    .optional()
    .nullable(),
  startYear: z
    .number()
    .int('Start year must be an integer')
    .min(2000, 'Start year must be 2000 or later')
    .max(2100, 'Start year must be 2100 or earlier'),
  endYear: z
    .number()
    .int('End year must be an integer')
    .min(2000, 'End year must be 2000 or later')
    .max(2100, 'End year must be 2100 or earlier'),
  status: visionStatusSchema.optional().default('DRAFT'),
}).refine((data) => data.endYear >= data.startYear, {
  message: 'End year must be greater than or equal to start year',
  path: ['endYear'],
}).refine((data) => data.endYear - data.startYear <= 20, {
  message: 'Vision span cannot exceed 20 years',
  path: ['endYear'],
});

/**
 * Update Vision Schema
 * Used when updating an existing vision
 */
export const updateVisionSchema = z.object({
  title: z
    .string()
    .min(1, 'Title is required')
    .max(200, 'Title must be less than 200 characters')
    .optional(),
  description: z
    .string()
    .max(5000, 'Description must be less than 5000 characters')
    .optional()
    .nullable(),
  startYear: z
    .number()
    .int('Start year must be an integer')
    .min(2000, 'Start year must be 2000 or later')
    .max(2100, 'Start year must be 2100 or earlier')
    .optional(),
  endYear: z
    .number()
    .int('End year must be an integer')
    .min(2000, 'End year must be 2000 or later')
    .max(2100, 'End year must be 2100 or earlier')
    .optional(),
  status: visionStatusSchema.optional(),
  progress: z
    .number()
    .min(0, 'Progress cannot be negative')
    .max(100, 'Progress cannot exceed 100')
    .optional(),
});

/**
 * Vision Query Schema
 * Used for filtering/searching visions
 */
export const visionQuerySchema = z.object({
  search: z.string().optional(),
  status: visionStatusSchema.optional(),
  createdById: z.string().optional(),
  startYear: z.coerce.number().int().optional(),
  endYear: z.coerce.number().int().optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(10),
  sortBy: z.enum(['title', 'createdAt', 'updatedAt', 'progress', 'startYear']).default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

/**
 * Create Vision Item Schema
 * Used when creating a new vision item
 */
export const createVisionItemSchema = z.object({
  title: z
    .string()
    .min(1, 'Title is required')
    .max(200, 'Title must be less than 200 characters'),
  description: z
    .string()
    .max(2000, 'Description must be less than 2000 characters')
    .optional()
    .nullable(),
  order: z.number().int().min(0).optional(),
});

/**
 * Update Vision Item Schema
 * Used when updating an existing vision item
 */
export const updateVisionItemSchema = z.object({
  title: z
    .string()
    .min(1, 'Title is required')
    .max(200, 'Title must be less than 200 characters')
    .optional(),
  description: z
    .string()
    .max(2000, 'Description must be less than 2000 characters')
    .optional()
    .nullable(),
  order: z.number().int().min(0).optional(),
  progress: z
    .number()
    .min(0, 'Progress cannot be negative')
    .max(100, 'Progress cannot exceed 100')
    .optional(),
});

/**
 * Reorder Vision Items Schema
 * Used when reordering vision items via drag-and-drop
 */
export const reorderVisionItemsSchema = z.object({
  items: z.array(z.object({
    id: z.string(),
    order: z.number().int().min(0),
  })),
});

/**
 * Create Milestone Schema
 * Used when creating a new milestone
 */
export const createMilestoneSchema = z.object({
  year: z.number().int().min(2000).max(2100),
  label: z.string().min(1).max(10),
  title: z.string().min(1).max(200),
  description: z.string().max(2000).optional().nullable(),
  targetDate: z.string().datetime().optional().nullable(),
  status: milestoneStatusSchema.optional(),
  progress: z
    .number()
    .min(0, 'Progress cannot be negative')
    .max(100, 'Progress cannot exceed 100')
    .optional(),
  order: z.number().int().min(0).optional(),
});

/**
 * Update Milestone Schema
 * Used when updating an existing milestone
 */
export const updateMilestoneSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  description: z.string().max(2000).optional().nullable(),
  targetDate: z.string().datetime().optional().nullable(),
  status: milestoneStatusSchema.optional(),
  progress: z
    .number()
    .min(0, 'Progress cannot be negative')
    .max(100, 'Progress cannot exceed 100')
    .optional(),
});

// Type exports
export type VisionStatus = z.infer<typeof visionStatusSchema>;
export type MilestoneStatus = z.infer<typeof milestoneStatusSchema>;
export type CreateVisionInput = z.infer<typeof createVisionSchema>;
export type UpdateVisionInput = z.infer<typeof updateVisionSchema>;
export type VisionQueryInput = z.infer<typeof visionQuerySchema>;
export type CreateVisionItemInput = z.infer<typeof createVisionItemSchema>;
export type UpdateVisionItemInput = z.infer<typeof updateVisionItemSchema>;
export type ReorderVisionItemsInput = z.infer<typeof reorderVisionItemsSchema>;
export type CreateMilestoneInput = z.infer<typeof createMilestoneSchema>;
export type UpdateMilestoneInput = z.infer<typeof updateMilestoneSchema>;
