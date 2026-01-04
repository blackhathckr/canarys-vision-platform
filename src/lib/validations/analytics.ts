/**
 * Analytics Validation Schemas
 *
 * Zod schemas for analytics and dashboard data.
 */

import { z } from 'zod';

/**
 * Date range schema for analytics queries
 */
export const dateRangeSchema = z.object({
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  period: z.enum(['7d', '30d', '90d', '1y', 'all']).optional().default('30d'),
});

/**
 * Overview stats response
 */
export const overviewStatsSchema = z.object({
  totalVisions: z.number(),
  activeVisions: z.number(),
  completedVisions: z.number(),
  totalTeams: z.number(),
  totalMembers: z.number(),
  totalActivities: z.number(),
  completedActivities: z.number(),
  inProgressActivities: z.number(),
  totalChallenges: z.number(),
  openChallenges: z.number(),
  resolvedChallenges: z.number(),
  totalReviews: z.number(),
  pendingReviews: z.number(),
});

/**
 * Progress data point
 */
export const progressDataPointSchema = z.object({
  date: z.string(),
  progress: z.number(),
  target: z.number().optional(),
});

/**
 * Trend data point
 */
export const trendDataPointSchema = z.object({
  period: z.string(),
  completed: z.number(),
  added: z.number(),
  inProgress: z.number().optional(),
});

/**
 * Team velocity data
 */
export const teamVelocitySchema = z.object({
  teamId: z.string(),
  teamName: z.string(),
  completedActivities: z.number(),
  totalActivities: z.number(),
  velocity: z.number(),
  trend: z.enum(['up', 'down', 'stable']),
});

/**
 * Challenge distribution data
 */
export const challengeDistributionSchema = z.object({
  severity: z.string(),
  count: z.number(),
  percentage: z.number(),
});

/**
 * Milestone progress data
 */
export const milestoneProgressSchema = z.object({
  milestoneId: z.string(),
  label: z.string(),
  title: z.string(),
  progress: z.number(),
  status: z.string(),
  activitiesCount: z.number(),
  completedCount: z.number(),
});

/**
 * Activity by status data
 */
export const activityByStatusSchema = z.object({
  status: z.string(),
  count: z.number(),
  percentage: z.number(),
});

/**
 * Recent activity item
 */
export const recentActivitySchema = z.object({
  id: z.string(),
  type: z.enum(['vision', 'activity', 'review', 'challenge', 'team']),
  action: z.enum(['created', 'updated', 'completed', 'deleted']),
  title: z.string(),
  description: z.string().optional(),
  userId: z.string().optional(),
  userName: z.string().optional(),
  timestamp: z.string(),
});

export type DateRange = z.infer<typeof dateRangeSchema>;
export type OverviewStats = z.infer<typeof overviewStatsSchema>;
export type ProgressDataPoint = z.infer<typeof progressDataPointSchema>;
export type TrendDataPoint = z.infer<typeof trendDataPointSchema>;
export type TeamVelocity = z.infer<typeof teamVelocitySchema>;
export type ChallengeDistribution = z.infer<typeof challengeDistributionSchema>;
export type MilestoneProgress = z.infer<typeof milestoneProgressSchema>;
export type ActivityByStatus = z.infer<typeof activityByStatusSchema>;
export type RecentActivity = z.infer<typeof recentActivitySchema>;
