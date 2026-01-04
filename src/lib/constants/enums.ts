/**
 * Enum Constants and Display Information
 *
 * Centralized constants for all enums used in the application.
 */

import {
  VisionStatus,
  MilestoneStatus,
  ActivityStatus,
  Priority,
  ReviewStatus,
  ChallengeStatus,
  Severity,
  RiskStatus,
  RiskProbability,
  RiskCategory,
  FeatureStatus,
} from '@prisma/client';

// ============================================================================
// VISION STATUS
// ============================================================================

export const VISION_STATUS_INFO: Record<
  VisionStatus,
  { label: string; color: string; icon: string }
> = {
  [VisionStatus.DRAFT]: {
    label: 'Draft',
    color: 'bg-gray-100 text-gray-800',
    icon: 'FileEdit',
  },
  [VisionStatus.ACTIVE]: {
    label: 'Active',
    color: 'bg-green-100 text-green-800',
    icon: 'CheckCircle',
  },
  [VisionStatus.ON_HOLD]: {
    label: 'On Hold',
    color: 'bg-yellow-100 text-yellow-800',
    icon: 'Pause',
  },
  [VisionStatus.COMPLETED]: {
    label: 'Completed',
    color: 'bg-blue-100 text-blue-800',
    icon: 'CheckCheck',
  },
  [VisionStatus.ARCHIVED]: {
    label: 'Archived',
    color: 'bg-slate-100 text-slate-800',
    icon: 'Archive',
  },
};

// ============================================================================
// MILESTONE STATUS
// ============================================================================

export const MILESTONE_STATUS_INFO: Record<
  MilestoneStatus,
  { label: string; color: string; icon: string }
> = {
  [MilestoneStatus.NOT_STARTED]: {
    label: 'Not Started',
    color: 'bg-gray-100 text-gray-800',
    icon: 'Circle',
  },
  [MilestoneStatus.IN_PROGRESS]: {
    label: 'In Progress',
    color: 'bg-blue-100 text-blue-800',
    icon: 'Clock',
  },
  [MilestoneStatus.AT_RISK]: {
    label: 'At Risk',
    color: 'bg-red-100 text-red-800',
    icon: 'AlertTriangle',
  },
  [MilestoneStatus.COMPLETED]: {
    label: 'Completed',
    color: 'bg-green-100 text-green-800',
    icon: 'CheckCircle',
  },
  [MilestoneStatus.DELAYED]: {
    label: 'Delayed',
    color: 'bg-orange-100 text-orange-800',
    icon: 'Clock',
  },
};

// ============================================================================
// ACTIVITY STATUS
// ============================================================================

export const ACTIVITY_STATUS_INFO: Record<
  ActivityStatus,
  { label: string; color: string; icon: string }
> = {
  [ActivityStatus.NOT_STARTED]: {
    label: 'Not Started',
    color: 'bg-gray-100 text-gray-800',
    icon: 'Circle',
  },
  [ActivityStatus.IN_PROGRESS]: {
    label: 'In Progress',
    color: 'bg-blue-100 text-blue-800',
    icon: 'Loader',
  },
  [ActivityStatus.ON_HOLD]: {
    label: 'On Hold',
    color: 'bg-yellow-100 text-yellow-800',
    icon: 'Pause',
  },
  [ActivityStatus.COMPLETED]: {
    label: 'Completed',
    color: 'bg-green-100 text-green-800',
    icon: 'CheckCircle',
  },
  [ActivityStatus.CANCELLED]: {
    label: 'Cancelled',
    color: 'bg-red-100 text-red-800',
    icon: 'XCircle',
  },
};

// ============================================================================
// PRIORITY
// ============================================================================

export const PRIORITY_INFO: Record<
  Priority,
  { label: string; color: string; icon: string }
> = {
  [Priority.LOW]: {
    label: 'Low',
    color: 'bg-slate-100 text-slate-800',
    icon: 'ArrowDown',
  },
  [Priority.MEDIUM]: {
    label: 'Medium',
    color: 'bg-blue-100 text-blue-800',
    icon: 'Minus',
  },
  [Priority.HIGH]: {
    label: 'High',
    color: 'bg-orange-100 text-orange-800',
    icon: 'ArrowUp',
  },
  [Priority.CRITICAL]: {
    label: 'Critical',
    color: 'bg-red-100 text-red-800',
    icon: 'AlertCircle',
  },
};

// ============================================================================
// REVIEW STATUS
// ============================================================================

export const REVIEW_STATUS_INFO: Record<
  ReviewStatus,
  { label: string; color: string; icon: string }
> = {
  [ReviewStatus.DRAFT]: {
    label: 'Draft',
    color: 'bg-gray-100 text-gray-800',
    icon: 'FileEdit',
  },
  [ReviewStatus.IN_REVIEW]: {
    label: 'In Review',
    color: 'bg-yellow-100 text-yellow-800',
    icon: 'Eye',
  },
  [ReviewStatus.APPROVED]: {
    label: 'Approved',
    color: 'bg-green-100 text-green-800',
    icon: 'CheckCircle',
  },
  [ReviewStatus.PUBLISHED]: {
    label: 'Published',
    color: 'bg-blue-100 text-blue-800',
    icon: 'Send',
  },
};

// ============================================================================
// FEATURE STATUS
// ============================================================================

export const FEATURE_STATUS_INFO: Record<
  FeatureStatus,
  { label: string; color: string; icon: string }
> = {
  [FeatureStatus.PLANNED]: {
    label: 'Planned',
    color: 'bg-gray-100 text-gray-800',
    icon: 'Calendar',
  },
  [FeatureStatus.IN_DEVELOPMENT]: {
    label: 'In Development',
    color: 'bg-blue-100 text-blue-800',
    icon: 'Code',
  },
  [FeatureStatus.COMPLETED]: {
    label: 'Completed',
    color: 'bg-green-100 text-green-800',
    icon: 'CheckCircle',
  },
  [FeatureStatus.DEFERRED]: {
    label: 'Deferred',
    color: 'bg-orange-100 text-orange-800',
    icon: 'Clock',
  },
};

// ============================================================================
// CHALLENGE STATUS
// ============================================================================

export const CHALLENGE_STATUS_INFO: Record<
  ChallengeStatus,
  { label: string; color: string; icon: string }
> = {
  [ChallengeStatus.OPEN]: {
    label: 'Open',
    color: 'bg-red-100 text-red-800',
    icon: 'AlertCircle',
  },
  [ChallengeStatus.IN_PROGRESS]: {
    label: 'In Progress',
    color: 'bg-yellow-100 text-yellow-800',
    icon: 'Loader',
  },
  [ChallengeStatus.RESOLVED]: {
    label: 'Resolved',
    color: 'bg-green-100 text-green-800',
    icon: 'CheckCircle',
  },
  [ChallengeStatus.CLOSED]: {
    label: 'Closed',
    color: 'bg-blue-100 text-blue-800',
    icon: 'XCircle',
  },
  [ChallengeStatus.DEFERRED]: {
    label: 'Deferred',
    color: 'bg-orange-100 text-orange-800',
    icon: 'Clock',
  },
};

// ============================================================================
// SEVERITY
// ============================================================================

export const SEVERITY_INFO: Record<
  Severity,
  { label: string; color: string; icon: string }
> = {
  [Severity.LOW]: {
    label: 'Low',
    color: 'bg-green-100 text-green-800',
    icon: 'Info',
  },
  [Severity.MEDIUM]: {
    label: 'Medium',
    color: 'bg-yellow-100 text-yellow-800',
    icon: 'AlertTriangle',
  },
  [Severity.HIGH]: {
    label: 'High',
    color: 'bg-orange-100 text-orange-800',
    icon: 'AlertCircle',
  },
  [Severity.CRITICAL]: {
    label: 'Critical',
    color: 'bg-red-100 text-red-800',
    icon: 'AlertOctagon',
  },
};

// ============================================================================
// RISK STATUS
// ============================================================================

export const RISK_STATUS_INFO: Record<
  RiskStatus,
  { label: string; color: string; icon: string }
> = {
  [RiskStatus.IDENTIFIED]: {
    label: 'Identified',
    color: 'bg-gray-100 text-gray-800',
    icon: 'Eye',
  },
  [RiskStatus.ASSESSED]: {
    label: 'Assessed',
    color: 'bg-blue-100 text-blue-800',
    icon: 'Search',
  },
  [RiskStatus.MITIGATED]: {
    label: 'Mitigated',
    color: 'bg-green-100 text-green-800',
    icon: 'Shield',
  },
  [RiskStatus.MONITORING]: {
    label: 'Monitoring',
    color: 'bg-yellow-100 text-yellow-800',
    icon: 'Activity',
  },
  [RiskStatus.CLOSED]: {
    label: 'Closed',
    color: 'bg-slate-100 text-slate-800',
    icon: 'CheckCircle',
  },
  [RiskStatus.OCCURRED]: {
    label: 'Occurred',
    color: 'bg-red-100 text-red-800',
    icon: 'AlertCircle',
  },
};

// ============================================================================
// RISK PROBABILITY
// ============================================================================

export const RISK_PROBABILITY_INFO: Record<
  RiskProbability,
  { label: string; value: number }
> = {
  [RiskProbability.VERY_LOW]: { label: 'Very Low', value: 1 },
  [RiskProbability.LOW]: { label: 'Low', value: 2 },
  [RiskProbability.MEDIUM]: { label: 'Medium', value: 3 },
  [RiskProbability.HIGH]: { label: 'High', value: 4 },
  [RiskProbability.VERY_HIGH]: { label: 'Very High', value: 5 },
};

// ============================================================================
// RISK CATEGORY
// ============================================================================

export const RISK_CATEGORY_INFO: Record<
  RiskCategory,
  { label: string; color: string; icon: string }
> = {
  [RiskCategory.TECHNICAL]: {
    label: 'Technical',
    color: 'bg-blue-100 text-blue-800',
    icon: 'Cpu',
  },
  [RiskCategory.OPERATIONAL]: {
    label: 'Operational',
    color: 'bg-purple-100 text-purple-800',
    icon: 'Settings',
  },
  [RiskCategory.FINANCIAL]: {
    label: 'Financial',
    color: 'bg-green-100 text-green-800',
    icon: 'DollarSign',
  },
  [RiskCategory.STRATEGIC]: {
    label: 'Strategic',
    color: 'bg-indigo-100 text-indigo-800',
    icon: 'Target',
  },
  [RiskCategory.COMPLIANCE]: {
    label: 'Compliance',
    color: 'bg-orange-100 text-orange-800',
    icon: 'FileCheck',
  },
  [RiskCategory.EXTERNAL]: {
    label: 'External',
    color: 'bg-cyan-100 text-cyan-800',
    icon: 'Globe',
  },
};

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

export function getStatusInfo<T extends string>(
  status: T,
  infoMap: Record<T, { label: string; color: string; icon: string }>
) {
  return infoMap[status] || { label: status, color: '', icon: '' };
}
