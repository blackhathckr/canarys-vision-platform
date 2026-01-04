/**
 * Risk Validation Schemas
 *
 * Zod schemas for risk management.
 */

import { z } from 'zod';

/**
 * Risk category enum
 */
export const riskCategorySchema = z.enum([
  'TECHNICAL',
  'OPERATIONAL',
  'FINANCIAL',
  'STRATEGIC',
  'COMPLIANCE',
  'EXTERNAL',
]);

/**
 * Risk probability enum
 */
export const riskProbabilitySchema = z.enum([
  'VERY_LOW',
  'LOW',
  'MEDIUM',
  'HIGH',
  'VERY_HIGH',
]);

/**
 * Risk severity enum (impact)
 */
export const riskSeveritySchema = z.enum([
  'LOW',
  'MEDIUM',
  'HIGH',
  'CRITICAL',
]);

/**
 * Risk status enum
 */
export const riskStatusSchema = z.enum([
  'IDENTIFIED',
  'ASSESSED',
  'MITIGATED',
  'MONITORING',
  'CLOSED',
  'OCCURRED',
]);

/**
 * Create risk schema
 */
export const createRiskSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200),
  description: z.string().min(1, 'Description is required').max(5000),
  category: riskCategorySchema,
  severity: riskSeveritySchema.optional().default('MEDIUM'),
  probability: riskProbabilitySchema.optional().default('MEDIUM'),
  impact: z.string().max(5000).optional().nullable(),
  mitigation: z.string().max(5000).optional().nullable(),
  contingency: z.string().max(5000).optional().nullable(),
  status: riskStatusSchema.optional().default('IDENTIFIED'),
  visionId: z.string(),
  ownerId: z.string().optional().nullable(),
  reviewDate: z.string().optional().nullable(),
});

/**
 * Update risk schema
 */
export const updateRiskSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  description: z.string().min(1).max(5000).optional(),
  category: riskCategorySchema.optional(),
  severity: riskSeveritySchema.optional(),
  probability: riskProbabilitySchema.optional(),
  impact: z.string().max(5000).optional().nullable(),
  mitigation: z.string().max(5000).optional().nullable(),
  contingency: z.string().max(5000).optional().nullable(),
  status: riskStatusSchema.optional(),
  ownerId: z.string().optional().nullable(),
  reviewDate: z.string().optional().nullable(),
});

/**
 * Risk query schema
 */
export const riskQuerySchema = z.object({
  visionId: z.string().optional(),
  category: riskCategorySchema.optional(),
  severity: riskSeveritySchema.optional(),
  probability: riskProbabilitySchema.optional(),
  status: riskStatusSchema.optional(),
  search: z.string().optional(),
  page: z.coerce.number().optional().default(1),
  limit: z.coerce.number().optional().default(20),
});

/**
 * Risk category configuration
 */
export const riskCategoryConfig = {
  TECHNICAL: {
    label: 'Technical',
    color: 'text-blue-600',
    bgColor: 'bg-blue-100',
    borderColor: 'border-blue-600',
  },
  OPERATIONAL: {
    label: 'Operational',
    color: 'text-purple-600',
    bgColor: 'bg-purple-100',
    borderColor: 'border-purple-600',
  },
  FINANCIAL: {
    label: 'Financial',
    color: 'text-green-600',
    bgColor: 'bg-green-100',
    borderColor: 'border-green-600',
  },
  STRATEGIC: {
    label: 'Strategic',
    color: 'text-orange-600',
    bgColor: 'bg-orange-100',
    borderColor: 'border-orange-600',
  },
  COMPLIANCE: {
    label: 'Compliance',
    color: 'text-pink-600',
    bgColor: 'bg-pink-100',
    borderColor: 'border-pink-600',
  },
  EXTERNAL: {
    label: 'External',
    color: 'text-gray-600',
    bgColor: 'bg-gray-100',
    borderColor: 'border-gray-600',
  },
};

/**
 * Risk probability configuration
 */
export const riskProbabilityConfig = {
  VERY_LOW: { label: 'Very Low', value: 1, color: 'text-green-600' },
  LOW: { label: 'Low', value: 2, color: 'text-blue-600' },
  MEDIUM: { label: 'Medium', value: 3, color: 'text-yellow-600' },
  HIGH: { label: 'High', value: 4, color: 'text-orange-600' },
  VERY_HIGH: { label: 'Very High', value: 5, color: 'text-red-600' },
};

/**
 * Risk severity configuration
 */
export const riskSeverityConfig = {
  LOW: { label: 'Low', value: 1, color: 'text-green-600' },
  MEDIUM: { label: 'Medium', value: 2, color: 'text-yellow-600' },
  HIGH: { label: 'High', value: 3, color: 'text-orange-600' },
  CRITICAL: { label: 'Critical', value: 4, color: 'text-red-600' },
};

/**
 * Risk status configuration
 */
export const riskStatusConfig = {
  IDENTIFIED: {
    label: 'Identified',
    color: 'text-gray-700',
    bgColor: 'bg-gray-100',
  },
  ASSESSED: {
    label: 'Assessed',
    color: 'text-blue-700',
    bgColor: 'bg-blue-100',
  },
  MITIGATED: {
    label: 'Mitigated',
    color: 'text-purple-700',
    bgColor: 'bg-purple-100',
  },
  MONITORING: {
    label: 'Monitoring',
    color: 'text-yellow-700',
    bgColor: 'bg-yellow-100',
  },
  CLOSED: {
    label: 'Closed',
    color: 'text-green-700',
    bgColor: 'bg-green-100',
  },
  OCCURRED: {
    label: 'Occurred',
    color: 'text-red-700',
    bgColor: 'bg-red-100',
  },
};

/**
 * Calculate risk score (probability × severity)
 */
export function calculateRiskScore(
  probability: keyof typeof riskProbabilityConfig,
  severity: keyof typeof riskSeverityConfig
): number {
  return (
    riskProbabilityConfig[probability].value *
    riskSeverityConfig[severity].value
  );
}

/**
 * Get risk level based on score
 */
export function getRiskLevel(score: number): {
  level: string;
  color: string;
  bgColor: string;
} {
  if (score >= 15) {
    return { level: 'Extreme', color: 'text-red-700', bgColor: 'bg-red-100' };
  } else if (score >= 10) {
    return { level: 'High', color: 'text-orange-700', bgColor: 'bg-orange-100' };
  } else if (score >= 6) {
    return { level: 'Medium', color: 'text-yellow-700', bgColor: 'bg-yellow-100' };
  } else {
    return { level: 'Low', color: 'text-green-700', bgColor: 'bg-green-100' };
  }
}

export type RiskCategory = z.infer<typeof riskCategorySchema>;
export type RiskProbability = z.infer<typeof riskProbabilitySchema>;
export type RiskSeverity = z.infer<typeof riskSeveritySchema>;
export type RiskStatus = z.infer<typeof riskStatusSchema>;
export type CreateRiskInput = z.infer<typeof createRiskSchema>;
export type UpdateRiskInput = z.infer<typeof updateRiskSchema>;
export type RiskQuery = z.infer<typeof riskQuerySchema>;
