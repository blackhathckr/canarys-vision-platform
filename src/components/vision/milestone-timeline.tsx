'use client';

/**
 * MilestoneTimeline Component
 *
 * Displays milestones in a timeline format with progress and status.
 * Supports horizontal and vertical layout modes.
 */

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { format } from 'date-fns';
import { toast } from 'sonner';
import {
  Calendar,
  CheckCircle2,
  Clock,
  AlertTriangle,
  XCircle,
  Pause,
  Edit,
  Activity,
  ChevronDown,
  ChevronUp,
  Loader2,
  Flag,
  Target,
  Check,
  LoaderCircle,
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Stepper,
  StepperIndicator,
  StepperItem,
  StepperNav,
  StepperSeparator,
  StepperTitle,
  StepperDescription as StepperDesc,
  StepperTrigger,
} from '@/components/ui/stepper';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { cn } from '@/lib/utils';

import type { MilestoneStatus } from '@/lib/validations/vision';

interface Milestone {
  id: string;
  year: number;
  label: string;
  title: string;
  description: string | null;
  targetDate: string | null;
  status: MilestoneStatus;
  progress: number;
  order: number;
  _count: {
    activities: number;
  };
}

interface MilestoneTimelineProps {
  visionId: string;
  milestones: Milestone[];
  canEdit: boolean;
}

const statusConfig: Record<
  MilestoneStatus,
  { label: string; icon: React.ElementType; color: string; bgColor: string }
> = {
  NOT_STARTED: {
    label: 'Not Started',
    icon: Clock,
    color: 'text-gray-500',
    bgColor: 'bg-gray-100 dark:bg-gray-800',
  },
  IN_PROGRESS: {
    label: 'In Progress',
    icon: Activity,
    color: 'text-blue-500',
    bgColor: 'bg-blue-100 dark:bg-blue-900',
  },
  AT_RISK: {
    label: 'At Risk',
    icon: AlertTriangle,
    color: 'text-yellow-500',
    bgColor: 'bg-yellow-100 dark:bg-yellow-900',
  },
  COMPLETED: {
    label: 'Completed',
    icon: CheckCircle2,
    color: 'text-green-500',
    bgColor: 'bg-green-100 dark:bg-green-900',
  },
  DELAYED: {
    label: 'Delayed',
    icon: XCircle,
    color: 'text-red-500',
    bgColor: 'bg-red-100 dark:bg-red-900',
  },
};

export function MilestoneTimeline({
  visionId,
  milestones,
  canEdit,
}: MilestoneTimelineProps) {
  const router = useRouter();
  const [editingMilestone, setEditingMilestone] = useState<Milestone | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [expandedMilestone, setExpandedMilestone] = useState<string | null>(null);

  const handleUpdate = async () => {
    if (!editingMilestone) return;

    setIsLoading(true);
    try {
      const response = await fetch(`/api/milestones/${editingMilestone.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: editingMilestone.title,
          description: editingMilestone.description,
          status: editingMilestone.status,
          progress: editingMilestone.progress,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to update milestone');
      }

      toast.success('Milestone updated');
      setEditingMilestone(null);
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Failed to update milestone'
      );
    } finally {
      setIsLoading(false);
    }
  };

  if (milestones.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12">
          <div className="rounded-full bg-muted p-4">
            <Calendar className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="mt-4 text-lg font-semibold">No milestones</h3>
          <p className="mt-2 text-sm text-muted-foreground text-center max-w-sm">
            Milestones are auto-generated based on the vision&apos;s year span.
          </p>
        </CardContent>
      </Card>
    );
  }

  // Sort milestones by year and order
  const sortedMilestones = useMemo(() => {
    return [...milestones].sort((a, b) => {
      if (a.year !== b.year) return a.year - b.year;
      return a.order - b.order;
    });
  }, [milestones]);

  // Calculate current step based on milestones status
  const currentStep = useMemo(() => {
    const inProgressIndex = sortedMilestones.findIndex(m => m.status === 'IN_PROGRESS');
    if (inProgressIndex !== -1) return inProgressIndex + 2;

    const lastCompletedIndex = sortedMilestones.reduce((acc, m, i) =>
      m.status === 'COMPLETED' ? i : acc, -1
    );
    return lastCompletedIndex + 3;
  }, [sortedMilestones]);

  const allCompleted = sortedMilestones.length > 0 &&
    sortedMilestones.every(m => m.status === 'COMPLETED');

  const startYear = sortedMilestones.length > 0 ? sortedMilestones[0].year : new Date().getFullYear();
  const endYear = sortedMilestones.length > 0 ? sortedMilestones[sortedMilestones.length - 1].year : new Date().getFullYear();
  const totalSteps = sortedMilestones.length + 2;

  return (
    <div className="space-y-6">
      {/* Horizontal Timeline Overview with Stepper */}
      <Card>
        <CardHeader className="pb-4">
          <CardTitle className="text-lg">Timeline Overview</CardTitle>
          <CardDescription>
            Track progress across all milestones
          </CardDescription>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <Stepper
            value={currentStep}
            orientation="horizontal"
            indicators={{
              completed: <Check className="size-4" />,
              loading: <LoaderCircle className="size-4 animate-spin" />,
            }}
          >
            <StepperNav className="flex items-start min-w-max gap-0">
              {/* Start Marker */}
              <StepperItem
                step={1}
                completed={true}
                className="relative flex flex-col items-center w-24 shrink-0"
              >
                <StepperTrigger className="flex flex-col items-center gap-2 cursor-default">
                  <StepperIndicator className="size-10 bg-primary border-primary text-primary-foreground">
                    <Flag className="size-5" />
                  </StepperIndicator>
                  <div className="flex flex-col items-center text-center">
                    <div className="text-[10px] font-semibold uppercase text-muted-foreground">
                      Start
                    </div>
                    <StepperTitle className="text-xs font-semibold">
                      {startYear}
                    </StepperTitle>
                  </div>
                </StepperTrigger>
                <StepperSeparator className="absolute left-[calc(50%+1.25rem)] top-5 h-0.5 w-14 bg-green-500" />
              </StepperItem>

              {/* Milestone Steps */}
              {sortedMilestones.map((milestone, index) => {
                const isCompleted = milestone.status === 'COMPLETED';
                const isInProgress = milestone.status === 'IN_PROGRESS';
                const isAtRisk = milestone.status === 'AT_RISK';
                const isDelayed = milestone.status === 'DELAYED';
                const isLast = index === sortedMilestones.length - 1;

                return (
                  <StepperItem
                    key={milestone.id}
                    step={index + 2}
                    completed={isCompleted}
                    loading={isInProgress}
                    className="relative flex flex-col items-center w-24 shrink-0"
                  >
                    <StepperTrigger className="flex flex-col items-center gap-2 cursor-default">
                      <StepperIndicator
                        className={cn(
                          'size-10 border-2 transition-all',
                          isCompleted && 'bg-green-500 border-green-500 text-white',
                          isInProgress && 'bg-blue-500 border-blue-500 text-white',
                          isAtRisk && 'bg-yellow-500 border-yellow-500 text-white',
                          isDelayed && 'bg-red-500 border-red-500 text-white',
                          !isCompleted && !isInProgress && !isAtRisk && !isDelayed && 'bg-muted border-muted-foreground/30 text-muted-foreground'
                        )}
                      >
                        {isCompleted ? (
                          <Check className="size-5" />
                        ) : isInProgress ? (
                          <LoaderCircle className="size-5 animate-spin" />
                        ) : isAtRisk ? (
                          <AlertTriangle className="size-5" />
                        ) : isDelayed ? (
                          <XCircle className="size-5" />
                        ) : (
                          <Clock className="size-5 opacity-50" />
                        )}
                      </StepperIndicator>
                      <div className="flex flex-col items-center text-center">
                        <div className="text-[10px] font-semibold uppercase text-muted-foreground">
                          {milestone.label}
                        </div>
                        <StepperTitle className={cn(
                          'text-xs font-semibold',
                          !isCompleted && !isInProgress && 'text-muted-foreground'
                        )}>
                          {milestone.year}
                        </StepperTitle>
                        <div className="text-[10px] font-medium mt-0.5">
                          {Math.round(milestone.progress)}%
                        </div>
                      </div>
                    </StepperTrigger>
                    <StepperSeparator
                      className={cn(
                        'absolute left-[calc(50%+1.25rem)] top-5 h-0.5 w-14',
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
                className="relative flex flex-col items-center w-24 shrink-0"
              >
                <StepperTrigger className="flex flex-col items-center gap-2 cursor-default">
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
                  <div className="flex flex-col items-center text-center">
                    <div className="text-[10px] font-semibold uppercase text-muted-foreground">
                      Goal
                    </div>
                    <StepperTitle className={cn(
                      'text-xs font-semibold',
                      !allCompleted && 'text-muted-foreground'
                    )}>
                      {endYear}
                    </StepperTitle>
                  </div>
                </StepperTrigger>
              </StepperItem>
            </StepperNav>
          </Stepper>
        </CardContent>
      </Card>

      {/* Detailed Milestone Cards */}
      <div className="space-y-4">
        {milestones.map((milestone) => {
          const config = statusConfig[milestone.status];
          const StatusIcon = config.icon;
          const isExpanded = expandedMilestone === milestone.id;

          return (
            <Collapsible
              key={milestone.id}
              open={isExpanded}
              onOpenChange={() =>
                setExpandedMilestone(isExpanded ? null : milestone.id)
              }
            >
              <Card>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {/* Year Badge */}
                      <div className="flex h-12 w-12 flex-col items-center justify-center rounded-lg bg-primary/10">
                        <span className="text-xs font-medium text-primary">
                          {milestone.label}
                        </span>
                        <span className="text-sm font-bold text-primary">
                          {milestone.year}
                        </span>
                      </div>

                      <div>
                        <CardTitle className="text-lg">
                          {milestone.title}
                        </CardTitle>
                        {milestone.targetDate && (
                          <CardDescription className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            Target:{' '}
                            {format(new Date(milestone.targetDate), 'MMM d, yyyy')}
                          </CardDescription>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {/* Status Badge */}
                      <Badge variant="secondary" className={config.bgColor}>
                        <StatusIcon
                          className={cn('mr-1 h-3 w-3', config.color)}
                        />
                        {config.label}
                      </Badge>

                      {/* Edit Button */}
                      {canEdit && (
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={(e) => {
                            e.stopPropagation();
                            setEditingMilestone(milestone);
                          }}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                      )}

                      {/* Expand Button */}
                      <CollapsibleTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          {isExpanded ? (
                            <ChevronUp className="h-4 w-4" />
                          ) : (
                            <ChevronDown className="h-4 w-4" />
                          )}
                        </Button>
                      </CollapsibleTrigger>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="mt-3">
                    <div className="flex items-center justify-between text-sm mb-1">
                      <span className="text-muted-foreground">Progress</span>
                      <span className="font-medium">
                        {Math.round(milestone.progress)}%
                      </span>
                    </div>
                    <Progress value={milestone.progress} className="h-2" />
                  </div>
                </CardHeader>

                <CollapsibleContent>
                  <CardContent className="pt-0">
                    <div className="space-y-4">
                      {/* Description */}
                      {milestone.description && (
                        <p className="text-sm text-muted-foreground">
                          {milestone.description}
                        </p>
                      )}

                      {/* Stats */}
                      <div className="flex items-center gap-4 text-sm">
                        <span className="flex items-center gap-1 text-muted-foreground">
                          <Activity className="h-4 w-4" />
                          {milestone._count.activities} activities
                        </span>
                      </div>

                      {/* Placeholder for activities */}
                      {milestone._count.activities === 0 && (
                        <div className="rounded-lg border border-dashed p-4 text-center">
                          <p className="text-sm text-muted-foreground">
                            No activities assigned to this milestone yet.
                          </p>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </CollapsibleContent>
              </Card>
            </Collapsible>
          );
        })}
      </div>

      {/* Edit Dialog */}
      <Dialog
        open={!!editingMilestone}
        onOpenChange={() => setEditingMilestone(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Milestone</DialogTitle>
            <DialogDescription>
              Update milestone details and progress.
            </DialogDescription>
          </DialogHeader>
          {editingMilestone && (
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="milestone-title">Title</Label>
                <Input
                  id="milestone-title"
                  value={editingMilestone.title}
                  onChange={(e) =>
                    setEditingMilestone({
                      ...editingMilestone,
                      title: e.target.value,
                    })
                  }
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="milestone-description">Description</Label>
                <Textarea
                  id="milestone-description"
                  value={editingMilestone.description || ''}
                  onChange={(e) =>
                    setEditingMilestone({
                      ...editingMilestone,
                      description: e.target.value,
                    })
                  }
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="milestone-status">Status</Label>
                <Select
                  value={editingMilestone.status}
                  onValueChange={(value) =>
                    setEditingMilestone({
                      ...editingMilestone,
                      status: value as MilestoneStatus,
                    })
                  }
                >
                  <SelectTrigger id="milestone-status">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(statusConfig).map(([status, config]) => (
                      <SelectItem key={status} value={status}>
                        {config.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="milestone-progress">
                  Progress ({editingMilestone.progress}%)
                </Label>
                <Input
                  id="milestone-progress"
                  type="range"
                  min="0"
                  max="100"
                  value={editingMilestone.progress}
                  onChange={(e) =>
                    setEditingMilestone({
                      ...editingMilestone,
                      progress: parseInt(e.target.value, 10),
                    })
                  }
                  className="w-full"
                />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setEditingMilestone(null)}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button onClick={handleUpdate} disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
