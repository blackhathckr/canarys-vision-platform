'use client';

/**
 * TeamVelocityChart Component
 *
 * Displays team velocity using a horizontal bar chart.
 */

import { useMemo } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  TooltipProps,
} from 'recharts';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface TeamVelocityData {
  teamId: string;
  teamName: string;
  velocity: number;
  completedActivities: number;
  totalActivities: number;
  completionRate: number;
  trend: 'up' | 'down' | 'stable';
}

interface TeamVelocityChartProps {
  data: TeamVelocityData[];
  title?: string;
  description?: string;
  height?: number;
  showTable?: boolean;
  className?: string;
}

function CustomTooltip({
  active,
  payload,
}: TooltipProps<number, string>) {
  if (active && payload && payload.length) {
    const data = payload[0].payload as TeamVelocityData;
    return (
      <div className="rounded-lg border bg-card p-3 shadow-md">
        <p className="text-sm font-medium">{data.teamName}</p>
        <div className="mt-1 space-y-1">
          <p className="text-sm text-muted-foreground">
            Velocity: <span className="font-medium text-foreground">{data.velocity}/week</span>
          </p>
          <p className="text-sm text-muted-foreground">
            Completed: <span className="font-medium text-foreground">{data.completedActivities}/{data.totalActivities}</span>
          </p>
          <p className="text-sm text-muted-foreground">
            Rate: <span className="font-medium text-foreground">{data.completionRate}%</span>
          </p>
        </div>
      </div>
    );
  }
  return null;
}

const getTrendIcon = (trend: 'up' | 'down' | 'stable') => {
  switch (trend) {
    case 'up':
      return <TrendingUp className="h-4 w-4 text-green-600" />;
    case 'down':
      return <TrendingDown className="h-4 w-4 text-red-600" />;
    default:
      return <Minus className="h-4 w-4 text-muted-foreground" />;
  }
};

const getBarColor = (completionRate: number) => {
  if (completionRate >= 80) return 'hsl(142, 76%, 36%)'; // green
  if (completionRate >= 60) return 'hsl(var(--primary))'; // primary
  if (completionRate >= 40) return 'hsl(45, 93%, 47%)'; // amber
  return 'hsl(0, 84%, 60%)'; // red
};

export function TeamVelocityChart({
  data,
  title = 'Team Velocity',
  description,
  height = 300,
  showTable = true,
  className,
}: TeamVelocityChartProps) {
  const chartData = useMemo(() => {
    return data.slice(0, 8).map((team) => ({
      ...team,
      name: team.teamName.length > 15 ? team.teamName.substring(0, 15) + '...' : team.teamName,
    }));
  }, [data]);

  const chartHeight = Math.max(height, chartData.length * 40 + 40);

  return (
    <Card className={cn('@container/card', className)}>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      <CardContent className="px-2 pt-4 sm:px-6 sm:pt-6">
        {chartData.length > 0 ? (
          <>
            <ResponsiveContainer width="100%" height={chartHeight}>
              <BarChart
                data={chartData}
                layout="vertical"
                margin={{
                  top: 10,
                  right: 10,
                  left: 0,
                  bottom: 0,
                }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  className="stroke-muted"
                  horizontal={false}
                />
                <XAxis
                  type="number"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 12 }}
                  className="text-muted-foreground"
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 12 }}
                  width={100}
                  className="text-muted-foreground"
                />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="velocity" radius={[0, 4, 4, 0]} barSize={24}>
                  {chartData.map((entry, index) => (
                    <Cell key={index} fill={getBarColor(entry.completionRate)} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>

            {showTable && data.length > 0 && (
              <div className="mt-4 border-t pt-4">
                <div className="space-y-2">
                  {data.slice(0, 5).map((team) => (
                    <div
                      key={team.teamId}
                      className="flex items-center justify-between text-sm"
                    >
                      <div className="flex items-center gap-2">
                        {getTrendIcon(team.trend)}
                        <span className="font-medium">{team.teamName}</span>
                      </div>
                      <div className="flex items-center gap-4 text-muted-foreground">
                        <span>{team.velocity}/week</span>
                        <span className="w-12 text-right">{team.completionRate}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="flex items-center justify-center h-40 text-muted-foreground">
            No team data available
          </div>
        )}
      </CardContent>
    </Card>
  );
}

/**
 * TeamVelocityChartSkeleton Component
 *
 * Loading skeleton for team velocity chart.
 */
export function TeamVelocityChartSkeleton({
  height = 300,
  className,
}: {
  height?: number;
  className?: string;
}) {
  return (
    <Card className={cn('', className)}>
      <CardHeader>
        <div className="h-5 w-28 bg-muted animate-pulse rounded" />
        <div className="h-4 w-44 bg-muted animate-pulse rounded" />
      </CardHeader>
      <CardContent>
        <div
          className="w-full bg-muted animate-pulse rounded"
          style={{ height }}
        />
        <div className="mt-4 border-t pt-4 space-y-2">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex justify-between">
              <div className="h-4 w-24 bg-muted animate-pulse rounded" />
              <div className="h-4 w-16 bg-muted animate-pulse rounded" />
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
