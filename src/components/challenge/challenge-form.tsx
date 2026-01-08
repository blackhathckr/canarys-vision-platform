'use client';

/**
 * ChallengeForm Component
 *
 * Form for creating and editing challenges.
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  severityConfig,
  challengeStatusConfig,
} from '@/lib/validations/challenge';

const challengeFormSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200),
  description: z.string().min(1, 'Description is required').max(5000),
  visionId: z.string().optional().nullable(),
  reviewId: z.string().optional().nullable(),
  severity: z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']),
  status: z.enum(['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED', 'DEFERRED']),
  impact: z.string().max(5000).optional().nullable(),
  mitigation: z.string().max(5000).optional().nullable(),
  assignedToId: z.string().optional().nullable(),
});

type ChallengeFormValues = z.infer<typeof challengeFormSchema>;

interface Vision {
  id: string;
  title: string;
}

interface Review {
  id: string;
  title: string;
  period: string;
}

interface User {
  id: string;
  firstName: string;
  lastName: string;
}

interface ChallengeFormProps {
  visions?: Vision[];
  reviews?: Review[];
  users?: User[];
  challenge?: {
    id: string;
    title: string;
    description: string;
    visionId: string | null;
    reviewId: string | null;
    severity: string;
    status: string;
    impact: string | null;
    mitigation: string | null;
    assignedToId: string | null;
  };
  mode: 'create' | 'edit';
  defaultVisionId?: string;
  defaultReviewId?: string;
}

const severityOptions = Object.entries(severityConfig).map(([value, config]) => ({
  value,
  label: config.label,
}));

const statusOptions = Object.entries(challengeStatusConfig).map(
  ([value, config]) => ({
    value,
    label: config.label,
  })
);

export function ChallengeForm({
  visions = [],
  reviews = [],
  users = [],
  challenge,
  mode,
  defaultVisionId,
  defaultReviewId,
}: ChallengeFormProps) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<ChallengeFormValues>({
    resolver: zodResolver(challengeFormSchema),
    defaultValues: {
      title: challenge?.title || '',
      description: challenge?.description || '',
      visionId: challenge?.visionId || defaultVisionId || null,
      reviewId: challenge?.reviewId || defaultReviewId || null,
      severity: (challenge?.severity as ChallengeFormValues['severity']) || 'MEDIUM',
      status: (challenge?.status as ChallengeFormValues['status']) || 'OPEN',
      impact: challenge?.impact || '',
      mitigation: challenge?.mitigation || '',
      assignedToId: challenge?.assignedToId || null,
    },
  });

  const onSubmit = async (data: ChallengeFormValues) => {
    setIsSubmitting(true);

    try {
      const url =
        mode === 'create' ? '/api/challenges' : `/api/challenges/${challenge?.id}`;

      const method = mode === 'create' ? 'POST' : 'PATCH';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...data,
          visionId: data.visionId || null,
          reviewId: data.reviewId || null,
          assignedToId: data.assignedToId || null,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `Failed to ${mode} challenge`);
      }

      const result = await response.json();

      toast.success(
        mode === 'create'
          ? 'Challenge created successfully'
          : 'Challenge updated successfully'
      );

      router.push(`/challenges/${result.challenge.id}`);
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : `Failed to ${mode} challenge`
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
            <TabsTrigger value="impact">Impact & Mitigation</TabsTrigger>
            <TabsTrigger value="assignment">Assignment</TabsTrigger>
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
                    <Input
                      placeholder="Brief description of the challenge"
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>
                    A concise title for this challenge.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Description */}
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description *</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Detailed description of the challenge..."
                      className="min-h-32"
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>
                    Provide a detailed description of the challenge.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid gap-6 md:grid-cols-2">
              {/* Severity */}
              <FormField
                control={form.control}
                name="severity"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Severity *</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {severityOptions.map((option) => (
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
              {/* Vision */}
              {visions.length > 0 && (
                <FormField
                  control={form.control}
                  name="visionId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Vision (Optional)</FormLabel>
                      <Select
                        value={field.value || '__none__'}
                        onValueChange={(value) =>
                          field.onChange(value === '__none__' ? null : value)
                        }
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select a vision" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="__none__">No specific vision</SelectItem>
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
              )}

              {/* Review */}
              {reviews.length > 0 && (
                <FormField
                  control={form.control}
                  name="reviewId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Review (Optional)</FormLabel>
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
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}
            </div>
          </TabsContent>

          <TabsContent value="impact" className="space-y-6 pt-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <AlertTriangle className="h-5 w-5 text-orange-500" />
                  Impact Analysis
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Impact */}
                <FormField
                  control={form.control}
                  name="impact"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Impact</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Describe the potential impact of this challenge..."
                          className="min-h-32"
                          {...field}
                          value={field.value || ''}
                        />
                      </FormControl>
                      <FormDescription>
                        What is the potential impact if this challenge is not addressed?
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Mitigation */}
                <FormField
                  control={form.control}
                  name="mitigation"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Mitigation Strategy</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Outline the mitigation strategy..."
                          className="min-h-32"
                          {...field}
                          value={field.value || ''}
                        />
                      </FormControl>
                      <FormDescription>
                        How will this challenge be mitigated or resolved?
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="assignment" className="space-y-6 pt-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Assignment</CardTitle>
              </CardHeader>
              <CardContent>
                {/* Assigned To */}
                {users.length > 0 ? (
                  <FormField
                    control={form.control}
                    name="assignedToId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Assigned To</FormLabel>
                        <Select
                          value={field.value || '__none__'}
                          onValueChange={(value) =>
                            field.onChange(value === '__none__' ? null : value)
                          }
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select a person" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="__none__">Unassigned</SelectItem>
                            {users.map((user) => (
                              <SelectItem key={user.id} value={user.id}>
                                {user.firstName} {user.lastName}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormDescription>
                          Assign someone to work on resolving this challenge.
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                ) : (
                  <p className="text-sm text-muted-foreground">
                    No users available for assignment.
                  </p>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Actions */}
        <div className="flex gap-4 pt-4">
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {mode === 'create' ? 'Create Challenge' : 'Save Changes'}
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
