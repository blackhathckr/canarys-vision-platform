'use client';

/**
 * RoadmapVertical Component
 *
 * Vertical timeline view of the roadmap using reui Stepper.
 */

import { useMemo } from 'react';
import { Flag, Target, Check, LoaderCircle, FileText } from 'lucide-react';

import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import {
  Stepper,
  StepperIndicator,
  StepperItem,
  StepperNav,
  StepperSeparator,
  StepperTitle,
  StepperDescription,
  StepperTrigger,
} from '@/components/ui/stepper';
import { MilestoneCard } from './milestone-card';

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

interface Milestone {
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
}

interface TimelineYear {
  year: number;
  label: string;
  milestones: Milestone[];
  hasActivities: boolean;
}

interface Vision {
  id: string;
  title: string;
  description: string | null;
  startYear: number;
  endYear: number;
  status: string;
  progress: number;
}

interface RoadmapVerticalProps {
  timeline: TimelineYear[];
  milestones: Milestone[];
  vision: Vision;
  showActivities: boolean;
  selectedMilestoneId: string | null;
  onMilestoneClick: (milestoneId: string) => void;
  canEdit?: boolean;
}

export function RoadmapVertical({
  timeline,
  milestones,
  vision,
  showActivities,
  selectedMilestoneId,
  onMilestoneClick,
  canEdit = false,
}: RoadmapVerticalProps) {
  // Sort milestones by year and order
  const sortedMilestones = useMemo(() => {
    return [...milestones].sort((a, b) => {
      if (a.year !== b.year) return a.year - b.year;
      return a.order - b.order;
    });
  }, [milestones]);

  // Calculate current step based on milestones status (offset by 1 for start marker)
  const currentStep = useMemo(() => {
    const inProgressIndex = sortedMilestones.findIndex(m => m.status === 'IN_PROGRESS');
    if (inProgressIndex !== -1) return inProgressIndex + 2;

    const lastCompletedIndex = sortedMilestones.reduce((acc, m, i) =>
      m.status === 'COMPLETED' ? i : acc, -1
    );
    return lastCompletedIndex + 3;
  }, [sortedMilestones]);

  // Find selected milestone index for stepper value
  const selectedIndex = useMemo(() => {
    if (!selectedMilestoneId) return currentStep;
    const idx = sortedMilestones.findIndex(m => m.id === selectedMilestoneId);
    return idx !== -1 ? idx + 2 : currentStep;
  }, [selectedMilestoneId, sortedMilestones, currentStep]);

  const handleStepChange = (step: number) => {
    if (step === 1 || step === sortedMilestones.length + 2) return;
    const milestone = sortedMilestones[step - 2];
    if (milestone) {
      onMilestoneClick(milestone.id);
    }
  };

  const allCompleted = sortedMilestones.length > 0 &&
    sortedMilestones.every(m => m.status === 'COMPLETED');

  if (milestones.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border border-dashed p-12 text-muted-foreground">
        <Target className="h-12 w-12 mb-4 opacity-50" />
        <p className="text-lg font-medium">No milestones yet</p>
        <p className="text-sm">Create milestones to build your roadmap</p>
      </div>
    );
  }

  const totalSteps = sortedMilestones.length + 2;

  return (
    <div className="relative space-y-8">
      <div className="flex gap-8">
        {/* Stepper Column */}
        <div className="flex-shrink-0">
          <Stepper
            value={selectedIndex}
            onValueChange={handleStepChange}
            orientation="vertical"
            indicators={{
              completed: <Check className="size-4" />,
              loading: <LoaderCircle className="size-4 animate-spin" />,
            }}
            className="flex flex-col gap-0"
          >
            <StepperNav className="gap-0">
              {/* Step 1: Start Marker */}
              <StepperItem
                step={1}
                completed={true}
                className="relative items-start not-last:flex-1"
              >
                <StepperTrigger className="items-start pb-8 gap-4 cursor-default">
                  <StepperIndicator className="size-10 bg-primary border-primary text-primary-foreground">
                    <Flag className="size-5" />
                  </StepperIndicator>
                  <div className="flex flex-col items-start gap-1 text-left pt-1">
                    <div className="text-[10px] font-semibold uppercase text-muted-foreground">
                      Start
                    </div>
                    <StepperTitle className="text-sm font-semibold">
                      Vision Start
                    </StepperTitle>
                    <StepperDescription className="text-xs">
                      Year {vision.startYear}
                    </StepperDescription>
                  </div>
                </StepperTrigger>
                <StepperSeparator className="absolute inset-y-0 top-12 left-5 -order-1 m-0 w-0.5 h-[calc(100%-3rem)] -translate-x-1/2 bg-green-500" />
              </StepperItem>

              {/* Milestone Steps */}
              {sortedMilestones.map((milestone, index) => {
                const isCompleted = milestone.status === 'COMPLETED';
                const isInProgress = milestone.status === 'IN_PROGRESS';
                const isSelected = selectedMilestoneId === milestone.id;

                return (
                  <StepperItem
                    key={milestone.id}
                    step={index + 2}
                    completed={isCompleted}
                    loading={isInProgress}
                    className="relative items-start not-last:flex-1"
                  >
                    <StepperTrigger className="items-start pb-8 last:pb-0 gap-4">
                      <StepperIndicator
                        className={cn(
                          'size-10 border-2 transition-all',
                          isCompleted && 'bg-green-500 border-green-500 text-white',
                          isInProgress && 'bg-primary border-primary text-primary-foreground',
                          !isCompleted && !isInProgress && 'bg-muted border-muted-foreground/30 text-muted-foreground',
                          isSelected && 'ring-2 ring-primary ring-offset-2'
                        )}
                      >
                        {isCompleted ? (
                          <Check className="size-5" />
                        ) : isInProgress ? (
                          <LoaderCircle className="size-5 animate-spin" />
                        ) : (
                          <FileText className="size-5 opacity-50" />
                        )}
                      </StepperIndicator>

                      <div className="flex flex-col items-start gap-1 text-left pt-1">
                        <div className="text-[10px] font-semibold uppercase text-muted-foreground">
                          {milestone.label} - {milestone.year}
                        </div>
                        <StepperTitle
                          className={cn(
                            'text-sm font-semibold',
                            !isCompleted && !isInProgress && 'text-muted-foreground'
                          )}
                        >
                          {milestone.title}
                        </StepperTitle>
                        {milestone.description && (
                          <StepperDescription className="text-xs line-clamp-2 max-w-[250px]">
                            {milestone.description}
                          </StepperDescription>
                        )}
                        <div className="mt-1">
                          {isCompleted && (
                            <Badge variant="secondary" className="bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 text-xs">
                              Completed
                            </Badge>
                          )}
                          {isInProgress && (
                            <Badge variant="secondary" className="bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 text-xs">
                              In Progress
                            </Badge>
                          )}
                          {!isCompleted && !isInProgress && (
                            <Badge variant="secondary" className="text-xs text-muted-foreground">
                              Pending
                            </Badge>
                          )}
                        </div>
                      </div>
                    </StepperTrigger>

                    <StepperSeparator
                      className={cn(
                        'absolute inset-y-0 top-12 left-5 -order-1 m-0 w-0.5 h-[calc(100%-3rem)] -translate-x-1/2',
                        isCompleted && 'bg-green-500'
                      )}
                    />
                  </StepperItem>
                );
              })}

              {/* End Marker */}
              <StepperItem
                step={totalSteps}
                completed={allCompleted}
                className="relative items-start"
              >
                <StepperTrigger className="items-start gap-4 cursor-default">
                  <StepperIndicator
                    className={cn(
                      'size-10 border-2',
                      allCompleted
                        ? 'bg-green-500 border-green-500 text-white'
                        : 'bg-muted border-muted-foreground/30 text-muted-foreground'
                    )}
                  >
                    <Target className="size-5" />
                  </StepperIndicator>
                  <div className="flex flex-col items-start gap-1 text-left pt-1">
                    <div className="text-[10px] font-semibold uppercase text-muted-foreground">
                      Goal
                    </div>
                    <StepperTitle className={cn(
                      'text-sm font-semibold',
                      !allCompleted && 'text-muted-foreground'
                    )}>
                      Vision Complete
                    </StepperTitle>
                    <StepperDescription className="text-xs">
                      Year {vision.endYear}
                    </StepperDescription>
                  </div>
                </StepperTrigger>
              </StepperItem>
            </StepperNav>
          </Stepper>
        </div>

        {/* Selected Milestone Detail Panel */}
        <div className="flex-1 min-w-0">
          {selectedMilestoneId ? (
            sortedMilestones
              .filter((m) => m.id === selectedMilestoneId)
              .map((milestone) => (
                <MilestoneCard
                  key={milestone.id}
                  milestone={milestone}
                  showActivities={showActivities}
                  isSelected={true}
                  onClick={() => {}}
                  canEdit={canEdit}
                />
              ))
          ) : (
            <Card className="h-full min-h-[300px] flex items-center justify-center border-dashed">
              <CardContent className="text-center text-muted-foreground">
                <Target className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p className="text-sm">Select a milestone to view details</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Overall Vision Progress */}
      <Card className="mt-8">
        <CardContent className="py-4">
          <div className="flex items-center justify-between mb-2">
            <span className="font-medium">Overall Vision Progress</span>
            <span className="text-2xl font-bold">{vision.progress}%</span>
          </div>
          <Progress value={vision.progress} className="h-4" />
          <div className="mt-3 flex items-center justify-between text-sm text-muted-foreground">
            <span>{vision.startYear}</span>
            <span>
              {milestones.filter((m) => m.status === 'COMPLETED').length} of{' '}
              {milestones.length} milestones completed
            </span>
            <span>{vision.endYear}</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
