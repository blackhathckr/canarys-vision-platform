'use client';

/**
 * TeamForm Component
 *
 * Form for creating and editing teams with parent team and vision selection.
 */

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Loader2, Palette } from 'lucide-react';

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
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';

import {
  createTeamSchema,
  updateTeamSchema,
  type CreateTeamInput,
  type UpdateTeamInput,
} from '@/lib/validations/team';

interface TeamFormProps {
  mode: 'create' | 'edit';
  initialData?: {
    id: string;
    name: string;
    description: string | null;
    color: string | null;
    visionId: string | null;
    parentId: string | null;
  };
  onSuccess?: () => void;
}

// Predefined color palette
const colorPalette = [
  '#EF4444', '#F97316', '#F59E0B', '#EAB308',
  '#84CC16', '#22C55E', '#10B981', '#14B8A6',
  '#06B6D4', '#0EA5E9', '#3B82F6', '#6366F1',
  '#8B5CF6', '#A855F7', '#D946EF', '#EC4899',
  '#F43F5E', '#64748B', '#78716C', '#71717A',
];

interface Vision {
  id: string;
  title: string;
}

interface Team {
  id: string;
  name: string;
}

export function TeamForm({ mode, initialData, onSuccess }: TeamFormProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [visions, setVisions] = useState<Vision[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [selectedColor, setSelectedColor] = useState<string>(
    initialData?.color || '#3B82F6'
  );

  const isEditing = mode === 'edit';

  const defaultValues = isEditing && initialData
    ? {
        name: initialData.name,
        description: initialData.description || '',
        color: initialData.color,
        visionId: initialData.visionId,
        parentId: initialData.parentId,
      }
    : {
        name: '',
        description: '',
        color: '#3B82F6',
        visionId: null,
        parentId: null,
      };

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<CreateTeamInput | UpdateTeamInput>({
    resolver: zodResolver(isEditing ? updateTeamSchema : createTeamSchema),
    defaultValues,
  });

  // Fetch visions and teams for selection
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [visionsRes, teamsRes] = await Promise.all([
          fetch('/api/visions?limit=100'),
          fetch('/api/teams?limit=100'),
        ]);

        if (visionsRes.ok) {
          const data = await visionsRes.json();
          setVisions(data.visions || []);
        }

        if (teamsRes.ok) {
          const data = await teamsRes.json();
          // Filter out current team if editing
          const filteredTeams = isEditing
            ? data.teams.filter((t: Team) => t.id !== initialData?.id)
            : data.teams;
          setTeams(filteredTeams || []);
        }
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    };

    fetchData();
  }, [isEditing, initialData?.id]);

  const onSubmit = async (data: CreateTeamInput | UpdateTeamInput) => {
    setIsLoading(true);

    try {
      const url = isEditing
        ? `/api/teams/${initialData?.id}`
        : '/api/teams';
      const method = isEditing ? 'PATCH' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...data,
          color: selectedColor,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Something went wrong');
      }

      toast.success(
        isEditing ? 'Team updated successfully' : 'Team created successfully'
      );

      if (onSuccess) {
        onSuccess();
      } else {
        router.push(`/teams/${result.team.id}`);
        router.refresh();
      }
    } catch (error) {
      console.error('Form submission error:', error);
      toast.error(
        error instanceof Error ? error.message : 'Failed to save team'
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{isEditing ? 'Edit Team' : 'Create New Team'}</CardTitle>
        <CardDescription>
          {isEditing
            ? 'Update the details of your team'
            : 'Create a new team to organize your workforce. Teams can be assigned to visions and have sub-teams.'}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Team Name */}
          <div className="space-y-2">
            <Label htmlFor="name">Team Name *</Label>
            <Input
              id="name"
              placeholder="e.g., Engineering Team"
              {...register('name')}
              disabled={isLoading}
            />
            {errors.name && (
              <p className="text-sm text-destructive">{errors.name.message}</p>
            )}
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              placeholder="Describe the team's purpose and responsibilities..."
              rows={3}
              {...register('description')}
              disabled={isLoading}
            />
            {errors.description && (
              <p className="text-sm text-destructive">
                {errors.description.message}
              </p>
            )}
          </div>

          {/* Color Picker */}
          <div className="space-y-2">
            <Label>Team Color</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  type="button"
                  variant="outline"
                  className="w-full justify-start"
                  disabled={isLoading}
                >
                  <div
                    className="mr-2 h-5 w-5 rounded"
                    style={{ backgroundColor: selectedColor }}
                  />
                  {selectedColor}
                  <Palette className="ml-auto h-4 w-4 text-muted-foreground" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-64">
                <div className="grid grid-cols-5 gap-2">
                  {colorPalette.map((color) => (
                    <button
                      key={color}
                      type="button"
                      className="h-8 w-8 rounded-md border-2 transition-all hover:scale-110"
                      style={{
                        backgroundColor: color,
                        borderColor:
                          selectedColor === color ? '#000' : 'transparent',
                      }}
                      onClick={() => setSelectedColor(color)}
                    />
                  ))}
                </div>
                <div className="mt-3">
                  <Label htmlFor="customColor" className="text-xs">
                    Custom Color
                  </Label>
                  <Input
                    id="customColor"
                    type="color"
                    value={selectedColor}
                    onChange={(e) => setSelectedColor(e.target.value)}
                    className="h-8 w-full cursor-pointer"
                  />
                </div>
              </PopoverContent>
            </Popover>
          </div>

          {/* Vision Assignment */}
          <div className="space-y-2">
            <Label htmlFor="visionId">Assigned Vision</Label>
            <Select
              value={watch('visionId') || 'none'}
              onValueChange={(value) =>
                setValue('visionId', value === 'none' ? null : value)
              }
              disabled={isLoading}
            >
              <SelectTrigger id="visionId">
                <SelectValue placeholder="Select a vision (optional)" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">No vision assigned</SelectItem>
                {visions.map((vision) => (
                  <SelectItem key={vision.id} value={vision.id}>
                    {vision.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">
              Optionally assign this team to a specific vision
            </p>
          </div>

          {/* Parent Team */}
          <div className="space-y-2">
            <Label htmlFor="parentId">Parent Team</Label>
            <Select
              value={watch('parentId') || 'none'}
              onValueChange={(value) =>
                setValue('parentId', value === 'none' ? null : value)
              }
              disabled={isLoading}
            >
              <SelectTrigger id="parentId">
                <SelectValue placeholder="Select a parent team (optional)" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">No parent (top-level team)</SelectItem>
                {teams.map((team) => (
                  <SelectItem key={team.id} value={team.id}>
                    {team.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">
              Set a parent team to create a hierarchy (sub-team)
            </p>
          </div>

          {/* Form Actions */}
          <div className="flex justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.back()}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isEditing ? 'Update Team' : 'Create Team'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
