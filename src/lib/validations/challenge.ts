/**
 * Challenge Validation Schemas
 *
 * Zod schemas for challenge-related validations.
 */

import { z } from 'zod';

/**
 * Severity levels for challenges
 */
export const severitySchema = z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']);

export type Severity = z.infer<typeof severitySchema>;

/**
 * Challenge status workflow
 */
export const challengeStatusSchema = z.enum([
  'OPEN',
  'IN_PROGRESS',
  'RESOLVED',
  'CLOSED',
  'DEFERRED',
]);

export type ChallengeStatus = z.infer<typeof challengeStatusSchema>;

/**
 * Schema for creating a new challenge
 */
export const createChallengeSchema = z.object({
  title: z
    .string()
    .min(1, 'Title is required')
    .max(200, 'Title must be less than 200 characters'),
  description: z
    .string()
    .min(1, 'Description is required')
    .max(5000, 'Description must be less than 5000 characters'),
  visionId: z.string().optional().nullable(),
  reviewId: z.string().optional().nullable(),
  severity: severitySchema.optional().default('MEDIUM'),
  status: challengeStatusSchema.optional().default('OPEN'),
  impact: z.string().max(5000).optional().nullable(),
  mitigation: z.string().max(5000).optional().nullable(),
  assignedToId: z.string().optional().nullable(),
  identifiedDate: z.string().datetime().optional(),
});

export type CreateChallengeInput = z.infer<typeof createChallengeSchema>;

/**
 * Schema for updating an existing challenge
 */
export const updateChallengeSchema = z.object({
  title: z
    .string()
    .min(1, 'Title is required')
    .max(200, 'Title must be less than 200 characters')
    .optional(),
  description: z
    .string()
    .min(1, 'Description is required')
    .max(5000, 'Description must be less than 5000 characters')
    .optional(),
  visionId: z.string().optional().nullable(),
  reviewId: z.string().optional().nullable(),
  severity: severitySchema.optional(),
  status: challengeStatusSchema.optional(),
  impact: z.string().max(5000).optional().nullable(),
  mitigation: z.string().max(5000).optional().nullable(),
  assignedToId: z.string().optional().nullable(),
  resolvedDate: z.string().datetime().optional().nullable(),
});

export type UpdateChallengeInput = z.infer<typeof updateChallengeSchema>;

/**
 * Schema for bulk status update
 */
export const bulkStatusUpdateSchema = z.object({
  challengeIds: z.array(z.string()).min(1, 'At least one challenge is required'),
  status: challengeStatusSchema,
});

export type BulkStatusUpdateInput = z.infer<typeof bulkStatusUpdateSchema>;

/**
 * Query parameters for listing challenges
 */
export const challengeQuerySchema = z.object({
  visionId: z.string().optional(),
  reviewId: z.string().optional(),
  status: challengeStatusSchema.optional(),
  severity: severitySchema.optional(),
  assignedToId: z.string().optional(),
  search: z.string().optional(),
  page: z.coerce.number().int().positive().optional().default(1),
  limit: z.coerce.number().int().positive().max(100).optional().default(20),
  sortBy: z.enum(['createdAt', 'updatedAt', 'severity', 'status', 'title']).optional().default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).optional().default('desc'),
});

export type ChallengeQueryParams = z.infer<typeof challengeQuerySchema>;

/**
 * Severity configuration for UI display
 */
export const severityConfig: Record<
  Severity,
  { label: string; color: string; bgColor: string; borderColor: string }
> = {
  LOW: {
    label: 'Low',
    color: 'text-green-700',
    bgColor: 'bg-green-100',
    borderColor: 'border-green-500',
  },
  MEDIUM: {
    label: 'Medium',
    color: 'text-yellow-700',
    bgColor: 'bg-yellow-100',
    borderColor: 'border-yellow-500',
  },
  HIGH: {
    label: 'High',
    color: 'text-orange-700',
    bgColor: 'bg-orange-100',
    borderColor: 'border-orange-500',
  },
  CRITICAL: {
    label: 'Critical',
    color: 'text-red-700',
    bgColor: 'bg-red-100',
    borderColor: 'border-red-500',
  },
};

/**
 * Challenge status configuration for UI display
 */
export const challengeStatusConfig: Record<
  ChallengeStatus,
  { label: string; color: string; bgColor: string }
> = {
  OPEN: {
    label: 'Open',
    color: 'text-blue-700',
    bgColor: 'bg-blue-100',
  },
  IN_PROGRESS: {
    label: 'In Progress',
    color: 'text-yellow-700',
    bgColor: 'bg-yellow-100',
  },
  RESOLVED: {
    label: 'Resolved',
    color: 'text-green-700',
    bgColor: 'bg-green-100',
  },
  CLOSED: {
    label: 'Closed',
    color: 'text-gray-700',
    bgColor: 'bg-gray-100',
  },
  DEFERRED: {
    label: 'Deferred',
    color: 'text-purple-700',
    bgColor: 'bg-purple-100',
  },
};
