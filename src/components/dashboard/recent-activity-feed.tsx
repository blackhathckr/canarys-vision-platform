'use client';

/**
 * RecentActivityFeed Component
 *
 * Displays a feed of recent activities across the platform.
 */

import Link from 'next/link';
import { formatDistanceToNow } from 'date-fns';
import {
  Eye,
  CheckCircle2,
  PlusCircle,
  Edit,
  AlertTriangle,
  FileText,
  Users,
  Activity,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface ActivityItem {
  id: string;
  type: 'vision' | 'activity' | 'review' | 'challenge' | 'team';
  action: 'created' | 'updated' | 'completed' | 'deleted';
  title: string;
  description?: string;
  userId?: string;
  userName?: string;
  timestamp: string;
  metadata?: Record<string, unknown>;
}

interface RecentActivityFeedProps {
  activities: ActivityItem[];
  title?: string;
  description?: string;
  showViewAll?: boolean;
  maxItems?: number;
  className?: string;
}

const typeIcons = {
  vision: Eye,
  activity: Activity,
  review: FileText,
  challenge: AlertTriangle,
  team: Users,
};

const typeColors = {
  vision: 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400',
  activity: 'bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400',
  review: 'bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400',
  challenge: 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400',
  team: 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400',
};

const actionIcons = {
  created: PlusCircle,
  updated: Edit,
  completed: CheckCircle2,
  deleted: AlertTriangle,
};

const actionColors = {
  created: 'text-green-600',
  updated: 'text-blue-600',
  completed: 'text-emerald-600',
  deleted: 'text-red-600',
};

function getItemLink(item: ActivityItem): string {
  switch (item.type) {
    case 'vision':
      return `/visions/${item.id}`;
    case 'activity':
      return `/activities/${item.id}`;
    case 'review':
      return `/reviews/${item.id}`;
    case 'challenge':
      return `/challenges/${item.id}`;
    case 'team':
      return `/teams/${item.id}`;
    default:
      return '#';
  }
}

export function RecentActivityFeed({
  activities,
  title = 'Recent Activity',
  description,
  showViewAll = true,
  maxItems = 10,
  className,
}: RecentActivityFeedProps) {
  const displayedActivities = activities.slice(0, maxItems);

  return (
    <Card className={cn('', className)}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0">
        <div>
          <CardTitle>{title}</CardTitle>
          {description && <CardDescription>{description}</CardDescription>}
        </div>
        {showViewAll && activities.length > maxItems && (
          <Link
            href="/activities"
            className="text-sm text-primary hover:underline"
          >
            View all
          </Link>
        )}
      </CardHeader>
      <CardContent>
        {displayedActivities.length > 0 ? (
          <div className="space-y-4">
            {displayedActivities.map((item) => {
              const TypeIcon = typeIcons[item.type];
              const ActionIcon = actionIcons[item.action];

              return (
                <div
                  key={`${item.type}-${item.id}-${item.timestamp}`}
                  className="flex items-start gap-3"
                >
                  <div
                    className={cn(
                      'flex h-8 w-8 shrink-0 items-center justify-center rounded-full',
                      typeColors[item.type]
                    )}
                  >
                    <TypeIcon className="h-4 w-4" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <Link
                        href={getItemLink(item)}
                        className="font-medium truncate hover:underline"
                      >
                        {item.title}
                      </Link>
                      <Badge variant="outline" className="shrink-0 text-xs">
                        {item.type}
                      </Badge>
                    </div>

                    <div className="flex items-center gap-2 mt-1 text-sm text-muted-foreground">
                      <ActionIcon
                        className={cn('h-3 w-3', actionColors[item.action])}
                      />
                      <span className="capitalize">{item.action}</span>
                      {item.userName && (
                        <>
                          <span>by</span>
                          <span className="font-medium">{item.userName}</span>
                        </>
                      )}
                      <span>
                        {formatDistanceToNow(new Date(item.timestamp), {
                          addSuffix: true,
                        })}
                      </span>
                    </div>

                    {item.description && (
                      <p className="text-sm text-muted-foreground mt-1 line-clamp-1">
                        {item.description}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="flex items-center justify-center h-40 text-muted-foreground">
            No recent activity
          </div>
        )}
      </CardContent>
    </Card>
  );
}

/**
 * RecentActivityFeedSkeleton Component
 *
 * Loading skeleton for recent activity feed.
 */
export function RecentActivityFeedSkeleton({
  itemCount = 5,
  className,
}: {
  itemCount?: number;
  className?: string;
}) {
  return (
    <Card className={cn('', className)}>
      <CardHeader>
        <div className="h-5 w-28 bg-muted animate-pulse rounded" />
        <div className="h-4 w-44 bg-muted animate-pulse rounded" />
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {Array.from({ length: itemCount }).map((_, i) => (
            <div key={i} className="flex items-start gap-3">
              <div className="h-8 w-8 bg-muted animate-pulse rounded-full" />
              <div className="flex-1 space-y-2">
                <div className="h-4 w-3/4 bg-muted animate-pulse rounded" />
                <div className="h-3 w-1/2 bg-muted animate-pulse rounded" />
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
