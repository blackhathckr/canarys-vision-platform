'use client';

/**
 * TimelineStepper Component
 *
 * A compact stepper visualization for milestones showing progress through the vision.
 */

import { CheckCircle2, Circle, Clock, AlertCircle } from 'lucide-react';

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
}

interface TimelineStepperProps {
  milestones: Milestone[];
  currentMilestoneId?: string | null;
  onMilestoneClick?: (milestoneId: string) => void;
  size?: 'sm' | 'md' | 'lg';
  showLabels?: boolean;
  className?: string;
}

const statusConfig: Record<string, { icon: React.ReactNode; color: string; bgColor: string }> = {
  NOT_STARTED: {
    icon: <Circle className="h-full w-full" />,
    color: 'text-muted-foreground',
    bgColor: 'bg-muted',
  },
  IN_PROGRESS: {
    icon: <Clock className="h-full w-full" />,
    color: 'text-blue-600',
    bgColor: 'bg-blue-100',
  },
  ON_HOLD: {
    icon: <AlertCircle className="h-full w-full" />,
    color: 'text-yellow-600',
    bgColor: 'bg-yellow-100',
  },
  COMPLETED: {
    icon: <CheckCircle2 className="h-full w-full" />,
    color: 'text-green-600',
    bgColor: 'bg-green-100',
  },
  CANCELLED: {
    icon: <AlertCircle className="h-full w-full" />,
    color: 'text-red-600',
    bgColor: 'bg-red-100',
  },
};

const sizeConfig = {
  sm: {
    step: 'h-6 w-6',
    icon: 'h-3 w-3',
    line: 'h-0.5',
    text: 'text-xs',
  },
  md: {
    step: 'h-8 w-8',
    icon: 'h-4 w-4',
    line: 'h-0.5',
    text: 'text-sm',
  },
  lg: {
    step: 'h-10 w-10',
    icon: 'h-5 w-5',
    line: 'h-1',
    text: 'text-base',
  },
};

export function TimelineStepper({
  milestones,
  currentMilestoneId,
  onMilestoneClick,
  size = 'md',
  showLabels = true,
  className,
}: TimelineStepperProps) {
  const sizes = sizeConfig[size];

  // Sort milestones by order/year
  const sortedMilestones = [...milestones].sort((a, b) => a.year - b.year);

  // Find the index of the current step (first non-completed)
  const currentIndex = sortedMilestones.findIndex(
    (m) => m.status !== 'COMPLETED' && m.status !== 'CANCELLED'
  );

  return (
    <div className={cn('w-full', className)}>
      <div className="flex items-center justify-between">
        {sortedMilestones.map((milestone, index) => {
          const status = statusConfig[milestone.status] || statusConfig.NOT_STARTED;
          const isActive = currentMilestoneId === milestone.id;
          const isPast = index < currentIndex || milestone.status === 'COMPLETED';
          const isCurrent = index === currentIndex;

          return (
            <div key={milestone.id} className="flex flex-1 items-center">
              {/* Step */}
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      onClick={() => onMilestoneClick?.(milestone.id)}
                      className={cn(
                        'relative flex items-center justify-center rounded-full transition-all duration-200',
                        sizes.step,
                        status.bgColor,
                        status.color,
                        isActive && 'ring-2 ring-primary ring-offset-2',
                        isCurrent && 'scale-110',
                        onMilestoneClick && 'cursor-pointer hover:scale-110'
                      )}
                    >
                      <span className={sizes.icon}>{status.icon}</span>
                      {/* Pulse animation for current step */}
                      {isCurrent && (
                        <span className="absolute inset-0 animate-ping rounded-full bg-blue-400 opacity-25" />
                      )}
                    </button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <div className="text-center">
                      <p className="font-semibold">{milestone.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {milestone.label} • Year {milestone.year}
                      </p>
                      <p className="text-xs">
                        {milestone.status.replace('_', ' ')} • {milestone.progress}%
                      </p>
                    </div>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>

              {/* Connecting Line */}
              {index < sortedMilestones.length - 1 && (
                <div className={cn('flex-1 mx-1', sizes.line)}>
                  <div
                    className={cn(
                      'h-full rounded-full transition-all duration-500',
                      isPast ? 'bg-green-500' : 'bg-muted'
                    )}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Labels */}
      {showLabels && (
        <div className="mt-2 flex justify-between">
          {sortedMilestones.map((milestone) => (
            <div
              key={milestone.id}
              className={cn(
                'flex-1 text-center',
                sizes.text,
                currentMilestoneId === milestone.id
                  ? 'font-semibold text-primary'
                  : 'text-muted-foreground'
              )}
            >
              <p className="truncate px-1">{milestone.label}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * TimelineStepperCompact
 *
 * A more compact inline version of the stepper.
 */
export function TimelineStepperCompact({
  milestones,
  className,
}: {
  milestones: Milestone[];
  className?: string;
}) {
  const completed = milestones.filter((m) => m.status === 'COMPLETED').length;
  const total = milestones.length;
  const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;

  return (
    <div className={cn('flex items-center gap-2', className)}>
      {/* Mini step indicators */}
      <div className="flex items-center gap-1">
        {milestones.slice(0, 5).map((milestone) => {
          const status = statusConfig[milestone.status] || statusConfig.NOT_STARTED;
          return (
            <div
              key={milestone.id}
              className={cn(
                'h-2 w-2 rounded-full',
                milestone.status === 'COMPLETED'
                  ? 'bg-green-500'
                  : milestone.status === 'IN_PROGRESS'
                  ? 'bg-blue-500'
                  : 'bg-muted'
              )}
            />
          );
        })}
        {milestones.length > 5 && (
          <span className="text-xs text-muted-foreground">+{milestones.length - 5}</span>
        )}
      </div>

      {/* Progress text */}
      <span className="text-xs text-muted-foreground">
        {completed}/{total} ({percentage}%)
      </span>
    </div>
  );
}
