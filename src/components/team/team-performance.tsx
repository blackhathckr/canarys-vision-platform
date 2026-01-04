'use client';

/**
 * TeamPerformance Component
 *
 * Displays team performance metrics including activity completion,
 * member contributions, and progress statistics.
 */

import { useState, useEffect } from 'react';
import {
  Activity,
  CheckCircle,
  Clock,
  AlertCircle,
  Users,
  TrendingUp,
  TrendingDown,
  Minus,
  BarChart3,
  Loader2,
} from 'lucide-react';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface TeamPerformanceData {
  totalActivities: number;
  completedActivities: number;
  inProgressActivities: number;
  notStartedActivities: number;
  overdue: number;
  completionRate: number;
  trend: 'up' | 'down' | 'stable';
  trendValue: number;
  memberContributions: Array<{
    userId: string;
    firstName: string;
    lastName: string;
    avatar: string | null;
    activitiesCompleted: number;
    activitiesAssigned: number;
  }>;
  recentActivities: Array<{
    id: string;
    title: string;
    status: string;
    completedAt: string | null;
  }>;
}

interface TeamPerformanceProps {
  teamId: string;
}

export function TeamPerformance({ teamId }: TeamPerformanceProps) {
  const [data, setData] = useState<TeamPerformanceData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPerformance = async () => {
      try {
        setIsLoading(true);
        const response = await fetch(`/api/teams/${teamId}/performance`);

        if (!response.ok) {
          throw new Error('Failed to fetch performance data');
        }

        const result = await response.json();
        setData(result);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setIsLoading(false);
      }
    };

    fetchPerformance();
  }, [teamId]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12">
          <AlertCircle className="h-12 w-12 text-destructive/50" />
          <h3 className="mt-4 text-lg font-semibold">Error loading data</h3>
          <p className="mt-2 text-sm text-muted-foreground">{error}</p>
        </CardContent>
      </Card>
    );
  }

  if (!data) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12">
          <BarChart3 className="h-12 w-12 text-muted-foreground/50" />
          <h3 className="mt-4 text-lg font-semibold">No performance data</h3>
          <p className="mt-2 text-sm text-muted-foreground">
            Performance data will appear once activities are assigned.
          </p>
        </CardContent>
      </Card>
    );
  }

  const TrendIcon = data.trend === 'up'
    ? TrendingUp
    : data.trend === 'down'
      ? TrendingDown
      : Minus;

  const trendColor = data.trend === 'up'
    ? 'text-green-600'
    : data.trend === 'down'
      ? 'text-red-600'
      : 'text-muted-foreground';

  return (
    <div className="space-y-6">
      {/* Overview Stats */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="text-2xl font-bold">{data.totalActivities}</p>
                <p className="text-xs text-muted-foreground">Total Activities</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-600" />
              <div>
                <p className="text-2xl font-bold">{data.completedActivities}</p>
                <p className="text-xs text-muted-foreground">Completed</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-blue-600" />
              <div>
                <p className="text-2xl font-bold">{data.inProgressActivities}</p>
                <p className="text-xs text-muted-foreground">In Progress</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-red-600" />
              <div>
                <p className="text-2xl font-bold">{data.overdue}</p>
                <p className="text-xs text-muted-foreground">Overdue</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Completion Rate & Trend */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Completion Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-4xl font-bold">
                  {data.completionRate.toFixed(0)}%
                </span>
                <div className={cn('flex items-center gap-1', trendColor)}>
                  <TrendIcon className="h-4 w-4" />
                  <span className="text-sm font-medium">
                    {data.trend === 'stable'
                      ? 'Stable'
                      : `${data.trendValue}%`}
                  </span>
                </div>
              </div>
              <Progress value={data.completionRate} className="h-2" />
              <p className="text-xs text-muted-foreground">
                {data.completedActivities} of {data.totalActivities} activities completed
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Activity Breakdown</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded-full bg-green-500" />
                  <span className="text-sm">Completed</span>
                </div>
                <span className="text-sm font-medium">
                  {data.completedActivities}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded-full bg-blue-500" />
                  <span className="text-sm">In Progress</span>
                </div>
                <span className="text-sm font-medium">
                  {data.inProgressActivities}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded-full bg-gray-300" />
                  <span className="text-sm">Not Started</span>
                </div>
                <span className="text-sm font-medium">
                  {data.notStartedActivities}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded-full bg-red-500" />
                  <span className="text-sm">Overdue</span>
                </div>
                <span className="text-sm font-medium">{data.overdue}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Member Contributions */}
      {data.memberContributions.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Users className="h-4 w-4" />
              Member Contributions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {data.memberContributions.map((member) => {
                const completionRate = member.activitiesAssigned > 0
                  ? (member.activitiesCompleted / member.activitiesAssigned) * 100
                  : 0;

                return (
                  <div key={member.userId} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Avatar className="h-8 w-8">
                          <AvatarImage src={member.avatar || undefined} />
                          <AvatarFallback>
                            {member.firstName[0]}
                            {member.lastName[0]}
                          </AvatarFallback>
                        </Avatar>
                        <span className="text-sm font-medium">
                          {member.firstName} {member.lastName}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-muted-foreground">
                          {member.activitiesCompleted}/{member.activitiesAssigned}
                        </span>
                        <Badge variant="secondary" className="text-xs">
                          {completionRate.toFixed(0)}%
                        </Badge>
                      </div>
                    </div>
                    <Progress value={completionRate} className="h-1.5" />
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Recent Activities */}
      {data.recentActivities.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {data.recentActivities.map((activity) => (
                <div
                  key={activity.id}
                  className="flex items-center justify-between rounded-lg border p-3"
                >
                  <span className="text-sm font-medium">{activity.title}</span>
                  <Badge
                    variant={
                      activity.status === 'COMPLETED'
                        ? 'default'
                        : activity.status === 'IN_PROGRESS'
                          ? 'secondary'
                          : 'outline'
                    }
                    className={cn(
                      activity.status === 'COMPLETED' && 'bg-green-600'
                    )}
                  >
                    {activity.status.replace('_', ' ')}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
