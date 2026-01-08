'use client';

/**
 * FishboneForm Component
 *
 * Form for creating and editing fishbone diagrams.
 */

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { Loader2, AlertTriangle } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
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
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DEFAULT_CATEGORIES } from '@/lib/validations/fishbone';

const fishboneFormSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200),
  problem: z.string().min(1, 'Problem statement is required').max(2000),
  reviewId: z.string().optional().nullable(),
  useDefaultCategories: z.boolean().default(true),
});

type FishboneFormValues = z.infer<typeof fishboneFormSchema>;

interface Review {
  id: string;
  title: string;
  period: string;
}

interface FishboneFormProps {
  reviews?: Review[];
  diagram?: {
    id: string;
    title: string;
    problem: string;
    reviewId: string | null;
  };
  mode: 'create' | 'edit';
  defaultReviewId?: string;
}

export function FishboneForm({
  reviews = [],
  diagram,
  mode,
  defaultReviewId,
}: FishboneFormProps) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<FishboneFormValues>({
    resolver: zodResolver(fishboneFormSchema),
    defaultValues: {
      title: diagram?.title || '',
      problem: diagram?.problem || '',
      reviewId: diagram?.reviewId || defaultReviewId || null,
      useDefaultCategories: mode === 'create',
    },
  });

  const onSubmit = async (data: FishboneFormValues) => {
    setIsSubmitting(true);

    try {
      const url =
        mode === 'create' ? '/api/fishbone' : `/api/fishbone/${diagram?.id}`;

      const method = mode === 'create' ? 'POST' : 'PATCH';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...data,
          reviewId: data.reviewId || null,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `Failed to ${mode} diagram`);
      }

      const result = await response.json();

      toast.success(
        mode === 'create'
          ? 'Fishbone diagram created successfully'
          : 'Fishbone diagram updated successfully'
      );

      router.push(`/fishbone/${result.diagram.id}`);
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : `Failed to ${mode} diagram`
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        {/* Title */}
        <FormField
          control={form.control}
          name="title"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Title *</FormLabel>
              <FormControl>
                <Input
                  placeholder="Root Cause Analysis - Project Delays"
                  {...field}
                />
              </FormControl>
              <FormDescription>
                A descriptive title for this fishbone diagram.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Problem Statement */}
        <FormField
          control={form.control}
          name="problem"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Problem Statement *</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Describe the problem or effect to analyze..."
                  className="min-h-24"
                  {...field}
                />
              </FormControl>
              <FormDescription>
                The main problem or effect you want to find the root causes for.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Review */}
        {reviews.length > 0 && (
          <FormField
            control={form.control}
            name="reviewId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Link to Review (Optional)</FormLabel>
                <Select
                  value={field.value || '__none__'}
                  onValueChange={(value) =>
                    field.onChange(value === '__none__' ? null : value)
                  }
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a review" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="__none__">No specific review</SelectItem>
                    {reviews.map((review) => (
                      <SelectItem key={review.id} value={review.id}>
                        {review.period} - {review.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormDescription>
                  Optionally link this diagram to a review.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
        )}

        {/* Default Categories */}
        {mode === 'create' && (
          <FormField
            control={form.control}
            name="useDefaultCategories"
            render={({ field }) => (
              <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                <FormControl>
                  <Checkbox
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                </FormControl>
                <div className="space-y-1 leading-none">
                  <FormLabel>Use default 6M categories</FormLabel>
                  <FormDescription>
                    Start with the standard categories: Man, Machine, Method,
                    Material, Measurement, Mother Nature
                  </FormDescription>
                </div>
              </FormItem>
            )}
          />
        )}

        {/* Preview Default Categories */}
        {mode === 'create' && form.watch('useDefaultCategories') && (
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Default Categories</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {DEFAULT_CATEGORIES.map((cat) => (
                  <div
                    key={cat.name}
                    className="flex items-center gap-2 px-3 py-1 rounded-full text-sm text-white"
                    style={{ backgroundColor: cat.color }}
                  >
                    {cat.name}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Actions */}
        <div className="flex gap-4 pt-4">
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {mode === 'create' ? 'Create Diagram' : 'Save Changes'}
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
