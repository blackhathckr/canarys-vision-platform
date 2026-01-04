/**
 * Document Validation Schemas
 *
 * Zod schemas for document management.
 */

import { z } from 'zod';

/**
 * Document category enum
 */
export const documentCategorySchema = z.enum([
  'REPORT',
  'PRESENTATION',
  'SPREADSHEET',
  'SPECIFICATION',
  'MEETING_NOTES',
  'OTHER',
]);

/**
 * Create document schema (after upload)
 */
export const createDocumentSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200),
  description: z.string().max(2000).optional().nullable(),
  fileName: z.string().min(1),
  fileSize: z.number().positive(),
  fileType: z.string().min(1),
  azureBlobUrl: z.string().url(),
  category: documentCategorySchema.optional().nullable(),
  tags: z.array(z.string()).optional().default([]),
  visionId: z.string().optional().nullable(),
  reviewId: z.string().optional().nullable(),
  activityId: z.string().optional().nullable(),
});

/**
 * Update document schema
 */
export const updateDocumentSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  description: z.string().max(2000).optional().nullable(),
  category: documentCategorySchema.optional().nullable(),
  tags: z.array(z.string()).optional(),
});

/**
 * Document query schema
 */
export const documentQuerySchema = z.object({
  visionId: z.string().optional(),
  reviewId: z.string().optional(),
  activityId: z.string().optional(),
  category: documentCategorySchema.optional(),
  tag: z.string().optional(),
  search: z.string().optional(),
  page: z.coerce.number().optional().default(1),
  limit: z.coerce.number().optional().default(20),
});

/**
 * File upload validation
 */
export const fileUploadSchema = z.object({
  file: z.custom<File>((val) => val instanceof File, 'Must be a file'),
  maxSizeMB: z.number().optional().default(50),
  allowedTypes: z.array(z.string()).optional(),
});

/**
 * Gallery category enum
 */
export const galleryCategorySchema = z.enum([
  'MARKETING',
  'PRODUCT',
  'TEAM',
  'EVENTS',
  'BRANDING',
  'SCREENSHOTS',
  'OTHER',
]);

/**
 * Gallery category labels
 */
export const galleryCategoryLabels: Record<string, string> = {
  MARKETING: 'Marketing',
  PRODUCT: 'Product',
  TEAM: 'Team',
  EVENTS: 'Events',
  BRANDING: 'Branding',
  SCREENSHOTS: 'Screenshots',
  OTHER: 'Other',
};

/**
 * Gallery item validation
 */
export const createGalleryItemSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200),
  description: z.string().max(2000).optional().nullable(),
  fileName: z.string().min(1),
  fileSize: z.number().positive(),
  fileType: z.string().min(1),
  azureBlobUrl: z.string().url(),
  thumbnailUrl: z.string().url().optional().nullable(),
  tags: z.array(z.string()).optional().default([]),
  category: galleryCategorySchema.optional().nullable(),
  visionId: z.string(),
});

/**
 * Update gallery item schema
 */
export const updateGalleryItemSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  description: z.string().max(2000).optional().nullable(),
  tags: z.array(z.string()).optional(),
  category: galleryCategorySchema.optional().nullable(),
});

/**
 * Gallery query schema
 */
export const galleryQuerySchema = z.object({
  visionId: z.string().optional(),
  category: galleryCategorySchema.optional(),
  tag: z.string().optional(),
  search: z.string().optional(),
  page: z.coerce.number().optional().default(1),
  limit: z.coerce.number().optional().default(20),
});

/**
 * Document category labels
 */
export const documentCategoryLabels: Record<string, string> = {
  REPORT: 'Report',
  PRESENTATION: 'Presentation',
  SPREADSHEET: 'Spreadsheet',
  SPECIFICATION: 'Specification',
  MEETING_NOTES: 'Meeting Notes',
  OTHER: 'Other',
};

export type DocumentCategory = z.infer<typeof documentCategorySchema>;
export type GalleryCategory = z.infer<typeof galleryCategorySchema>;
export type CreateDocumentInput = z.infer<typeof createDocumentSchema>;
export type UpdateDocumentInput = z.infer<typeof updateDocumentSchema>;
export type DocumentQuery = z.infer<typeof documentQuerySchema>;
export type CreateGalleryItemInput = z.infer<typeof createGalleryItemSchema>;
export type UpdateGalleryItemInput = z.infer<typeof updateGalleryItemSchema>;
export type GalleryQuery = z.infer<typeof galleryQuerySchema>;
