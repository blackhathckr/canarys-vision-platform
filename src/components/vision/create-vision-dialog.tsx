'use client';

/**
 * CreateVisionDialog Component
 *
 * Dialog-based form for creating a new vision.
 * Uses shadcn Dialog component with a scrollable form area.
 */

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Loader2, Plus } from 'lucide-react';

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
  DialogFooter,
} from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';

import {
  createVisionSchema,
  type CreateVisionInput,
  type VisionStatus,
} from '@/lib/validations/vision';

interface CreateVisionDialogProps {
  trigger?: React.ReactNode;
  onSuccess?: () => void;
}

const currentYear = new Date().getFullYear();
const yearOptions = Array.from({ length: 26 }, (_, i) => currentYear - 5 + i);

export function CreateVisionDialog({ trigger, onSuccess }: CreateVisionDialogProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<CreateVisionInput>({
    resolver: zodResolver(createVisionSchema),
    defaultValues: {
      title: '',
      description: '',
      startYear: currentYear,
      endYear: currentYear + 5,
      status: 'DRAFT' as VisionStatus,
    },
  });

  const startYear = watch('startYear');
  const endYear = watch('endYear');
  const visionSpan = endYear && startYear ? endYear - startYear + 1 : 0;

  const onSubmit = async (data: CreateVisionInput) => {
    setIsLoading(true);

    try {
      const response = await fetch('/api/visions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Something went wrong');
      }

      toast.success('Vision created successfully');
      setOpen(false);
      reset();

      if (onSuccess) {
        onSuccess();
      } else {
        router.push(`/visions/${result.vision.id}`);
        router.refresh();
      }
    } catch (error) {
      console.error('Form submission error:', error);
      toast.error(
        error instanceof Error ? error.message : 'Failed to create vision'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenChange = (isOpen: boolean) => {
    setOpen(isOpen);
    if (!isOpen) {
      reset();
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        {trigger || (
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            New Vision
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-lg max-h-[90vh] flex flex-col p-0">
        <DialogHeader className="px-6 pt-6 pb-2">
          <DialogTitle>Create New Vision</DialogTitle>
          <DialogDescription>
            Define a new vision with a specific year span. Milestones will be auto-generated based on the selected years.
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="flex-1 px-6">
          <form id="create-vision-form" onSubmit={handleSubmit(onSubmit)} className="space-y-6 pb-6">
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

            {/* Year Span Selector */}
            <div className="space-y-4">
              <div>
                <Label>Year Span *</Label>
                <p className="text-sm text-muted-foreground">
                  Select the start and end years for this vision.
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
          </form>
        </ScrollArea>

        <DialogFooter className="px-6 py-4 border-t">
          <Button
            type="button"
            variant="outline"
            onClick={() => setOpen(false)}
            disabled={isLoading}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            form="create-vision-form"
            disabled={isLoading}
          >
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Create Vision
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
