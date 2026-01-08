/**
 * Notification Validation Schemas
 *
 * Zod schemas for notification validation.
 */

import { z } from 'zod';

/**
 * Notification types
 */
export const notificationTypeSchema = z.enum([
  'MENTION',
  'ASSIGNMENT',
  'COMMENT',
  'REVIEW_DUE',
  'MILESTONE_ACHIEVED',
  'RISK_ALERT',
  'CHALLENGE_UPDATE',
  'ACTIVITY_COMPLETED',
  'SYSTEM',
]);

/**
 * Create notification schema (internal use)
 */
export const createNotificationSchema = z.object({
  userId: z.string(),
  type: notificationTypeSchema,
  title: z.string().min(1).max(200),
  message: z.string().min(1).max(1000),
  actionUrl: z.string().optional().nullable(),
  metadata: z.record(z.unknown()).optional().nullable(),
});

/**
 * Notification query schema
 */
export const notificationQuerySchema = z.object({
  unreadOnly: z.coerce.boolean().optional().default(false),
  type: notificationTypeSchema.nullable().optional().transform(val => val ?? undefined),
  dateFrom: z.string().nullable().optional().transform(val => val ? new Date(val) : undefined),
  dateTo: z.string().nullable().optional().transform(val => val ? new Date(val) : undefined),
  page: z.coerce.number().optional().default(1),
  limit: z.coerce.number().optional().default(20),
});

/**
 * Mark notification as read schema
 */
export const markAsReadSchema = z.object({
  notificationIds: z.array(z.string()).optional(),
  markAll: z.boolean().optional().default(false),
});

/**
 * Notification preferences schema
 */
export const notificationPreferencesSchema = z.object({
  emailNotifications: z.boolean().optional(),
  mentionNotifications: z.boolean().optional(),
  assignmentNotifications: z.boolean().optional(),
  commentNotifications: z.boolean().optional(),
  reviewNotifications: z.boolean().optional(),
  systemNotifications: z.boolean().optional(),
});

/**
 * Helper to create notification payloads
 */
export const notificationPayloads = {
  mention: (
    mentionedByName: string,
    entityType: string,
    entityTitle: string,
    actionUrl: string
  ) => ({
    type: 'MENTION' as const,
    title: 'You were mentioned',
    message: `${mentionedByName} mentioned you in a comment on ${entityType}: "${entityTitle}"`,
    actionUrl,
  }),

  assignment: (
    assignedByName: string,
    entityType: string,
    entityTitle: string,
    actionUrl: string
  ) => ({
    type: 'ASSIGNMENT' as const,
    title: 'New assignment',
    message: `${assignedByName} assigned you to ${entityType}: "${entityTitle}"`,
    actionUrl,
  }),

  comment: (
    commenterName: string,
    entityType: string,
    entityTitle: string,
    actionUrl: string
  ) => ({
    type: 'COMMENT' as const,
    title: 'New comment',
    message: `${commenterName} commented on ${entityType}: "${entityTitle}"`,
    actionUrl,
  }),

  activityCompleted: (
    completedByName: string,
    activityTitle: string,
    actionUrl: string
  ) => ({
    type: 'ACTIVITY_COMPLETED' as const,
    title: 'Activity completed',
    message: `${completedByName} completed activity: "${activityTitle}"`,
    actionUrl,
  }),

  challengeUpdate: (
    updatedByName: string,
    challengeTitle: string,
    status: string,
    actionUrl: string
  ) => ({
    type: 'CHALLENGE_UPDATE' as const,
    title: 'Challenge updated',
    message: `${updatedByName} updated challenge "${challengeTitle}" to ${status}`,
    actionUrl,
  }),

  milestoneAchieved: (
    milestoneTitle: string,
    visionTitle: string,
    actionUrl: string
  ) => ({
    type: 'MILESTONE_ACHIEVED' as const,
    title: 'Milestone achieved',
    message: `Milestone "${milestoneTitle}" has been completed in vision "${visionTitle}"`,
    actionUrl,
  }),

  reviewDue: (
    reviewTitle: string,
    dueDate: string,
    actionUrl: string
  ) => ({
    type: 'REVIEW_DUE' as const,
    title: 'Review due soon',
    message: `Review "${reviewTitle}" is due on ${dueDate}`,
    actionUrl,
  }),

  riskAlert: (
    riskTitle: string,
    severity: string,
    actionUrl: string
  ) => ({
    type: 'RISK_ALERT' as const,
    title: 'Risk alert',
    message: `${severity} risk identified: "${riskTitle}"`,
    actionUrl,
  }),
};

export type NotificationType = z.infer<typeof notificationTypeSchema>;
export type CreateNotificationInput = z.infer<typeof createNotificationSchema>;
export type NotificationQuery = z.infer<typeof notificationQuerySchema>;
export type MarkAsReadInput = z.infer<typeof markAsReadSchema>;
export type NotificationPreferences = z.infer<typeof notificationPreferencesSchema>;
