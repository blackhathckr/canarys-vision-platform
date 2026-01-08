'use client';

/**
 * CreateActivityDialog Component
 *
 * Dialog-based form for creating a new activity.
 * Uses shadcn Dialog component with a scrollable form area.
 */

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { CalendarIcon, Loader2, Plus } from 'lucide-react';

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
  createActivitySchema,
  type CreateActivityInput,
} from '@/lib/validations/activity';

interface CreateActivityDialogProps {
  trigger?: React.ReactNode;
  defaultVisionId?: string;
  defaultMilestoneId?: string;
  defaultParentId?: string;
  onSuccess?: () => void;
}

interface Vision {
  id: string;
  title: string;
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

export function CreateActivityDialog({
  trigger,
  defaultVisionId,
  defaultMilestoneId,
  defaultParentId,
  onSuccess,
}: CreateActivityDialogProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [visions, setVisions] = useState<Vision[]>([]);
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [parentActivities, setParentActivities] = useState<Activity[]>([]);
  const [startDate, setStartDate] = useState<Date | undefined>(undefined);
  const [endDate, setEndDate] = useState<Date | undefined>(undefined);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<CreateActivityInput>({
    resolver: zodResolver(createActivitySchema),
    defaultValues: {
      title: '',
      description: '',
      visionId: defaultVisionId || '',
      milestoneId: defaultMilestoneId || null,
      parentId: defaultParentId || null,
      status: 'NOT_STARTED',
      priority: 'MEDIUM',
      progress: 0,
    },
  });

  const selectedVisionId = watch('visionId');
  const progress = watch('progress') || 0;

  // Fetch visions when dialog opens
  useEffect(() => {
    if (!open) return;

    const fetchVisions = async () => {
      try {
        const response = await fetch('/api/visions?limit=100');
        if (response.ok) {
          const data = await response.json();
          setVisions(data.visions || []);
        }
      } catch (error) {
        console.error('Error fetching visions:', error);
      }
    };

    fetchVisions();
  }, [open]);

  // Fetch milestones when vision changes
  useEffect(() => {
    if (!open || !selectedVisionId) {
      setMilestones([]);
      return;
    }

    const fetchMilestones = async () => {
      try {
        const response = await fetch(`/api/visions/${selectedVisionId}`);
        if (response.ok) {
          const data = await response.json();
          setMilestones(data.vision.milestones || []);
        }
      } catch (error) {
        console.error('Error fetching milestones:', error);
      }
    };

    fetchMilestones();
  }, [open, selectedVisionId]);

  // Fetch parent activities when vision changes
  useEffect(() => {
    if (!open || !selectedVisionId) {
      setParentActivities([]);
      return;
    }

    const fetchActivities = async () => {
      try {
        const response = await fetch(
          `/api/activities?visionId=${selectedVisionId}&limit=100&isSubActivity=false`
        );
        if (response.ok) {
          const data = await response.json();
          setParentActivities(data.activities || []);
        }
      } catch (error) {
        console.error('Error fetching activities:', error);
      }
    };

    fetchActivities();
  }, [open, selectedVisionId]);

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

  const onSubmit = async (data: CreateActivityInput) => {
    setIsLoading(true);

    try {
      const response = await fetch('/api/activities', {
        method: 'POST',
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

      toast.success('Activity created successfully');
      setOpen(false);
      resetForm();

      if (onSuccess) {
        onSuccess();
      } else {
        router.push(`/activities/${result.activity.id}`);
        router.refresh();
      }
    } catch (error) {
      console.error('Form submission error:', error);
      toast.error(
        error instanceof Error ? error.message : 'Failed to create activity'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const resetForm = () => {
    reset({
      title: '',
      description: '',
      visionId: defaultVisionId || '',
      milestoneId: defaultMilestoneId || null,
      parentId: defaultParentId || null,
      status: 'NOT_STARTED',
      priority: 'MEDIUM',
      progress: 0,
    });
    setStartDate(undefined);
    setEndDate(undefined);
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
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            New Activity
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create New Activity</DialogTitle>
          <DialogDescription>
            Create a new activity to track work towards your vision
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

            {/* Vision Selection */}
            <div className="space-y-2">
              <Label htmlFor="visionId">Vision *</Label>
              <Select
                value={watch('visionId') || ''}
                onValueChange={(value) => setValue('visionId', value)}
                disabled={isLoading}
              >
                <SelectTrigger id="visionId">
                  <SelectValue placeholder="Select a vision" />
                </SelectTrigger>
                <SelectContent>
                  {visions.map((vision) => (
                    <SelectItem key={vision.id} value={vision.id}>
                      {vision.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.visionId && (
                <p className="text-sm text-destructive">{errors.visionId.message}</p>
              )}
            </div>

            {/* Milestone */}
            <div className="space-y-2">
              <Label htmlFor="milestoneId">Milestone</Label>
              <Select
                value={watch('milestoneId') || 'none'}
                onValueChange={(value) =>
                  setValue('milestoneId', value === 'none' ? null : value)
                }
                disabled={isLoading || !selectedVisionId}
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
                disabled={isLoading || !selectedVisionId}
              >
                <SelectTrigger id="parentId">
                  <SelectValue placeholder="Select a parent (optional)" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">No parent (top-level activity)</SelectItem>
                  {parentActivities.map((activity) => (
                    <SelectItem key={activity.id} value={activity.id}>
                      {activity.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                Set a parent to create a sub-activity
              </p>
            </div>

            {/* Status and Priority */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="status">Status</Label>
                <Select
                  value={watch('status') || 'NOT_STARTED'}
                  onValueChange={(value) =>
                    setValue('status', value as CreateActivityInput['status'])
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
                    setValue('priority', value as CreateActivityInput['priority'])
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
              Create Activity
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
