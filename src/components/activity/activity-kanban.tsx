'use client';

/**
 * ActivityKanban Component
 *
 * Displays activities in a Kanban board grouped by status.
 */

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import {
  Plus,
  Loader2,
  MoreHorizontal,
  Eye,
  Edit,
  Trash2,
  User,
  Calendar,
} from 'lucide-react';
import { format } from 'date-fns';

import { PageLoader } from '@/components/ui/page-loader';
import activitiesLottie from '@/assets/lotties/activities.json';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';

import type { ActivityStatus, Priority } from '@/lib/validations/activity';

interface Activity {
  id: string;
  title: string;
  description: string | null;
  status: ActivityStatus;
  priority: Priority;
  progress: number;
  endDate: string | null;
  assignedTo: {
    id: string;
    firstName: string;
    lastName: string;
    avatar: string | null;
  } | null;
  _count: {
    subActivities: number;
    comments: number;
  };
}

interface ActivityKanbanProps {
  visionId?: string;
  teamId?: string;
  milestoneId?: string;
  canEdit?: boolean;
}

const columns: { status: ActivityStatus; title: string; color: string }[] = [
  { status: 'NOT_STARTED', title: 'Not Started', color: 'bg-gray-500' },
  { status: 'IN_PROGRESS', title: 'In Progress', color: 'bg-blue-500' },
  { status: 'ON_HOLD', title: 'On Hold', color: 'bg-yellow-500' },
  { status: 'COMPLETED', title: 'Completed', color: 'bg-green-500' },
];

const priorityColors: Record<Priority, string> = {
  LOW: 'border-l-gray-400',
  MEDIUM: 'border-l-blue-400',
  HIGH: 'border-l-orange-400',
  CRITICAL: 'border-l-red-400',
};

export function ActivityKanban({
  visionId,
  teamId,
  milestoneId,
  canEdit = false,
}: ActivityKanbanProps) {
  const router = useRouter();
  const [activities, setActivities] = useState<Activity[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const fetchActivities = useCallback(async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      params.set('limit', '100');

      if (visionId) params.set('visionId', visionId);
      if (teamId) params.set('teamId', teamId);
      if (milestoneId) params.set('milestoneId', milestoneId);

      const response = await fetch(`/api/activities?${params.toString()}`);

      if (response.ok) {
        const data = await response.json();
        setActivities(data.activities);
      }
    } catch (error) {
      console.error('Error fetching activities:', error);
    } finally {
      setIsLoading(false);
    }
  }, [visionId, teamId, milestoneId]);

  useEffect(() => {
    fetchActivities();
  }, [fetchActivities]);

  const handleStatusChange = async (activityId: string, newStatus: ActivityStatus) => {
    setUpdatingId(activityId);
    try {
      const response = await fetch(`/api/activities/${activityId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!response.ok) {
        throw new Error('Failed to update status');
      }

      // Update local state
      setActivities((prev) =>
        prev.map((a) =>
          a.id === activityId
            ? { ...a, status: newStatus, progress: newStatus === 'COMPLETED' ? 100 : a.progress }
            : a
        )
      );

      toast.success('Status updated');
    } catch (error) {
      toast.error('Failed to update status');
    } finally {
      setUpdatingId(null);
    }
  };

  const getColumnActivities = (status: ActivityStatus) => {
    return activities.filter((a) => a.status === status);
  };

  if (isLoading) {
    return (
      <PageLoader
        lottieData={activitiesLottie}
        text="Loading activities..."
      />
    );
  }

  return (
    <ScrollArea className="w-full pb-4">
      <div className="flex gap-4 min-w-max p-1">
        {columns.map((column) => {
          const columnActivities = getColumnActivities(column.status);

          return (
            <div
              key={column.status}
              className="w-[300px] shrink-0 rounded-lg bg-muted/50 p-3"
            >
              {/* Column Header */}
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className={cn('h-2 w-2 rounded-full', column.color)} />
                  <h3 className="font-semibold text-sm">{column.title}</h3>
                  <Badge variant="secondary" className="h-5 text-xs">
                    {columnActivities.length}
                  </Badge>
                </div>
              </div>

              {/* Column Content */}
              <div className="space-y-2">
                {columnActivities.length === 0 ? (
                  <div className="text-center text-sm text-muted-foreground py-8">
                    No activities
                  </div>
                ) : (
                  columnActivities.map((activity) => (
                    <KanbanCard
                      key={activity.id}
                      activity={activity}
                      canEdit={canEdit}
                      isUpdating={updatingId === activity.id}
                      onStatusChange={handleStatusChange}
                    />
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
      <ScrollBar orientation="horizontal" />
    </ScrollArea>
  );
}

interface KanbanCardProps {
  activity: Activity;
  canEdit: boolean;
  isUpdating: boolean;
  onStatusChange: (id: string, status: ActivityStatus) => void;
}

function KanbanCard({
  activity,
  canEdit,
  isUpdating,
  onStatusChange,
}: KanbanCardProps) {
  const isOverdue =
    activity.endDate &&
    new Date(activity.endDate) < new Date() &&
    activity.status !== 'COMPLETED';

  return (
    <Card
      className={cn(
        'border-l-4 transition-opacity',
        priorityColors[activity.priority],
        isUpdating && 'opacity-50'
      )}
    >
      <CardContent className="p-3">
        <div className="space-y-2">
          {/* Title and Actions */}
          <div className="flex items-start justify-between gap-2">
            <Link
              href={`/activities/${activity.id}`}
              className="font-medium text-sm hover:underline line-clamp-2"
            >
              {activity.title}
            </Link>

            {canEdit && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6 shrink-0"
                    disabled={isUpdating}
                  >
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem asChild>
                    <Link href={`/activities/${activity.id}`}>
                      <Eye className="mr-2 h-4 w-4" />
                      View Details
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href={`/activities/${activity.id}/edit`}>
                      <Edit className="mr-2 h-4 w-4" />
                      Edit
                    </Link>
                  </DropdownMenuItem>
                  {activity.status !== 'NOT_STARTED' && (
                    <DropdownMenuItem
                      onClick={() => onStatusChange(activity.id, 'NOT_STARTED')}
                    >
                      Move to Not Started
                    </DropdownMenuItem>
                  )}
                  {activity.status !== 'IN_PROGRESS' && (
                    <DropdownMenuItem
                      onClick={() => onStatusChange(activity.id, 'IN_PROGRESS')}
                    >
                      Move to In Progress
                    </DropdownMenuItem>
                  )}
                  {activity.status !== 'COMPLETED' && (
                    <DropdownMenuItem
                      onClick={() => onStatusChange(activity.id, 'COMPLETED')}
                    >
                      Mark as Completed
                    </DropdownMenuItem>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>

          {/* Progress */}
          {activity.status !== 'NOT_STARTED' && (
            <div className="space-y-1">
              <Progress value={activity.progress} className="h-1" />
              <span className="text-xs text-muted-foreground">
                {activity.progress}%
              </span>
            </div>
          )}

          {/* Meta */}
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            {activity.endDate && (
              <span
                className={cn(
                  'flex items-center gap-1',
                  isOverdue && 'text-red-600'
                )}
              >
                <Calendar className="h-3 w-3" />
                {format(new Date(activity.endDate), 'MMM d')}
              </span>
            )}

            {activity._count.subActivities > 0 && (
              <span>{activity._count.subActivities} sub</span>
            )}

            {activity._count.comments > 0 && (
              <span>{activity._count.comments} comments</span>
            )}
          </div>

          {/* Assignee */}
          {activity.assignedTo && (
            <div className="flex items-center gap-2 pt-1 border-t">
              <Avatar className="h-5 w-5">
                <AvatarImage src={activity.assignedTo.avatar || undefined} />
                <AvatarFallback className="text-[10px]">
                  {activity.assignedTo.firstName[0]}
                  {activity.assignedTo.lastName[0]}
                </AvatarFallback>
              </Avatar>
              <span className="text-xs text-muted-foreground">
                {activity.assignedTo.firstName}
              </span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
