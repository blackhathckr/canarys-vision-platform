'use client';

/**
 * MilestoneStepper Component
 *
 * A stepper visualization component for milestones showing progress through the vision.
 * Similar to the TimelineStepper used in the roadmap but designed for the milestone detail page.
 */

import Link from 'next/link';
import { CheckCircle2, Circle, Clock, AlertCircle, AlertTriangle } from 'lucide-react';

import { cn } from '@/lib/utils';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

interface Milestone {
  id: string;
  label: string;
  title: string;
  status: string;
  progress: number;
  year: number;
  order: number;
}

interface MilestoneStepperProps {
  milestones: Milestone[];
  currentMilestoneId: string;
  visionId: string;
  className?: string;
}

const statusConfig: Record<string, { icon: React.ReactNode; color: string; bgColor: string; borderColor: string }> = {
  NOT_STARTED: {
    icon: <Circle className="h-5 w-5" />,
    color: 'text-muted-foreground',
    bgColor: 'bg-muted',
    borderColor: 'border-muted-foreground/30',
  },
  IN_PROGRESS: {
    icon: <Clock className="h-5 w-5" />,
    color: 'text-blue-600 dark:text-blue-400',
    bgColor: 'bg-blue-100 dark:bg-blue-900/30',
    borderColor: 'border-blue-500',
  },
  AT_RISK: {
    icon: <AlertTriangle className="h-5 w-5" />,
    color: 'text-yellow-600 dark:text-yellow-400',
    bgColor: 'bg-yellow-100 dark:bg-yellow-900/30',
    borderColor: 'border-yellow-500',
  },
  COMPLETED: {
    icon: <CheckCircle2 className="h-5 w-5" />,
    color: 'text-green-600 dark:text-green-400',
    bgColor: 'bg-green-100 dark:bg-green-900/30',
    borderColor: 'border-green-500',
  },
  DELAYED: {
    icon: <AlertCircle className="h-5 w-5" />,
    color: 'text-red-600 dark:text-red-400',
    bgColor: 'bg-red-100 dark:bg-red-900/30',
    borderColor: 'border-red-500',
  },
};

export function MilestoneStepper({
  milestones,
  currentMilestoneId,
  visionId,
  className,
}: MilestoneStepperProps) {
  // Sort milestones by order
  const sortedMilestones = [...milestones].sort((a, b) => a.order - b.order);

  // Find current milestone index
  const currentIndex = sortedMilestones.findIndex((m) => m.id === currentMilestoneId);

  return (
    <div className={cn('w-full', className)}>
      {/* Stepper Container */}
      <div className="relative">
        {/* Progress Line Background */}
        <div className="absolute top-6 left-0 right-0 h-1 bg-muted rounded-full" />

        {/* Progress Line Filled */}
        {currentIndex >= 0 && (
          <div
            className="absolute top-6 left-0 h-1 bg-gradient-to-r from-green-500 via-blue-500 to-blue-500 rounded-full transition-all duration-500"
            style={{
              width: `${((currentIndex + 0.5) / sortedMilestones.length) * 100}%`,
            }}
          />
        )}

        {/* Steps */}
        <div className="relative flex justify-between">
          {sortedMilestones.map((milestone, index) => {
            const status = statusConfig[milestone.status] || statusConfig.NOT_STARTED;
            const isCurrent = milestone.id === currentMilestoneId;
            const isPast = index < currentIndex || milestone.status === 'COMPLETED';
            const isFuture = index > currentIndex && milestone.status !== 'COMPLETED';

            return (
              <div
                key={milestone.id}
                className="flex flex-col items-center"
                style={{ width: `${100 / sortedMilestones.length}%` }}
              >
                {/* Step Circle */}
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Link
                        href={`/milestones/${milestone.id}`}
                        className={cn(
                          'relative z-10 flex h-12 w-12 items-center justify-center rounded-full border-2 transition-all duration-300',
                          status.bgColor,
                          status.color,
                          isCurrent && 'ring-4 ring-primary/30 scale-110 border-primary',
                          !isCurrent && status.borderColor,
                          'hover:scale-105 hover:shadow-lg'
                        )}
                      >
                        {status.icon}
                        {/* Pulse animation for current */}
                        {isCurrent && (
                          <span className="absolute inset-0 animate-ping rounded-full bg-primary/20" />
                        )}
                      </Link>
                    </TooltipTrigger>
                    <TooltipContent side="bottom" className="max-w-[200px]">
                      <div className="text-center">
                        <p className="font-semibold">{milestone.title}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {milestone.label} • Year {milestone.year}
                        </p>
                        <p className="text-xs mt-1">
                          <span className={status.color}>
                            {milestone.status.replace('_', ' ')}
                          </span>
                          {' • '}
                          {Math.round(milestone.progress)}% complete
                        </p>
                      </div>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>

                {/* Label */}
                <div className={cn(
                  'mt-3 text-center px-1',
                  isCurrent ? 'text-primary font-semibold' : 'text-muted-foreground',
                )}>
                  <p className="text-sm font-medium truncate">{milestone.label}</p>
                  <p className="text-xs truncate">{milestone.year}</p>
                </div>

                {/* Progress indicator below label */}
                <div className="mt-2 w-full max-w-[80px] px-2">
                  <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                    <div
                      className={cn(
                        'h-full rounded-full transition-all duration-500',
                        milestone.status === 'COMPLETED'
                          ? 'bg-green-500'
                          : milestone.status === 'IN_PROGRESS'
                          ? 'bg-blue-500'
                          : milestone.status === 'AT_RISK'
                          ? 'bg-yellow-500'
                          : milestone.status === 'DELAYED'
                          ? 'bg-red-500'
                          : 'bg-muted-foreground/30'
                      )}
                      style={{ width: `${milestone.progress}%` }}
                    />
                  </div>
                  <p className="text-[10px] text-muted-foreground text-center mt-1">
                    {Math.round(milestone.progress)}%
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Legend */}
      <div className="mt-8 flex flex-wrap items-center justify-center gap-4 text-xs text-muted-foreground">
        <div className="flex items-center gap-1.5">
          <div className="h-3 w-3 rounded-full bg-green-500" />
          <span>Completed</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="h-3 w-3 rounded-full bg-blue-500" />
          <span>In Progress</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="h-3 w-3 rounded-full bg-yellow-500" />
          <span>At Risk</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="h-3 w-3 rounded-full bg-red-500" />
          <span>Delayed</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="h-3 w-3 rounded-full bg-muted-foreground/30" />
          <span>Not Started</span>
        </div>
      </div>
    </div>
  );
}
