'use client';

/**
 * MilestoneTimeline Component
 *
 * Displays milestones in a timeline format with progress and status.
 * Supports horizontal and vertical layout modes.
 */

import { useState } from 'react';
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

  return (
    <div className="space-y-6">
      {/* Horizontal Timeline Overview */}
      <Card>
        <CardHeader className="pb-4">
          <CardTitle className="text-lg">Timeline Overview</CardTitle>
          <CardDescription>
            Track progress across all milestones
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="relative">
            {/* Timeline Line */}
            <div className="absolute left-0 right-0 top-4 h-1 bg-muted" />

            {/* Milestone Dots */}
            <div className="relative flex justify-between">
              {milestones.map((milestone) => {
                const config = statusConfig[milestone.status];
                const StatusIcon = config.icon;

                return (
                  <div
                    key={milestone.id}
                    className="flex flex-col items-center"
                    style={{
                      width: `${100 / milestones.length}%`,
                    }}
                  >
                    {/* Status Dot */}
                    <div
                      className={cn(
                        'relative z-10 flex h-8 w-8 items-center justify-center rounded-full border-2 border-background',
                        config.bgColor
                      )}
                    >
                      <StatusIcon className={cn('h-4 w-4', config.color)} />
                    </div>

                    {/* Label */}
                    <div className="mt-2 text-center">
                      <p className="text-xs font-semibold">{milestone.label}</p>
                      <p className="text-xs text-muted-foreground">
                        {milestone.year}
                      </p>
                    </div>

                    {/* Progress */}
                    <div className="mt-1 text-xs font-medium">
                      {Math.round(milestone.progress)}%
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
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
