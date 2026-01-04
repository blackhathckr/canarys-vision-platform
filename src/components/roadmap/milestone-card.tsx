'use client';

/**
 * MilestoneCard Component
 *
 * Card display for a milestone in the roadmap view.
 */

import { format } from 'date-fns';
import {
  Target,
  Calendar,
  Users,
  CheckCircle2,
  Clock,
  AlertCircle,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';

interface Activity {
  id: string;
  title: string;
  status: string;
  priority: string;
  progress: number;
  startDate: string | null;
  endDate: string | null;
  assignedTo: {
    id: string;
    firstName: string;
    lastName: string;
    avatar: string | null;
  } | null;
  team: {
    id: string;
    name: string;
    color: string | null;
  } | null;
}

interface MilestoneStats {
  totalActivities: number;
  completedActivities: number;
  inProgressActivities: number;
  notStartedActivities: number;
  calculatedProgress: number;
}

interface MilestoneCardProps {
  milestone: {
    id: string;
    year: number;
    label: string;
    title: string;
    description: string | null;
    targetDate: string | null;
    status: string;
    progress: number;
    order: number;
    activities: Activity[];
    stats: MilestoneStats;
    _count: {
      activities: number;
      reviews: number;
    };
  };
  showActivities: boolean;
  isSelected: boolean;
  onClick: () => void;
  canEdit?: boolean;
  compact?: boolean;
}

const statusConfig: Record<
  string,
  { label: string; color: string; icon: React.ReactNode }
> = {
  NOT_STARTED: {
    label: 'Not Started',
    color: 'bg-slate-500',
    icon: <Clock className="h-3 w-3" />,
  },
  IN_PROGRESS: {
    label: 'In Progress',
    color: 'bg-blue-500',
    icon: <Clock className="h-3 w-3" />,
  },
  ON_HOLD: {
    label: 'On Hold',
    color: 'bg-yellow-500',
    icon: <AlertCircle className="h-3 w-3" />,
  },
  COMPLETED: {
    label: 'Completed',
    color: 'bg-green-500',
    icon: <CheckCircle2 className="h-3 w-3" />,
  },
  CANCELLED: {
    label: 'Cancelled',
    color: 'bg-red-500',
    icon: <AlertCircle className="h-3 w-3" />,
  },
};

const priorityColors: Record<string, string> = {
  LOW: 'border-l-slate-400',
  MEDIUM: 'border-l-yellow-400',
  HIGH: 'border-l-orange-500',
  CRITICAL: 'border-l-red-500',
};

export function MilestoneCard({
  milestone,
  showActivities,
  isSelected,
  onClick,
  canEdit = false,
  compact = false,
}: MilestoneCardProps) {
  const status = statusConfig[milestone.status] || statusConfig.NOT_STARTED;
  const progress = milestone.stats.calculatedProgress || milestone.progress;

  return (
    <Card
      className={cn(
        'cursor-pointer transition-all duration-200 hover:shadow-md',
        isSelected && 'ring-2 ring-primary',
        compact ? 'w-64' : 'w-full'
      )}
      onClick={onClick}
    >
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2">
            <div
              className={cn(
                'flex h-8 w-8 items-center justify-center rounded-full text-white text-sm font-medium',
                status.color
              )}
            >
              {milestone.label}
            </div>
            <div>
              <h4 className="font-semibold leading-tight">{milestone.title}</h4>
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <Target className="h-3 w-3" />
                Year {milestone.year}
              </div>
            </div>
          </div>
          <Badge
            variant="secondary"
            className={cn(
              'text-xs',
              milestone.status === 'COMPLETED' && 'bg-green-100 text-green-700',
              milestone.status === 'IN_PROGRESS' && 'bg-blue-100 text-blue-700',
              milestone.status === 'ON_HOLD' && 'bg-yellow-100 text-yellow-700'
            )}
          >
            {status.icon}
            <span className="ml-1">{status.label}</span>
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        {/* Description */}
        {milestone.description && !compact && (
          <p className="text-sm text-muted-foreground line-clamp-2">
            {milestone.description}
          </p>
        )}

        {/* Target Date */}
        {milestone.targetDate && (
          <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <Calendar className="h-3.5 w-3.5" />
            <span>Target: {format(new Date(milestone.targetDate), 'MMM d, yyyy')}</span>
          </div>
        )}

        {/* Progress */}
        <div className="space-y-1">
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground">Progress</span>
            <span className="font-medium">{progress}%</span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>

        {/* Activity Stats */}
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <CheckCircle2 className="h-3 w-3 text-green-500" />
            {milestone.stats.completedActivities}
          </span>
          <span className="flex items-center gap-1">
            <Clock className="h-3 w-3 text-blue-500" />
            {milestone.stats.inProgressActivities}
          </span>
          <span className="flex items-center gap-1">
            <AlertCircle className="h-3 w-3 text-slate-400" />
            {milestone.stats.notStartedActivities}
          </span>
        </div>

        {/* Activities List */}
        {showActivities && milestone.activities.length > 0 && (
          <Collapsible defaultOpen={isSelected}>
            <CollapsibleTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="w-full justify-between px-0 hover:bg-transparent"
                onClick={(e) => e.stopPropagation()}
              >
                <span className="text-xs text-muted-foreground">
                  {milestone._count.activities} Activities
                </span>
                <ChevronDown className="h-4 w-4 transition-transform ui-expanded:rotate-180" />
              </Button>
            </CollapsibleTrigger>
            <CollapsibleContent className="space-y-2 pt-2">
              {milestone.activities.slice(0, 5).map((activity) => (
                <ActivityItem key={activity.id} activity={activity} />
              ))}
              {milestone.activities.length > 5 && (
                <p className="text-xs text-muted-foreground text-center">
                  +{milestone.activities.length - 5} more activities
                </p>
              )}
            </CollapsibleContent>
          </Collapsible>
        )}
      </CardContent>
    </Card>
  );
}

function ActivityItem({ activity }: { activity: Activity }) {
  const status = statusConfig[activity.status] || statusConfig.NOT_STARTED;

  return (
    <div
      className={cn(
        'rounded-md border border-l-4 bg-muted/30 p-2',
        priorityColors[activity.priority] || 'border-l-slate-400'
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium truncate">{activity.title}</p>
          <div className="flex items-center gap-2 mt-1">
            <Badge variant="outline" className="text-xs h-5">
              {status.icon}
              <span className="ml-1">{status.label}</span>
            </Badge>
            {activity.team && (
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: activity.team.color || '#6B7280' }}
                title={activity.team.name}
              />
            )}
          </div>
        </div>
        {activity.assignedTo && (
          <Avatar className="h-6 w-6">
            <AvatarImage src={activity.assignedTo.avatar || undefined} />
            <AvatarFallback className="text-[10px]">
              {activity.assignedTo.firstName[0]}
              {activity.assignedTo.lastName[0]}
            </AvatarFallback>
          </Avatar>
        )}
      </div>
      <Progress value={activity.progress} className="h-1 mt-2" />
    </div>
  );
}
