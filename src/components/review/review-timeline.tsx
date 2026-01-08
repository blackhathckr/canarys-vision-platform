'use client';

/**
 * ReviewTimeline Component
 *
 * Displays reviews in a timeline format.
 */

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { format } from 'date-fns';
import { Plus, ChevronRight } from 'lucide-react';

import { cn } from '@/lib/utils';
import { PageLoader } from '@/components/ui/page-loader';
import { EmptyState } from '@/components/ui/empty-state';
import reviewsLottie from '@/assets/lotties/reviews.json';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface Review {
  id: string;
  title: string;
  period: string;
  reviewDate: string;
  status: string;
  summary: string | null;
  _count: {
    features: number;
    challenges: number;
  };
}

interface ReviewTimelineProps {
  visionId: string;
  canCreate?: boolean;
}

const statusConfig: Record<string, { color: string; bgColor: string }> = {
  DRAFT: { color: 'bg-gray-500', bgColor: 'bg-gray-100' },
  IN_REVIEW: { color: 'bg-yellow-500', bgColor: 'bg-yellow-100' },
  APPROVED: { color: 'bg-blue-500', bgColor: 'bg-blue-100' },
  PUBLISHED: { color: 'bg-green-500', bgColor: 'bg-green-100' },
};

export function ReviewTimeline({ visionId, canCreate = false }: ReviewTimelineProps) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchReviews() {
      try {
        const response = await fetch(
          `/api/reviews?visionId=${visionId}&sortBy=reviewDate&sortOrder=desc`
        );

        if (!response.ok) {
          throw new Error('Failed to fetch reviews');
        }

        const data = await response.json();
        setReviews(data.reviews);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setIsLoading(false);
      }
    }

    fetchReviews();
  }, [visionId]);

  if (isLoading) {
    return (
      <PageLoader
        lottieData={reviewsLottie}
        text="Loading reviews..."
      />
    );
  }

  if (error) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12">
          <p className="text-sm text-destructive">{error}</p>
        </CardContent>
      </Card>
    );
  }

  if (reviews.length === 0) {
    return (
      <EmptyState
        lottieData={reviewsLottie}
        title="No reviews yet"
        description="Start tracking progress by creating your first review."
        action={
          canCreate ? (
            <Button asChild>
              <Link href={`/reviews/new?visionId=${visionId}`}>
                <Plus className="mr-2 h-4 w-4" />
                Create Review
              </Link>
            </Button>
          ) : undefined
        }
      />
    );
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="font-semibold">Review Timeline</h3>
        {canCreate && (
          <Button size="sm" asChild>
            <Link href={`/reviews/new?visionId=${visionId}`}>
              <Plus className="mr-2 h-4 w-4" />
              New Review
            </Link>
          </Button>
        )}
      </div>

      {/* Timeline */}
      <div className="relative">
        {/* Timeline Line */}
        <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-muted" />

        {/* Timeline Items */}
        <div className="space-y-6">
          {reviews.map((review, index) => {
            const status = statusConfig[review.status] || statusConfig.DRAFT;

            return (
              <div key={review.id} className="relative pl-10">
                {/* Timeline Dot */}
                <div
                  className={cn(
                    'absolute left-2.5 top-1.5 h-3 w-3 rounded-full border-2 border-background',
                    status.color
                  )}
                />

                {/* Review Card */}
                <Link href={`/reviews/${review.id}`}>
                  <Card className="transition-all hover:shadow-md hover:border-primary/50">
                    <CardHeader className="pb-2">
                      <div className="flex items-start justify-between">
                        <div>
                          <CardTitle className="text-base">{review.title}</CardTitle>
                          <p className="text-xs text-muted-foreground mt-1">
                            {format(new Date(review.reviewDate), 'MMMM d, yyyy')}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge className={status.bgColor}>{review.period}</Badge>
                          <ChevronRight className="h-4 w-4 text-muted-foreground" />
                        </div>
                      </div>
                    </CardHeader>
                    {(review.summary || review._count.features > 0) && (
                      <CardContent className="pt-0">
                        {review.summary && (
                          <p className="text-sm text-muted-foreground line-clamp-2">
                            {review.summary}
                          </p>
                        )}
                        <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                          <span>{review._count.features} features</span>
                          <span>{review._count.challenges} challenges</span>
                        </div>
                      </CardContent>
                    )}
                  </Card>
                </Link>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
