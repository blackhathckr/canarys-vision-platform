'use client';

/**
 * VisionProgress Component
 *
 * Displays vision progress with a visual progress bar and statistics.
 */

import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';

interface VisionProgressProps {
  progress: number;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  className?: string;
}

export function VisionProgress({
  progress,
  size = 'md',
  showLabel = true,
  className,
}: VisionProgressProps) {
  const roundedProgress = Math.round(progress);

  const getProgressColor = (value: number) => {
    if (value >= 80) return 'bg-green-500';
    if (value >= 50) return 'bg-blue-500';
    if (value >= 25) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  const sizeClasses = {
    sm: 'h-1.5',
    md: 'h-2',
    lg: 'h-3',
  };

  return (
    <div className={cn('space-y-1', className)}>
      {showLabel && (
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Progress</span>
          <span className="font-medium">{roundedProgress}%</span>
        </div>
      )}
      <div className={cn('relative w-full overflow-hidden rounded-full bg-muted', sizeClasses[size])}>
        <div
          className={cn(
            'h-full transition-all duration-500',
            getProgressColor(roundedProgress)
          )}
          style={{ width: `${roundedProgress}%` }}
        />
      </div>
    </div>
  );
}

interface VisionStatsProps {
  stats: {
    totalActivities: number;
    completedActivities: number;
    inProgressActivities: number;
    notStartedActivities: number;
  };
}

export function VisionStats({ stats }: VisionStatsProps) {
  const completionRate = stats.totalActivities > 0
    ? Math.round((stats.completedActivities / stats.totalActivities) * 100)
    : 0;

  return (
    <div className="grid grid-cols-2 gap-4 rounded-lg bg-muted/50 p-4 md:grid-cols-4">
      <div className="text-center">
        <p className="text-2xl font-bold">{stats.totalActivities}</p>
        <p className="text-xs text-muted-foreground">Total Activities</p>
      </div>
      <div className="text-center">
        <p className="text-2xl font-bold text-green-600">{stats.completedActivities}</p>
        <p className="text-xs text-muted-foreground">Completed</p>
      </div>
      <div className="text-center">
        <p className="text-2xl font-bold text-blue-600">{stats.inProgressActivities}</p>
        <p className="text-xs text-muted-foreground">In Progress</p>
      </div>
      <div className="text-center">
        <p className="text-2xl font-bold text-gray-600">{stats.notStartedActivities}</p>
        <p className="text-xs text-muted-foreground">Not Started</p>
      </div>
    </div>
  );
}
