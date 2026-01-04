/**
 * Comment Validation Schemas
 *
 * Zod schemas for comment validation.
 */

import { z } from 'zod';

/**
 * Create comment schema
 */
export const createCommentSchema = z.object({
  content: z
    .string()
    .min(1, 'Comment cannot be empty')
    .max(5000, 'Comment must be less than 5000 characters'),
  activityId: z.string().optional().nullable(),
  challengeId: z.string().optional().nullable(),
  riskId: z.string().optional().nullable(),
  mentions: z.array(z.string()).optional().default([]),
}).refine(
  (data) => data.activityId || data.challengeId || data.riskId,
  {
    message: 'Comment must be associated with an activity, challenge, or risk',
  }
);

/**
 * Update comment schema
 */
export const updateCommentSchema = z.object({
  content: z
    .string()
    .min(1, 'Comment cannot be empty')
    .max(5000, 'Comment must be less than 5000 characters'),
  mentions: z.array(z.string()).optional(),
});

/**
 * Comment query schema
 */
export const commentQuerySchema = z.object({
  activityId: z.string().nullish().transform(val => val ?? undefined),
  challengeId: z.string().nullish().transform(val => val ?? undefined),
  riskId: z.string().nullish().transform(val => val ?? undefined),
  page: z.coerce.number().nullish().transform(val => val ?? 1),
  limit: z.coerce.number().nullish().transform(val => val ?? 20),
});

/**
 * Extract mentions from content
 * Looks for @username or @[User Name] patterns
 */
export function extractMentions(content: string): string[] {
  const mentionRegex = /@\[([^\]]+)\]\(([^)]+)\)/g;
  const mentions: string[] = [];
  let match;

  while ((match = mentionRegex.exec(content)) !== null) {
    mentions.push(match[2]); // Push the user ID
  }

  return [...new Set(mentions)]; // Remove duplicates
}

/**
 * Format mentions in content for display
 */
export function formatMentions(
  content: string,
  users: Map<string, { firstName: string; lastName: string }>
): string {
  return content.replace(
    /@\[([^\]]+)\]\(([^)]+)\)/g,
    (_, name, userId) => {
      const user = users.get(userId);
      return user ? `@${user.firstName} ${user.lastName}` : `@${name}`;
    }
  );
}

export type CreateCommentInput = z.infer<typeof createCommentSchema>;
export type UpdateCommentInput = z.infer<typeof updateCommentSchema>;
export type CommentQuery = z.infer<typeof commentQuerySchema>;
