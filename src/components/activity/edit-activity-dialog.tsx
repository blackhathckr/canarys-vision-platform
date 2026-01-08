'use client';

/**
 * EditActivityDialog Component
 *
 * Dialog-based form for editing an existing activity.
 * Uses shadcn Dialog component with a scrollable form area.
 */

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { CalendarIcon, Loader2, Edit } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { Slider } from '@/components/ui/slider';
import { cn } from '@/lib/utils';

import {
  updateActivitySchema,
  type UpdateActivityInput,
} from '@/lib/validations/activity';

interface EditActivityDialogProps {
  activity: {
    id: string;
    title: string;
    description: string | null;
    visionId: string;
    milestoneId: string | null;
    visionItemId: string | null;
    teamId: string | null;
    parentId: string | null;
    status: string;
    priority: string;
    progress: number;
    startDate: string | null;
    endDate: string | null;
    estimatedHours: number | null;
    actualHours: number | null;
    assignedToId: string | null;
  };
  trigger?: React.ReactNode;
  onSuccess?: () => void;
}

interface Milestone {
  id: string;
  title: string;
  label: string;
}

interface Team {
  id: string;
  name: string;
}

interface User {
  id: string;
  firstName: string;
  lastName: string;
}

interface Activity {
  id: string;
  title: string;
}

export function EditActivityDialog({
  activity,
  trigger,
  onSuccess,
}: EditActivityDialogProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [parentActivities, setParentActivities] = useState<Activity[]>([]);
  const [startDate, setStartDate] = useState<Date | undefined>(
    activity.startDate ? new Date(activity.startDate) : undefined
  );
  const [endDate, setEndDate] = useState<Date | undefined>(
    activity.endDate ? new Date(activity.endDate) : undefined
  );

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<UpdateActivityInput>({
    resolver: zodResolver(updateActivitySchema),
    defaultValues: {
      title: activity.title,
      description: activity.description || '',
      milestoneId: activity.milestoneId,
      visionItemId: activity.visionItemId,
      teamId: activity.teamId,
      parentId: activity.parentId,
      status: activity.status as UpdateActivityInput['status'],
      priority: activity.priority as UpdateActivityInput['priority'],
      progress: activity.progress,
      estimatedHours: activity.estimatedHours,
      actualHours: activity.actualHours,
      assignedToId: activity.assignedToId,
    },
  });

  const progress = watch('progress') || 0;

  // Fetch milestones for the vision
  useEffect(() => {
    if (!open) return;

    const fetchMilestones = async () => {
      try {
        const response = await fetch(`/api/visions/${activity.visionId}`);
        if (response.ok) {
          const data = await response.json();
          setMilestones(data.vision.milestones || []);
        }
      } catch (error) {
        console.error('Error fetching milestones:', error);
      }
    };

    fetchMilestones();
  }, [open, activity.visionId]);

  // Fetch parent activities for the vision
  useEffect(() => {
    if (!open) return;

    const fetchActivities = async () => {
      try {
        const response = await fetch(
          `/api/activities?visionId=${activity.visionId}&limit=100&isSubActivity=false`
        );
        if (response.ok) {
          const data = await response.json();
          // Filter out current activity
          const filtered = data.activities.filter((a: Activity) => a.id !== activity.id);
          setParentActivities(filtered || []);
        }
      } catch (error) {
        console.error('Error fetching activities:', error);
      }
    };

    fetchActivities();
  }, [open, activity.visionId, activity.id]);

  // Fetch teams and users when dialog opens
  useEffect(() => {
    if (!open) return;

    const fetchData = async () => {
      try {
        const [teamsRes, usersRes] = await Promise.all([
          fetch('/api/teams?limit=100'),
          fetch('/api/users?limit=100&isActive=true'),
        ]);

        if (teamsRes.ok) {
          const data = await teamsRes.json();
          setTeams(data.teams || []);
        }

        if (usersRes.ok) {
          const data = await usersRes.json();
          setUsers(data.users || []);
        }
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    };

    fetchData();
  }, [open]);

  const onSubmit = async (data: UpdateActivityInput) => {
    setIsLoading(true);

    try {
      const response = await fetch(`/api/activities/${activity.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...data,
          startDate: startDate?.toISOString(),
          endDate: endDate?.toISOString(),
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Something went wrong');
      }

      toast.success('Activity updated successfully');
      setOpen(false);

      if (onSuccess) {
        onSuccess();
      } else {
        router.refresh();
      }
    } catch (error) {
      console.error('Form submission error:', error);
      toast.error(
        error instanceof Error ? error.message : 'Failed to update activity'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const resetForm = () => {
    reset({
      title: activity.title,
      description: activity.description || '',
      milestoneId: activity.milestoneId,
      visionItemId: activity.visionItemId,
      teamId: activity.teamId,
      parentId: activity.parentId,
      status: activity.status as UpdateActivityInput['status'],
      priority: activity.priority as UpdateActivityInput['priority'],
      progress: activity.progress,
      estimatedHours: activity.estimatedHours,
      actualHours: activity.actualHours,
      assignedToId: activity.assignedToId,
    });
    setStartDate(activity.startDate ? new Date(activity.startDate) : undefined);
    setEndDate(activity.endDate ? new Date(activity.endDate) : undefined);
  };

  const handleOpenChange = (isOpen: boolean) => {
    setOpen(isOpen);
    if (!isOpen) {
      resetForm();
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        {trigger || (
          <Button variant="outline">
            <Edit className="mr-2 h-4 w-4" />
            Edit
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Activity</DialogTitle>
          <DialogDescription>
            Update the details of this activity
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Title */}
            <div className="space-y-2">
              <Label htmlFor="title">Title *</Label>
              <Input
                id="title"
                placeholder="e.g., Implement user authentication"
                {...register('title')}
                disabled={isLoading}
              />
              {errors.title && (
                <p className="text-sm text-destructive">{errors.title.message}</p>
              )}
            </div>

            {/* Description */}
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                placeholder="Describe the activity in detail..."
                rows={3}
                {...register('description')}
                disabled={isLoading}
              />
            </div>

            {/* Milestone */}
            <div className="space-y-2">
              <Label htmlFor="milestoneId">Milestone</Label>
              <Select
                value={watch('milestoneId') || 'none'}
                onValueChange={(value) =>
                  setValue('milestoneId', value === 'none' ? null : value)
                }
                disabled={isLoading}
              >
                <SelectTrigger id="milestoneId">
                  <SelectValue placeholder="Select a milestone (optional)" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">No milestone</SelectItem>
                  {milestones.map((milestone) => (
                    <SelectItem key={milestone.id} value={milestone.id}>
                      {milestone.label}: {milestone.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Parent Activity */}
            <div className="space-y-2">
              <Label htmlFor="parentId">Parent Activity</Label>
              <Select
                value={watch('parentId') || 'none'}
                onValueChange={(value) =>
                  setValue('parentId', value === 'none' ? null : value)
                }
                disabled={isLoading}
              >
                <SelectTrigger id="parentId">
                  <SelectValue placeholder="Select a parent (optional)" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">No parent (top-level activity)</SelectItem>
                  {parentActivities.map((act) => (
                    <SelectItem key={act.id} value={act.id}>
                      {act.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                Set a parent to make this a sub-activity
              </p>
            </div>

            {/* Status and Priority */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="status">Status</Label>
                <Select
                  value={watch('status') || 'NOT_STARTED'}
                  onValueChange={(value) =>
                    setValue('status', value as UpdateActivityInput['status'])
                  }
                  disabled={isLoading}
                >
                  <SelectTrigger id="status">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="NOT_STARTED">Not Started</SelectItem>
                    <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
                    <SelectItem value="ON_HOLD">On Hold</SelectItem>
                    <SelectItem value="COMPLETED">Completed</SelectItem>
                    <SelectItem value="CANCELLED">Cancelled</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="priority">Priority</Label>
                <Select
                  value={watch('priority') || 'MEDIUM'}
                  onValueChange={(value) =>
                    setValue('priority', value as UpdateActivityInput['priority'])
                  }
                  disabled={isLoading}
                >
                  <SelectTrigger id="priority">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="LOW">Low</SelectItem>
                    <SelectItem value="MEDIUM">Medium</SelectItem>
                    <SelectItem value="HIGH">High</SelectItem>
                    <SelectItem value="CRITICAL">Critical</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Progress */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>Progress</Label>
                <span className="text-sm text-muted-foreground">{progress}%</span>
              </div>
              <Slider
                value={[progress]}
                onValueChange={([value]) => setValue('progress', value)}
                max={100}
                step={5}
                disabled={isLoading}
              />
            </div>

            {/* Dates */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Start Date</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      type="button"
                      variant="outline"
                      className={cn(
                        'w-full justify-start text-left font-normal',
                        !startDate && 'text-muted-foreground'
                      )}
                      disabled={isLoading}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {startDate ? format(startDate, 'PPP') : 'Pick a date'}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={startDate}
                      onSelect={setStartDate}
                    />
                  </PopoverContent>
                </Popover>
              </div>

              <div className="space-y-2">
                <Label>End Date</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      type="button"
                      variant="outline"
                      className={cn(
                        'w-full justify-start text-left font-normal',
                        !endDate && 'text-muted-foreground'
                      )}
                      disabled={isLoading}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {endDate ? format(endDate, 'PPP') : 'Pick a date'}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={endDate}
                      onSelect={setEndDate}
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </div>

            {/* Team and Assignee */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="teamId">Team</Label>
                <Select
                  value={watch('teamId') || 'none'}
                  onValueChange={(value) =>
                    setValue('teamId', value === 'none' ? null : value)
                  }
                  disabled={isLoading}
                >
                  <SelectTrigger id="teamId">
                    <SelectValue placeholder="Select a team (optional)" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">No team</SelectItem>
                    {teams.map((team) => (
                      <SelectItem key={team.id} value={team.id}>
                        {team.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="assignedToId">Assigned To</Label>
                <Select
                  value={watch('assignedToId') || 'none'}
                  onValueChange={(value) =>
                    setValue('assignedToId', value === 'none' ? null : value)
                  }
                  disabled={isLoading}
                >
                  <SelectTrigger id="assignedToId">
                    <SelectValue placeholder="Select assignee (optional)" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Unassigned</SelectItem>
                    {users.map((user) => (
                      <SelectItem key={user.id} value={user.id}>
                        {user.firstName} {user.lastName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Hours */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="estimatedHours">Estimated Hours</Label>
                <Input
                  id="estimatedHours"
                  type="number"
                  min={0}
                  step={0.5}
                  {...register('estimatedHours', { valueAsNumber: true })}
                  disabled={isLoading}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="actualHours">Actual Hours</Label>
                <Input
                  id="actualHours"
                  type="number"
                  min={0}
                  step={0.5}
                  {...register('actualHours', { valueAsNumber: true })}
                  disabled={isLoading}
                />
              </div>
            </div>

          {/* Form Actions */}
          <div className="flex justify-end gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Update Activity
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
