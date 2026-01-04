'use client';

/**
 * ChallengeDistributionChart Component
 *
 * Displays challenge distribution by severity using a donut chart.
 */

import { useMemo } from 'react';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend,
  TooltipProps,
} from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface ChallengeDistributionData {
  severity: string;
  count: number;
  percentage: number;
}

interface ChallengeDistributionChartProps {
  data: ChallengeDistributionData[];
  title?: string;
  description?: string;
  height?: number;
  showLegend?: boolean;
  className?: string;
}

const SEVERITY_COLORS: Record<string, string> = {
  LOW: '#22c55e',
  MEDIUM: '#f59e0b',
  HIGH: '#f97316',
  CRITICAL: '#ef4444',
};

function CustomTooltip({
  active,
  payload,
}: TooltipProps<number, string>) {
  if (active && payload && payload.length) {
    const data = payload[0].payload as ChallengeDistributionData;
    return (
      <div className="rounded-lg border bg-card p-3 shadow-md">
        <p className="text-sm font-medium">{data.severity}</p>
        <p className="text-sm text-muted-foreground">
          Count: <span className="font-medium text-foreground">{data.count}</span>
        </p>
        <p className="text-sm text-muted-foreground">
          Percentage: <span className="font-medium text-foreground">{data.percentage}%</span>
        </p>
      </div>
    );
  }
  return null;
}

export function ChallengeDistributionChart({
  data,
  title = 'Challenge Distribution',
  description,
  height = 300,
  showLegend = true,
  className,
}: ChallengeDistributionChartProps) {
  const chartData = useMemo(() => {
    return data.filter((d) => d.count > 0);
  }, [data]);

  const total = useMemo(() => {
    return data.reduce((sum, d) => sum + d.count, 0);
  }, [data]);

  return (
    <Card className={cn('@container/card', className)}>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      <CardContent className="px-2 pt-4 sm:px-6 sm:pt-6">
        {chartData.length > 0 ? (
          <ResponsiveContainer width="100%" height={height}>
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                paddingAngle={2}
                dataKey="count"
              >
                {chartData.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={SEVERITY_COLORS[entry.severity] || '#6b7280'}
                  />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              {showLegend && (
                <Legend
                  verticalAlign="bottom"
                  formatter={(value) => (
                    <span className="text-sm text-muted-foreground">{value}</span>
                  )}
                />
              )}
            </PieChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex items-center justify-center h-40 text-muted-foreground">
            No challenges recorded
          </div>
        )}

        {/* Summary Stats */}
        <div className="mt-4 grid grid-cols-2 gap-4 border-t pt-4">
          {data.map((item) => (
            <div key={item.severity} className="flex items-center gap-2">
              <div
                className="h-3 w-3 rounded-full"
                style={{ backgroundColor: SEVERITY_COLORS[item.severity] }}
              />
              <div className="text-sm">
                <span className="text-muted-foreground">{item.severity}: </span>
                <span className="font-medium">{item.count}</span>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-2 text-center text-sm text-muted-foreground">
          Total: {total} challenges
        </div>
      </CardContent>
    </Card>
  );
}

/**
 * ChallengeDistributionChartSkeleton Component
 *
 * Loading skeleton for challenge distribution chart.
 */
export function ChallengeDistributionChartSkeleton({
  height = 300,
  className,
}: {
  height?: number;
  className?: string;
}) {
  return (
    <Card className={cn('', className)}>
      <CardHeader>
        <div className="h-5 w-36 bg-muted animate-pulse rounded" />
        <div className="h-4 w-48 bg-muted animate-pulse rounded" />
      </CardHeader>
      <CardContent>
        <div
          className="w-full bg-muted animate-pulse rounded-full mx-auto"
          style={{ height: height - 50, width: height - 50 }}
        />
        <div className="mt-4 grid grid-cols-2 gap-4 border-t pt-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-4 w-20 bg-muted animate-pulse rounded" />
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
