/**
 * Fishbone Diagram Validation Schemas
 *
 * Zod schemas for fishbone diagram (Ishikawa) validations.
 */

import { z } from 'zod';

/**
 * Default 6M categories for fishbone diagrams
 */
export const DEFAULT_CATEGORIES = [
  { name: 'Man', color: '#3B82F6', order: 0 },
  { name: 'Machine', color: '#10B981', order: 1 },
  { name: 'Method', color: '#F59E0B', order: 2 },
  { name: 'Material', color: '#EF4444', order: 3 },
  { name: 'Measurement', color: '#8B5CF6', order: 4 },
  { name: 'Mother Nature', color: '#EC4899', order: 5 },
] as const;

/**
 * Schema for creating a fishbone item (cause)
 */
export const createFishboneItemSchema = z.object({
  categoryId: z.string().min(1, 'Category is required'),
  cause: z.string().min(1, 'Cause is required').max(500),
  subCause: z.string().max(500).optional().nullable(),
  challengeId: z.string().optional().nullable(),
  order: z.number().int().min(0).optional(),
});

export type CreateFishboneItemInput = z.infer<typeof createFishboneItemSchema>;

/**
 * Schema for updating a fishbone item
 */
export const updateFishboneItemSchema = z.object({
  cause: z.string().min(1).max(500).optional(),
  subCause: z.string().max(500).optional().nullable(),
  challengeId: z.string().optional().nullable(),
  order: z.number().int().min(0).optional(),
});

export type UpdateFishboneItemInput = z.infer<typeof updateFishboneItemSchema>;

/**
 * Schema for creating a fishbone category
 */
export const createFishboneCategorySchema = z.object({
  name: z.string().min(1, 'Name is required').max(100),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Invalid color format').optional(),
  order: z.number().int().min(0).optional(),
});

export type CreateFishboneCategoryInput = z.infer<typeof createFishboneCategorySchema>;

/**
 * Schema for updating a fishbone category
 */
export const updateFishboneCategorySchema = z.object({
  name: z.string().min(1).max(100).optional(),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
  order: z.number().int().min(0).optional(),
});

export type UpdateFishboneCategoryInput = z.infer<typeof updateFishboneCategorySchema>;

/**
 * Schema for creating a fishbone diagram
 */
export const createFishboneDiagramSchema = z.object({
  title: z
    .string()
    .min(1, 'Title is required')
    .max(200, 'Title must be less than 200 characters'),
  problem: z
    .string()
    .min(1, 'Problem statement is required')
    .max(2000, 'Problem must be less than 2000 characters'),
  reviewId: z.string().optional().nullable(),
  useDefaultCategories: z.boolean().optional().default(true),
  categories: z
    .array(
      z.object({
        name: z.string().min(1).max(100),
        color: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
        order: z.number().int().min(0),
      })
    )
    .optional(),
});

export type CreateFishboneDiagramInput = z.infer<typeof createFishboneDiagramSchema>;

/**
 * Schema for updating a fishbone diagram
 */
export const updateFishboneDiagramSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  problem: z.string().min(1).max(2000).optional(),
  reviewId: z.string().optional().nullable(),
});

export type UpdateFishboneDiagramInput = z.infer<typeof updateFishboneDiagramSchema>;

/**
 * Query parameters for listing fishbone diagrams
 */
export const fishboneQuerySchema = z.object({
  reviewId: z.string().optional(),
  search: z.string().optional(),
  page: z.coerce.number().int().positive().optional().default(1),
  limit: z.coerce.number().int().positive().max(100).optional().default(20),
});

export type FishboneQueryParams = z.infer<typeof fishboneQuerySchema>;

/**
 * Category colors for UI
 */
export const categoryColors: Record<string, string> = {
  Man: '#3B82F6',
  Machine: '#10B981',
  Method: '#F59E0B',
  Material: '#EF4444',
  Measurement: '#8B5CF6',
  'Mother Nature': '#EC4899',
  Environment: '#06B6D4',
  Process: '#F97316',
  People: '#6366F1',
  Equipment: '#14B8A6',
  Policy: '#A855F7',
  Place: '#84CC16',
};

/**
 * Get color for a category name
 */
export function getCategoryColor(name: string): string {
  return categoryColors[name] || '#6B7280';
}
