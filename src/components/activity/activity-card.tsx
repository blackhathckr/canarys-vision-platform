'use client';

/**
 * ActivityCard Component
 *
 * Displays an activity in a card format with status, priority, and quick actions.
 */

import Link from 'next/link';
import { format } from 'date-fns';
import {
  Calendar,
  Clock,
  User,
  Users,
  GitBranch,
  MessageSquare,
  Paperclip,
  ChevronRight,
  AlertCircle,
} from 'lucide-react';

import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';

import type { ActivityStatus, Priority } from '@/lib/validations/activity';

interface ActivityCardProps {
  activity: {
    id: string;
    title: string;
    description: string | null;
    status: ActivityStatus;
    priority: Priority;
    progress: number;
    startDate: string | null;
    endDate: string | null;
    parentId: string | null;
    vision?: {
      id: string;
      title: string;
    } | null;
    milestone?: {
      id: string;
      title: string;
      label: string;
    } | null;
    team?: {
      id: string;
      name: string;
      color: string | null;
    } | null;
    assignedTo?: {
      id: string;
      firstName: string;
      lastName: string;
      avatar: string | null;
    } | null;
    _count?: {
      subActivities: number;
      comments: number;
      attachments: number;
      blockedBy: number;
      blocking: number;
    };
  };
  variant?: 'default' | 'compact';
  showVision?: boolean;
}

const statusConfig: Record<ActivityStatus, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  NOT_STARTED: { label: 'Not Started', variant: 'outline' },
  IN_PROGRESS: { label: 'In Progress', variant: 'default' },
  ON_HOLD: { label: 'On Hold', variant: 'secondary' },
  COMPLETED: { label: 'Completed', variant: 'default' },
  CANCELLED: { label: 'Cancelled', variant: 'destructive' },
};

const priorityConfig: Record<Priority, { label: string; color: string }> = {
  LOW: { label: 'Low', color: 'text-emerald-700 bg-emerald-100 dark:text-emerald-400 dark:bg-emerald-950' },
  MEDIUM: { label: 'Medium', color: 'text-primary bg-primary/10' },
  HIGH: { label: 'High', color: 'text-amber-700 bg-amber-100 dark:text-amber-400 dark:bg-amber-950' },
  CRITICAL: { label: 'Critical', color: 'text-red-700 bg-red-100 dark:text-red-400 dark:bg-red-950' },
};

export function ActivityCard({
  activity,
  variant = 'default',
  showVision = true,
}: ActivityCardProps) {
  const statusCfg = statusConfig[activity.status];
  const priorityCfg = priorityConfig[activity.priority];
  const isOverdue =
    activity.endDate &&
    new Date(activity.endDate) < new Date() &&
    activity.status !== 'COMPLETED' &&
    activity.status !== 'CANCELLED';

  if (variant === 'compact') {
    return (
      <Link href={`/activities/${activity.id}`}>
        <div className="flex items-center gap-3 rounded-lg border p-3 hover:bg-muted/50 transition-colors">
          {/* Priority indicator */}
          <div
            className={cn(
              'h-2 w-2 shrink-0 rounded-full',
              activity.priority === 'CRITICAL' && 'bg-red-500',
              activity.priority === 'HIGH' && 'bg-orange-500',
              activity.priority === 'MEDIUM' && 'bg-blue-500',
              activity.priority === 'LOW' && 'bg-gray-400'
            )}
          />

          {/* Title and assignee */}
          <div className="flex-1 min-w-0">
            <p className="font-medium truncate">{activity.title}</p>
            {activity.assignedTo && (
              <p className="text-xs text-muted-foreground">
                {activity.assignedTo.firstName} {activity.assignedTo.lastName}
              </p>
            )}
          </div>

          {/* Status badge */}
          <Badge
            variant={statusCfg.variant}
            className={cn(
              'shrink-0',
              activity.status === 'COMPLETED' && 'bg-green-600'
            )}
          >
            {statusCfg.label}
          </Badge>

          <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
        </div>
      </Link>
    );
  }

  return (
    <Card className={cn('hover:shadow-md transition-shadow', isOverdue && 'border-red-300')}>
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-2">
          <div className="space-y-1 flex-1 min-w-0">
            <Link
              href={`/activities/${activity.id}`}
              className="font-semibold hover:underline line-clamp-1"
            >
              {activity.title}
            </Link>
            {showVision && activity.vision && (
              <p className="text-xs text-muted-foreground">
                {activity.vision.title}
                {activity.milestone && ` • ${activity.milestone.label}`}
              </p>
            )}
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <Badge variant={statusCfg.variant} className={cn(activity.status === 'COMPLETED' && 'bg-green-600')}>
              {statusCfg.label}
            </Badge>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Description */}
        {activity.description && (
          <p className="text-sm text-muted-foreground line-clamp-2">
            {activity.description}
          </p>
        )}

        {/* Progress */}
        <div className="space-y-1">
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground">Progress</span>
            <span className="font-medium">{activity.progress}%</span>
          </div>
          <Progress value={activity.progress} className="h-1.5" />
        </div>

        {/* Meta info */}
        <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
          {/* Priority */}
          <span className={cn('px-2 py-0.5 rounded-full font-medium', priorityCfg.color)}>
            {priorityCfg.label}
          </span>

          {/* Dates */}
          {activity.endDate && (
            <span className={cn('flex items-center gap-1', isOverdue && 'text-red-600')}>
              <Calendar className="h-3 w-3" />
              {format(new Date(activity.endDate), 'MMM d')}
              {isOverdue && <AlertCircle className="h-3 w-3" />}
            </span>
          )}

          {/* Team */}
          {activity.team && (
            <span className="flex items-center gap-1">
              <Users className="h-3 w-3" />
              {activity.team.name}
            </span>
          )}

          {/* Sub-activities */}
          {activity._count && activity._count.subActivities > 0 && (
            <span className="flex items-center gap-1">
              <GitBranch className="h-3 w-3" />
              {activity._count.subActivities}
            </span>
          )}

          {/* Comments */}
          {activity._count && activity._count.comments > 0 && (
            <span className="flex items-center gap-1">
              <MessageSquare className="h-3 w-3" />
              {activity._count.comments}
            </span>
          )}

          {/* Attachments */}
          {activity._count && activity._count.attachments > 0 && (
            <span className="flex items-center gap-1">
              <Paperclip className="h-3 w-3" />
              {activity._count.attachments}
            </span>
          )}
        </div>

        {/* Assignee */}
        {activity.assignedTo && (
          <div className="flex items-center gap-2 pt-2 border-t">
            <Avatar className="h-6 w-6">
              <AvatarImage src={activity.assignedTo.avatar || undefined} />
              <AvatarFallback className="text-xs">
                {activity.assignedTo.firstName[0]}
                {activity.assignedTo.lastName[0]}
              </AvatarFallback>
            </Avatar>
            <span className="text-sm">
              {activity.assignedTo.firstName} {activity.assignedTo.lastName}
            </span>
          </div>
        )}

        {/* Sub-activity indicator */}
        {activity.parentId && (
          <div className="flex items-center gap-1 text-xs text-muted-foreground pt-2 border-t">
            <GitBranch className="h-3 w-3" />
            <span>Sub-activity</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
