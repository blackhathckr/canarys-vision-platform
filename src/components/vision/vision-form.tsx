'use client';

/**
 * VisionForm Component
 *
 * Form for creating and editing visions with year span selector.
 * Includes title, description, start/end year, and status fields.
 */

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';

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
  createVisionSchema,
  updateVisionSchema,
  type CreateVisionInput,
  type UpdateVisionInput,
  type VisionStatus,
} from '@/lib/validations/vision';

interface VisionFormProps {
  mode: 'create' | 'edit';
  initialData?: {
    id: string;
    title: string;
    description: string | null;
    startYear: number;
    endYear: number;
    status: VisionStatus;
  };
  onSuccess?: () => void;
}

const currentYear = new Date().getFullYear();

// Generate year options (5 years back to 20 years forward)
const yearOptions = Array.from({ length: 26 }, (_, i) => currentYear - 5 + i);

const statusOptions: { value: VisionStatus; label: string }[] = [
  { value: 'DRAFT', label: 'Draft' },
  { value: 'ACTIVE', label: 'Active' },
  { value: 'ON_HOLD', label: 'On Hold' },
  { value: 'COMPLETED', label: 'Completed' },
  { value: 'ARCHIVED', label: 'Archived' },
];

export function VisionForm({ mode, initialData, onSuccess }: VisionFormProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const isEditing = mode === 'edit';

  const defaultValues = isEditing && initialData
    ? {
        title: initialData.title,
        description: initialData.description || '',
        startYear: initialData.startYear,
        endYear: initialData.endYear,
        status: initialData.status,
      }
    : {
        title: '',
        description: '',
        startYear: currentYear,
        endYear: currentYear + 5,
        status: 'DRAFT' as VisionStatus,
      };

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<CreateVisionInput | UpdateVisionInput>({
    resolver: zodResolver(isEditing ? updateVisionSchema : createVisionSchema),
    defaultValues,
  });

  const startYear = watch('startYear');
  const endYear = watch('endYear');

  // Calculate vision span
  const visionSpan = endYear && startYear ? endYear - startYear + 1 : 0;

  const onSubmit = async (data: CreateVisionInput | UpdateVisionInput) => {
    setIsLoading(true);

    try {
      const url = isEditing
        ? `/api/visions/${initialData?.id}`
        : '/api/visions';
      const method = isEditing ? 'PATCH' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Something went wrong');
      }

      toast.success(
        isEditing ? 'Vision updated successfully' : 'Vision created successfully'
      );

      if (onSuccess) {
        onSuccess();
      } else {
        router.push(`/visions/${result.vision.id}`);
        router.refresh();
      }
    } catch (error) {
      console.error('Form submission error:', error);
      toast.error(
        error instanceof Error ? error.message : 'Failed to save vision'
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{isEditing ? 'Edit Vision' : 'Create New Vision'}</CardTitle>
        <CardDescription>
          {isEditing
            ? 'Update the details of your vision'
            : 'Define a new vision with a specific year span. Milestones will be auto-generated based on the selected years.'}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Title */}
          <div className="space-y-2">
            <Label htmlFor="title">Vision Title *</Label>
            <Input
              id="title"
              placeholder="e.g., Digital Transformation 2025-2030"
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
              placeholder="Describe the vision, its goals, and expected outcomes..."
              rows={4}
              {...register('description')}
              disabled={isLoading}
            />
            {errors.description && (
              <p className="text-sm text-destructive">
                {errors.description.message}
              </p>
            )}
          </div>

          {/* Year Span Selector */}
          <div className="space-y-4">
            <div>
              <Label>Year Span *</Label>
              <p className="text-sm text-muted-foreground">
                Select the start and end years for this vision. Milestones (Y1, Y2, etc.) will be auto-generated.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {/* Start Year */}
              <div className="space-y-2">
                <Label htmlFor="startYear">Start Year</Label>
                <Select
                  value={startYear?.toString()}
                  onValueChange={(value) =>
                    setValue('startYear', parseInt(value, 10))
                  }
                  disabled={isLoading}
                >
                  <SelectTrigger id="startYear">
                    <SelectValue placeholder="Select start year" />
                  </SelectTrigger>
                  <SelectContent>
                    {yearOptions.map((year) => (
                      <SelectItem key={year} value={year.toString()}>
                        {year}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.startYear && (
                  <p className="text-sm text-destructive">
                    {errors.startYear.message}
                  </p>
                )}
              </div>

              {/* End Year */}
              <div className="space-y-2">
                <Label htmlFor="endYear">End Year</Label>
                <Select
                  value={endYear?.toString()}
                  onValueChange={(value) =>
                    setValue('endYear', parseInt(value, 10))
                  }
                  disabled={isLoading}
                >
                  <SelectTrigger id="endYear">
                    <SelectValue placeholder="Select end year" />
                  </SelectTrigger>
                  <SelectContent>
                    {yearOptions
                      .filter((year) => !startYear || year >= startYear)
                      .map((year) => (
                        <SelectItem key={year} value={year.toString()}>
                          {year}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
                {errors.endYear && (
                  <p className="text-sm text-destructive">
                    {errors.endYear.message}
                  </p>
                )}
              </div>
            </div>

            {/* Year Span Info */}
            {visionSpan > 0 && (
              <div className="rounded-lg bg-muted p-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Vision Duration</span>
                  <span className="text-sm text-muted-foreground">
                    {visionSpan} year{visionSpan !== 1 ? 's' : ''}
                  </span>
                </div>
                <div className="mt-2 flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">
                    Milestones:
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {Array.from({ length: Math.min(visionSpan, 10) }, (_, i) => (
                      <span
                        key={i}
                        className="rounded bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary"
                      >
                        Y{i + 1}
                      </span>
                    ))}
                    {visionSpan > 10 && (
                      <span className="text-xs text-muted-foreground">
                        +{visionSpan - 10} more
                      </span>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Status (only for edit mode or optionally for create) */}
          {isEditing && (
            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Select
                value={watch('status')}
                onValueChange={(value) =>
                  setValue('status', value as VisionStatus)
                }
                disabled={isLoading}
              >
                <SelectTrigger id="status">
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  {statusOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.status && (
                <p className="text-sm text-destructive">
                  {errors.status.message}
                </p>
              )}
            </div>
          )}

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
              {isEditing ? 'Update Vision' : 'Create Vision'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
