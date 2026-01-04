/**
 * Review Validation Schemas
 *
 * Zod schemas for review-related operations.
 */

import { z } from 'zod';

/**
 * Review Status Schema
 */
export const reviewStatusSchema = z.enum([
  'DRAFT',
  'IN_REVIEW',
  'APPROVED',
  'PUBLISHED',
]);

/**
 * Feature Status Schema
 */
export const featureStatusSchema = z.enum([
  'PLANNED',
  'IN_DEVELOPMENT',
  'COMPLETED',
  'DEFERRED',
]);

/**
 * Create Review Schema
 */
export const createReviewSchema = z.object({
  visionId: z.string().min(1, 'Vision is required'),
  milestoneId: z.string().optional().nullable(),
  teamId: z.string().optional().nullable(),
  title: z.string().min(1, 'Title is required').max(200),
  reviewDate: z.string().datetime(),
  period: z.string().min(1, 'Period is required').max(50), // e.g., "January 2025", "Q1 2025"
  summary: z.string().max(5000).optional().nullable(),
  status: reviewStatusSchema.optional().default('DRAFT'),
  versionControl: z.string().max(5000).optional().nullable(),
  accomplishments: z.string().max(5000).optional().nullable(),
});

/**
 * Update Review Schema
 */
export const updateReviewSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  reviewDate: z.string().datetime().optional(),
  period: z.string().min(1).max(50).optional(),
  summary: z.string().max(5000).optional().nullable(),
  status: reviewStatusSchema.optional(),
  versionControl: z.string().max(5000).optional().nullable(),
  accomplishments: z.string().max(5000).optional().nullable(),
  milestoneId: z.string().optional().nullable(),
  teamId: z.string().optional().nullable(),
});

/**
 * Create Review Feature Schema
 */
export const createReviewFeatureSchema = z.object({
  reviewId: z.string().min(1, 'Review is required'),
  title: z.string().min(1, 'Title is required').max(200),
  description: z.string().max(2000).optional().nullable(),
  status: featureStatusSchema.optional().default('PLANNED'),
  order: z.number().int().min(0).optional(),
});

/**
 * Update Review Feature Schema
 */
export const updateReviewFeatureSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  description: z.string().max(2000).optional().nullable(),
  status: featureStatusSchema.optional(),
  order: z.number().int().min(0).optional(),
});

/**
 * Reorder Features Schema
 */
export const reorderFeaturesSchema = z.object({
  features: z.array(
    z.object({
      id: z.string(),
      order: z.number().int().min(0),
    })
  ),
});

/**
 * Review Query Schema
 */
export const reviewQuerySchema = z.object({
  visionId: z.string().optional(),
  milestoneId: z.string().optional(),
  teamId: z.string().optional(),
  status: reviewStatusSchema.optional(),
  period: z.string().optional(),
  search: z.string().optional(),
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(100).optional().default(10),
  sortBy: z
    .enum(['reviewDate', 'createdAt', 'updatedAt', 'title', 'status'])
    .optional()
    .default('reviewDate'),
  sortOrder: z.enum(['asc', 'desc']).optional().default('desc'),
});

/**
 * Review Comparison Query Schema
 */
export const reviewComparisonSchema = z.object({
  reviewId1: z.string().min(1, 'First review is required'),
  reviewId2: z.string().min(1, 'Second review is required'),
});

// Type exports
export type ReviewStatus = z.infer<typeof reviewStatusSchema>;
export type FeatureStatus = z.infer<typeof featureStatusSchema>;
export type CreateReviewInput = z.infer<typeof createReviewSchema>;
export type UpdateReviewInput = z.infer<typeof updateReviewSchema>;
export type CreateReviewFeatureInput = z.infer<typeof createReviewFeatureSchema>;
export type UpdateReviewFeatureInput = z.infer<typeof updateReviewFeatureSchema>;
export type ReorderFeaturesInput = z.infer<typeof reorderFeaturesSchema>;
export type ReviewQueryInput = z.infer<typeof reviewQuerySchema>;
export type ReviewComparisonInput = z.infer<typeof reviewComparisonSchema>;
