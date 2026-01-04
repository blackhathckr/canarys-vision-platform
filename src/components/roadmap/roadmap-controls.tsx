'use client';

/**
 * RoadmapControls Component
 *
 * Control bar for the roadmap view with view mode switching and filters.
 */

import { LayoutList, LayoutGrid, Activity, Target, CheckCircle2, Clock } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

export type ViewMode = 'horizontal' | 'vertical';

interface RoadmapStats {
  totalMilestones: number;
  completedMilestones: number;
  inProgressMilestones: number;
  totalActivities: number;
  yearSpan: number;
}

interface RoadmapControlsProps {
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  showActivities: boolean;
  onShowActivitiesChange: (show: boolean) => void;
  stats: RoadmapStats;
}

export function RoadmapControls({
  viewMode,
  onViewModeChange,
  showActivities,
  onShowActivitiesChange,
  stats,
}: RoadmapControlsProps) {
  const completionRate = stats.totalMilestones > 0
    ? Math.round((stats.completedMilestones / stats.totalMilestones) * 100)
    : 0;

  return (
    <Card>
      <CardContent className="py-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          {/* View Mode Toggle */}
          <div className="flex items-center gap-2">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant={viewMode === 'horizontal' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => onViewModeChange('horizontal')}
                  >
                    <LayoutGrid className="mr-2 h-4 w-4" />
                    Horizontal
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>View timeline horizontally by year</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>

            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant={viewMode === 'vertical' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => onViewModeChange('vertical')}
                  >
                    <LayoutList className="mr-2 h-4 w-4" />
                    Vertical
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>View timeline vertically as a list</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>

          {/* Activity Toggle */}
          <div className="flex items-center space-x-2">
            <Switch
              id="show-activities"
              checked={showActivities}
              onCheckedChange={onShowActivitiesChange}
            />
            <Label htmlFor="show-activities" className="flex items-center gap-1.5">
              <Activity className="h-4 w-4" />
              Show Activities
            </Label>
          </div>

          {/* Stats Summary */}
          <div className="flex items-center gap-4 text-sm">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <div className="flex items-center gap-1.5">
                    <Target className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium">{stats.totalMilestones}</span>
                    <span className="text-muted-foreground">milestones</span>
                  </div>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Total milestones in this vision</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>

            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-green-600" />
                    <span className="font-medium">{completionRate}%</span>
                    <span className="text-muted-foreground">complete</span>
                  </div>
                </TooltipTrigger>
                <TooltipContent>
                  <p>{stats.completedMilestones} of {stats.totalMilestones} milestones completed</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>

            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <div className="flex items-center gap-1.5">
                    <Clock className="h-4 w-4 text-blue-600" />
                    <span className="font-medium">{stats.yearSpan}</span>
                    <span className="text-muted-foreground">year{stats.yearSpan !== 1 ? 's' : ''}</span>
                  </div>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Vision spans {stats.yearSpan} year{stats.yearSpan !== 1 ? 's' : ''}</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
