'use client';

/**
 * ReviewComparison Component
 *
 * Side-by-side comparison of two reviews.
 */

import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import {
  Loader2,
  ArrowRight,
  TrendingUp,
  TrendingDown,
  Minus,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Plus,
} from 'lucide-react';

import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface Review {
  id: string;
  title: string;
  period: string;
  reviewDate: string;
  status: string;
  summary: string | null;
  features: Array<{
    id: string;
    title: string;
    status: string;
  }>;
  challenges: Array<{
    id: string;
    title: string;
    severity: string;
    status: string;
  }>;
  _count: {
    features: number;
    challenges: number;
    documents: number;
  };
}

interface ComparisonMetrics {
  periodDifference: number;
  featureChanges: {
    newCount: number;
    removedCount: number;
    statusChangedCount: number;
    newFeatures: string[];
    removedFeatures: string[];
    statusChanges: Array<{
      title: string;
      oldStatus: string;
      newStatus: string;
    }>;
  };
  challengeChanges: {
    newCount: number;
    resolvedCount: number;
    newChallenges: Array<{ title: string; severity: string }>;
    resolvedChallenges: string[];
  };
}

interface ReviewComparisonProps {
  visionId: string;
  reviews: Array<{
    id: string;
    title: string;
    period: string;
    reviewDate: string;
  }>;
  initialReview1Id?: string;
  initialReview2Id?: string;
}

export function ReviewComparison({
  visionId,
  reviews,
  initialReview1Id,
  initialReview2Id,
}: ReviewComparisonProps) {
  const [review1Id, setReview1Id] = useState(initialReview1Id || '');
  const [review2Id, setReview2Id] = useState(initialReview2Id || '');
  const [comparison, setComparison] = useState<{
    review1: Review;
    review2: Review;
    metrics: ComparisonMetrics;
  } | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchComparison() {
      if (!review1Id || !review2Id || review1Id === review2Id) {
        setComparison(null);
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        const response = await fetch(
          `/api/reviews/compare?reviewId1=${review1Id}&reviewId2=${review2Id}`
        );

        if (!response.ok) {
          const data = await response.json();
          throw new Error(data.error || 'Failed to compare reviews');
        }

        const data = await response.json();
        setComparison(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setIsLoading(false);
      }
    }

    fetchComparison();
  }, [review1Id, review2Id]);

  // Sort reviews by date for selection
  const sortedReviews = [...reviews].sort(
    (a, b) => new Date(b.reviewDate).getTime() - new Date(a.reviewDate).getTime()
  );

  return (
    <div className="space-y-6">
      {/* Review Selection */}
      <div className="flex items-center gap-4">
        <div className="flex-1">
          <label className="text-sm font-medium mb-2 block">Earlier Review</label>
          <Select value={review1Id} onValueChange={setReview1Id}>
            <SelectTrigger>
              <SelectValue placeholder="Select first review" />
            </SelectTrigger>
            <SelectContent>
              {sortedReviews
                .filter((r) => r.id !== review2Id)
                .map((review) => (
                  <SelectItem key={review.id} value={review.id}>
                    {review.period} - {review.title}
                  </SelectItem>
                ))}
            </SelectContent>
          </Select>
        </div>

        <ArrowRight className="h-5 w-5 text-muted-foreground mt-6" />

        <div className="flex-1">
          <label className="text-sm font-medium mb-2 block">Later Review</label>
          <Select value={review2Id} onValueChange={setReview2Id}>
            <SelectTrigger>
              <SelectValue placeholder="Select second review" />
            </SelectTrigger>
            <SelectContent>
              {sortedReviews
                .filter((r) => r.id !== review1Id)
                .map((review) => (
                  <SelectItem key={review.id} value={review.id}>
                    {review.period} - {review.title}
                  </SelectItem>
                ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      )}

      {/* Error State */}
      {error && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <AlertTriangle className="h-12 w-12 text-destructive/50" />
            <p className="mt-4 text-sm text-destructive">{error}</p>
          </CardContent>
        </Card>
      )}

      {/* Comparison Results */}
      {comparison && !isLoading && (
        <div className="space-y-6">
          {/* Summary Cards */}
          <div className="grid gap-4 md:grid-cols-3">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Time Span</p>
                    <p className="text-2xl font-bold">
                      {comparison.metrics.periodDifference} days
                    </p>
                  </div>
                  <Clock className="h-8 w-8 text-muted-foreground" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Feature Changes</p>
                    <p className="text-2xl font-bold">
                      <span className="text-green-600">
                        +{comparison.metrics.featureChanges.newCount}
                      </span>
                      {' / '}
                      <span className="text-red-600">
                        -{comparison.metrics.featureChanges.removedCount}
                      </span>
                    </p>
                  </div>
                  {comparison.metrics.featureChanges.newCount >
                  comparison.metrics.featureChanges.removedCount ? (
                    <TrendingUp className="h-8 w-8 text-green-600" />
                  ) : comparison.metrics.featureChanges.newCount <
                    comparison.metrics.featureChanges.removedCount ? (
                    <TrendingDown className="h-8 w-8 text-red-600" />
                  ) : (
                    <Minus className="h-8 w-8 text-muted-foreground" />
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Challenges</p>
                    <p className="text-2xl font-bold">
                      <span className="text-yellow-600">
                        +{comparison.metrics.challengeChanges.newCount}
                      </span>
                      {' / '}
                      <span className="text-green-600">
                        {comparison.metrics.challengeChanges.resolvedCount} resolved
                      </span>
                    </p>
                  </div>
                  <CheckCircle2 className="h-8 w-8 text-green-600" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Side by Side Comparison */}
          <div className="grid gap-6 md:grid-cols-2">
            {/* Review 1 */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">
                  {comparison.review1.title}
                </CardTitle>
                <p className="text-sm text-muted-foreground">
                  {comparison.review1.period} •{' '}
                  {format(new Date(comparison.review1.reviewDate), 'MMM d, yyyy')}
                </p>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h4 className="text-sm font-medium mb-2">
                    Features ({comparison.review1._count.features})
                  </h4>
                  <div className="space-y-1">
                    {comparison.review1.features.slice(0, 5).map((feature) => (
                      <div
                        key={feature.id}
                        className="flex items-center justify-between text-sm"
                      >
                        <span className="truncate">{feature.title}</span>
                        <Badge variant="outline" className="text-xs">
                          {feature.status}
                        </Badge>
                      </div>
                    ))}
                    {comparison.review1._count.features > 5 && (
                      <p className="text-xs text-muted-foreground">
                        +{comparison.review1._count.features - 5} more
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <h4 className="text-sm font-medium mb-2">
                    Challenges ({comparison.review1._count.challenges})
                  </h4>
                  <div className="space-y-1">
                    {comparison.review1.challenges.slice(0, 3).map((challenge) => (
                      <div
                        key={challenge.id}
                        className="flex items-center justify-between text-sm"
                      >
                        <span className="truncate">{challenge.title}</span>
                        <Badge
                          variant="outline"
                          className={cn(
                            'text-xs',
                            challenge.severity === 'CRITICAL' && 'border-red-500 text-red-500',
                            challenge.severity === 'HIGH' && 'border-orange-500 text-orange-500'
                          )}
                        >
                          {challenge.severity}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Review 2 */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">
                  {comparison.review2.title}
                </CardTitle>
                <p className="text-sm text-muted-foreground">
                  {comparison.review2.period} •{' '}
                  {format(new Date(comparison.review2.reviewDate), 'MMM d, yyyy')}
                </p>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h4 className="text-sm font-medium mb-2">
                    Features ({comparison.review2._count.features})
                  </h4>
                  <div className="space-y-1">
                    {comparison.review2.features.slice(0, 5).map((feature) => (
                      <div
                        key={feature.id}
                        className="flex items-center justify-between text-sm"
                      >
                        <span className="truncate">{feature.title}</span>
                        <Badge variant="outline" className="text-xs">
                          {feature.status}
                        </Badge>
                      </div>
                    ))}
                    {comparison.review2._count.features > 5 && (
                      <p className="text-xs text-muted-foreground">
                        +{comparison.review2._count.features - 5} more
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <h4 className="text-sm font-medium mb-2">
                    Challenges ({comparison.review2._count.challenges})
                  </h4>
                  <div className="space-y-1">
                    {comparison.review2.challenges.slice(0, 3).map((challenge) => (
                      <div
                        key={challenge.id}
                        className="flex items-center justify-between text-sm"
                      >
                        <span className="truncate">{challenge.title}</span>
                        <Badge
                          variant="outline"
                          className={cn(
                            'text-xs',
                            challenge.severity === 'CRITICAL' && 'border-red-500 text-red-500',
                            challenge.severity === 'HIGH' && 'border-orange-500 text-orange-500'
                          )}
                        >
                          {challenge.severity}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Changes Detail */}
          {(comparison.metrics.featureChanges.newFeatures.length > 0 ||
            comparison.metrics.featureChanges.statusChanges.length > 0 ||
            comparison.metrics.challengeChanges.resolvedChallenges.length > 0) && (
            <Card>
              <CardHeader>
                <CardTitle>Changes Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* New Features */}
                {comparison.metrics.featureChanges.newFeatures.length > 0 && (
                  <div>
                    <h4 className="text-sm font-medium mb-2 flex items-center gap-2">
                      <Plus className="h-4 w-4 text-green-600" />
                      New Features
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {comparison.metrics.featureChanges.newFeatures.map((title) => (
                        <Badge key={title} variant="secondary" className="bg-green-100">
                          {title}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {/* Status Changes */}
                {comparison.metrics.featureChanges.statusChanges.length > 0 && (
                  <div>
                    <h4 className="text-sm font-medium mb-2">Status Changes</h4>
                    <div className="space-y-2">
                      {comparison.metrics.featureChanges.statusChanges.map((change) => (
                        <div
                          key={change.title}
                          className="flex items-center gap-2 text-sm"
                        >
                          <span>{change.title}:</span>
                          <Badge variant="outline">{change.oldStatus}</Badge>
                          <ArrowRight className="h-3 w-3" />
                          <Badge variant="outline">{change.newStatus}</Badge>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Resolved Challenges */}
                {comparison.metrics.challengeChanges.resolvedChallenges.length > 0 && (
                  <div>
                    <h4 className="text-sm font-medium mb-2 flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-green-600" />
                      Resolved Challenges
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {comparison.metrics.challengeChanges.resolvedChallenges.map(
                        (title) => (
                          <Badge key={title} variant="secondary">
                            {title}
                          </Badge>
                        )
                      )}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* Empty State */}
      {!comparison && !isLoading && !error && review1Id && review2Id && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <p className="text-sm text-muted-foreground">
              Select two different reviews to compare them.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
