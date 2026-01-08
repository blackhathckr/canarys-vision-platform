'use client';

/**
 * ReviewForm Component
 *
 * Form for creating and editing reviews.
 */

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { CalendarIcon, Loader2 } from 'lucide-react';

import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Calendar } from '@/components/ui/calendar';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const reviewFormSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200),
  visionId: z.string().min(1, 'Vision is required'),
  milestoneId: z.string().optional().nullable(),
  teamId: z.string().optional().nullable(),
  reviewDate: z.date(),
  period: z.string().min(1, 'Period is required').max(50),
  summary: z.string().max(5000).optional().nullable(),
  status: z.enum(['DRAFT', 'IN_REVIEW', 'APPROVED', 'PUBLISHED']),
  versionControl: z.string().max(5000).optional().nullable(),
  accomplishments: z.string().max(5000).optional().nullable(),
});

type ReviewFormValues = z.infer<typeof reviewFormSchema>;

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

interface ReviewFormProps {
  visions: Vision[];
  review?: {
    id: string;
    title: string;
    visionId: string;
    milestoneId: string | null;
    teamId: string | null;
    reviewDate: string;
    period: string;
    summary: string | null;
    status: string;
    versionControl: string | null;
    accomplishments: string | null;
  };
  mode: 'create' | 'edit';
  defaultVisionId?: string;
}

const statusOptions = [
  { value: 'DRAFT', label: 'Draft' },
  { value: 'IN_REVIEW', label: 'In Review' },
  { value: 'APPROVED', label: 'Approved' },
  { value: 'PUBLISHED', label: 'Published' },
];

const periodSuggestions = [
  'January 2025',
  'February 2025',
  'March 2025',
  'Q1 2025',
  'Q2 2025',
  'H1 2025',
];

export function ReviewForm({
  visions,
  review,
  mode,
  defaultVisionId,
}: ReviewFormProps) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [isLoadingOptions, setIsLoadingOptions] = useState(false);

  const form = useForm<ReviewFormValues>({
    resolver: zodResolver(reviewFormSchema),
    defaultValues: {
      title: review?.title || '',
      visionId: review?.visionId || defaultVisionId || '',
      milestoneId: review?.milestoneId || null,
      teamId: review?.teamId || null,
      reviewDate: review?.reviewDate ? new Date(review.reviewDate) : new Date(),
      period: review?.period || format(new Date(), 'MMMM yyyy'),
      summary: review?.summary || '',
      status: (review?.status as ReviewFormValues['status']) || 'DRAFT',
      versionControl: review?.versionControl || '',
      accomplishments: review?.accomplishments || '',
    },
  });

  const watchedVisionId = form.watch('visionId');

  // Fetch milestones and teams when vision changes
  useEffect(() => {
    async function fetchVisionData() {
      if (!watchedVisionId) {
        setMilestones([]);
        setTeams([]);
        return;
      }

      setIsLoadingOptions(true);
      try {
        const response = await fetch(`/api/visions/${watchedVisionId}`);
        if (response.ok) {
          const data = await response.json();
          setMilestones(data.vision.milestones || []);
          setTeams(data.vision.teams || []);
        }
      } catch (error) {
        console.error('Error fetching vision data:', error);
      } finally {
        setIsLoadingOptions(false);
      }
    }

    fetchVisionData();
  }, [watchedVisionId]);

  const onSubmit = async (data: ReviewFormValues) => {
    setIsSubmitting(true);

    try {
      const url =
        mode === 'create' ? '/api/reviews' : `/api/reviews/${review?.id}`;

      const method = mode === 'create' ? 'POST' : 'PATCH';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...data,
          reviewDate: data.reviewDate.toISOString(),
          milestoneId: data.milestoneId || null,
          teamId: data.teamId || null,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `Failed to ${mode} review`);
      }

      const result = await response.json();

      toast.success(
        mode === 'create'
          ? 'Review created successfully'
          : 'Review updated successfully'
      );

      router.push(`/reviews/${result.review.id}`);
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : `Failed to ${mode} review`
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <Tabs defaultValue="basic" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="basic">Basic Info</TabsTrigger>
            <TabsTrigger value="content">Content</TabsTrigger>
            <TabsTrigger value="version">Version Control</TabsTrigger>
          </TabsList>

          <TabsContent value="basic" className="space-y-6 pt-4">
            {/* Title */}
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Title *</FormLabel>
                  <FormControl>
                    <Input placeholder="January 2025 Progress Review" {...field} />
                  </FormControl>
                  <FormDescription>
                    A descriptive title for this review.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid gap-6 md:grid-cols-2">
              {/* Vision */}
              <FormField
                control={form.control}
                name="visionId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Vision *</FormLabel>
                    <Select
                      value={field.value}
                      onValueChange={field.onChange}
                      disabled={mode === 'edit'}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a vision" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {visions.map((vision) => (
                          <SelectItem key={vision.id} value={vision.id}>
                            {vision.title}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Status */}
              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Status *</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {statusOptions.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              {/* Review Date */}
              <FormField
                control={form.control}
                name="reviewDate"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Review Date *</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant="outline"
                            className={cn(
                              'w-full pl-3 text-left font-normal',
                              !field.value && 'text-muted-foreground'
                            )}
                          >
                            {field.value ? (
                              format(field.value, 'PPP')
                            ) : (
                              <span>Pick a date</span>
                            )}
                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={field.value}
                          onSelect={field.onChange}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Period */}
              <FormField
                control={form.control}
                name="period"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Period *</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="January 2025, Q1 2025, etc."
                        {...field}
                        list="period-suggestions"
                      />
                    </FormControl>
                    <datalist id="period-suggestions">
                      {periodSuggestions.map((suggestion) => (
                        <option key={suggestion} value={suggestion} />
                      ))}
                    </datalist>
                    <FormDescription>
                      The period this review covers.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              {/* Milestone */}
              <FormField
                control={form.control}
                name="milestoneId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Milestone (Optional)</FormLabel>
                    <Select
                      value={field.value || '__none__'}
                      onValueChange={(value) =>
                        field.onChange(value === '__none__' ? null : value)
                      }
                      disabled={isLoadingOptions || !watchedVisionId}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a milestone" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="__none__">No milestone</SelectItem>
                        {milestones.map((milestone) => (
                          <SelectItem key={milestone.id} value={milestone.id}>
                            {milestone.label} - {milestone.title}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Team */}
              <FormField
                control={form.control}
                name="teamId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Team (Optional)</FormLabel>
                    <Select
                      value={field.value || '__none__'}
                      onValueChange={(value) =>
                        field.onChange(value === '__none__' ? null : value)
                      }
                      disabled={isLoadingOptions || !watchedVisionId}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a team" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="__none__">No specific team</SelectItem>
                        {teams.map((team) => (
                          <SelectItem key={team.id} value={team.id}>
                            {team.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </TabsContent>

          <TabsContent value="content" className="space-y-6 pt-4">
            {/* Summary */}
            <FormField
              control={form.control}
              name="summary"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Summary</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Provide an executive summary of the review period..."
                      className="min-h-32"
                      {...field}
                      value={field.value || ''}
                    />
                  </FormControl>
                  <FormDescription>
                    High-level overview of progress and key takeaways.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Accomplishments */}
            <FormField
              control={form.control}
              name="accomplishments"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Accomplishments</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="List key accomplishments during this period..."
                      className="min-h-32"
                      {...field}
                      value={field.value || ''}
                    />
                  </FormControl>
                  <FormDescription>
                    Major achievements and milestones reached.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
          </TabsContent>

          <TabsContent value="version" className="space-y-6 pt-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Version Control Information</CardTitle>
              </CardHeader>
              <CardContent>
                <FormField
                  control={form.control}
                  name="versionControl"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Version Notes</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Document version changes, updates, and revision history..."
                          className="min-h-40"
                          {...field}
                          value={field.value || ''}
                        />
                      </FormControl>
                      <FormDescription>
                        Track changes and revisions to this review document.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Actions */}
        <div className="flex gap-4 pt-4">
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {mode === 'create' ? 'Create Review' : 'Save Changes'}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => router.back()}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
        </div>
      </form>
    </Form>
  );
}
